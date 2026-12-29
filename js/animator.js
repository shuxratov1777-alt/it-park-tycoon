// Animation of the realistic people: motion-captured Rocketbox clips (assets/characters/anim_*.js, MIT)
// on the avatars' own skeleton, played by an AnimationMixer through a small state machine with
// crossfades, plus procedural layers on top: height and ground lock (no floating, no sinking), head
// turned towards the player, two-bone IK for the hands (handshake, lift button), props in the hands.
// walk.js decides what a person does (an activity); the animator decides how it looks.
const Animator=(()=>{
 const Q=THREE,BASE=(()=>{const s=document.currentScript?.src||'';return s.slice(0,s.lastIndexOf('/js/')+1)})();
 const packs={},loading={},V=()=>new Q.Vector3(),QT=()=>new Q.Quaternion();
 const FADE=.35;
 // clips that loop; the others play once and hold their last frame
 const ONCE=new Set(['sitDown','standUp','wave','door','knock']);
 // A compact clip from tools/build_animations.py: a 24 fps grid, int16 rotations of the moving bones,
 // the root position as float32. Bone names are already the avatars' own (spaces as _).
 const bytes=b64=>{const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
 function decode(c,name){
  const n=c.n,nb=c.b.length,times=new Float32Array(n);for(let i=0;i<n;i++)times[i]=c.d*i/(n-1);
  const q=new Int16Array(bytes(c.q).buffer),tracks=[];
  for(let j=0;j<nb;j++){
   const v=new Float32Array(n*4);
   for(let i=0;i<n;i++)for(let k=0;k<4;k++)v[i*4+k]=q[(i*nb+j)*4+k]/32767;
   tracks.push(new Q.QuaternionKeyframeTrack(c.b[j]+'.quaternion',times,v))
  }
  // the root: walk clips carry their forward travel; it is taken out (the game moves the person) and
  // kept as the clip's natural speed. What is left is the sway and the height of the hips.
  let travel=0;
  if(c.p){
   const p=new Float32Array(bytes(c.p).buffer),dx=p[(n-1)*3]-p[0],dz=p[(n-1)*3+2]-p[2];travel=Math.hypot(dx,dz);
   for(let i=0;i<n;i++){const k=i/(n-1);p[i*3]-=dx*k;p[i*3+2]-=dz*k}
   tracks.push(new Q.VectorKeyframeTrack('Bip01.position',times,p))
  }
  const clip=new Q.AnimationClip(name,c.d,tracks);clip.userData={speed:travel/c.d};return clip
 }
 function load(g,done){
  if(packs[g]){done&&done();return}
  if(!loading[g]){
   loading[g]=new Promise(res=>{
    if(window.CHARACTER_ANIM?.[g])return res();
    const s=document.createElement('script');s.src=BASE+'assets/characters/anim_'+g+'.js';s.onload=()=>res();s.onerror=()=>{console.error('missing animations',g);res()};document.head.appendChild(s)
   }).then(async()=>{
    const src=window.CHARACTER_ANIM?.[g];if(!src)return;
    const clips={};for(const [k,v] of Object.entries(src))clips[k]=decode(v,k);
    // the reference standing height of the clips' actor: the root height in the first idle frame
    const pos=clips.idle?.tracks.find(t=>t.name==='Bip01.position');
    packs[g]={clips,refY:pos?pos.values[1]:.92}
   })
  }
  loading[g].then(()=>done&&done())
 }
 const ready=g=>!!packs[g];

 // Two-bone IK (shoulder-elbow-hand) towards a world target: the elbow is placed by the law of cosines in
 // the plane of the target and a pole (where the elbow should point), then both bones are aimed. Blended by w.
 function aim(bone,from,to){
  const q=QT().setFromUnitVectors(from.normalize(),to.normalize()).multiply(bone.getWorldQuaternion(QT()));
  bone.quaternion.copy(bone.parent.getWorldQuaternion(QT()).invert().multiply(q));bone.updateMatrixWorld(true)
 }
 function ik(up,low,hand,target,pole,w){
  if(w<=0)return;
  const qa0=up.quaternion.clone(),qb0=low.quaternion.clone();
  const a=up.getWorldPosition(V()),b=low.getWorldPosition(V()),c=hand.getWorldPosition(V());
  const l1=a.distanceTo(b),l2=b.distanceTo(c),t=target.clone().sub(a),d=Math.max(.05,Math.min(t.length(),(l1+l2)*.995)),tw=t.clone().normalize();
  const cosA=Math.min(1,Math.max(-1,(l1*l1+d*d-l2*l2)/(2*l1*d))),sinA=Math.sqrt(1-cosA*cosA);
  const pp=pole.clone().sub(a);pp.sub(tw.clone().multiplyScalar(pp.dot(tw)));if(pp.lengthSq()<1e-6)pp.set(0,-1,0);pp.normalize();
  const elbow=a.clone().addScaledVector(tw,cosA*l1).addScaledVector(pp,sinA*l1),hit=a.clone().addScaledVector(tw,d);
  aim(up,b.clone().sub(a),elbow.clone().sub(a));
  const b2=low.getWorldPosition(V()),c2=hand.getWorldPosition(V());
  aim(low,c2.sub(b2),hit.sub(b2));
  if(w<1){up.quaternion.copy(qa0.slerp(up.quaternion,w));low.quaternion.copy(qb0.slerp(low.quaternion,w));up.updateMatrixWorld(true)}
 }

 // Hand props: built once, put in the hand at the palm when the state begins.
 let propMats=null;
 function propMesh(kind){
  if(!propMats)propMats={dark:new Q.MeshStandardMaterial({color:0x17191c,roughness:.3}),screen:new Q.MeshBasicMaterial({color:0x5a7fa8}),
   cup:new Q.MeshStandardMaterial({color:0xf1efe9,roughness:.3}),paper:new Q.MeshStandardMaterial({color:0xf6f5f0,roughness:.9}),folder:new Q.MeshStandardMaterial({color:0x2f5d8a,roughness:.6})};
  const g=new Q.Group();
  if(kind==='phone'){g.add(new Q.Mesh(new Q.BoxGeometry(.072,.148,.008),propMats.dark));const s=new Q.Mesh(new Q.PlaneGeometry(.064,.136),propMats.screen);s.position.z=.0045;g.add(s)}
  if(kind==='cup'){const c=new Q.Mesh(new Q.CylinderGeometry(.04,.034,.095,16),propMats.cup);g.add(c);const h=new Q.Mesh(new Q.TorusGeometry(.024,.006,6,12,Math.PI),propMats.cup);h.position.x=.042;h.rotation.z=-Math.PI/2;g.add(h)}
  if(kind==='documents'){g.add(new Q.Mesh(new Q.BoxGeometry(.23,.31,.012),propMats.folder));const p=new Q.Mesh(new Q.BoxGeometry(.21,.29,.006),propMats.paper);p.position.z=.009;g.add(p)}
  return g
 }
 const PROP={phone:'phone',drink:'cup',drinkIdle:'cup',documents:'documents',documentsCheck:'documents'};

 function create(o,clone,female){
  const pack=packs[female?'f':'m'];if(!pack)return null;
  const B=n=>clone.getObjectByName(('Bip01 '+n).replace(/ /g,'_'));
  const bones={root:clone.getObjectByName('Bip01'),pelvis:B('Pelvis'),neck:B('Neck'),head:B('Head'),
   rUp:B('R UpperArm'),rLow:B('R Forearm'),rHand:B('R Hand'),lUp:B('L UpperArm'),lLow:B('L Forearm'),lHand:B('L Hand'),
   lFoot:B('L Foot'),rFoot:B('R Foot'),lToe:B('L Toe0'),rToe:B('R Toe0'),rFinger:B('R Finger2'),lFinger:B('L Finger2')};
  const mixer=new Q.AnimationMixer(clone),actions={};
  for(const [k,c] of Object.entries(pack.clips)){const a=mixer.clipAction(c);a.setLoop(ONCE.has(k)?Q.LoopOnce:Q.LoopRepeat);a.clampWhenFinished=ONCE.has(k);actions[k]=a}
  const restY=bones.root.position.y,ratio=restY/pack.refY;
  // natural speeds of the walks (m/s) at this avatar's size: playback is scaled to the real speed (no sliding)
  const natural=k=>(pack.clips[k]?.userData.speed||1.2)*ratio;
  const walkSpeed=natural('walk'),fastSpeed=natural('walkFast'),slowSpeed=natural('walkSlow');
  // ---- the face (Rocketbox head bones). Directions are taken in the avatar's own frame at rest:
  // eyelids turn about the left-right axis; mouth corners, cheeks and brows move by a few millimetres.
  o.root.updateMatrixWorld(true);
  const R0=o.root.getWorldQuaternion(QT()),LEFT=new Q.Vector3(1,0,0).applyQuaternion(R0),UP=new Q.Vector3(0,1,0);
  const fb=n=>clone.getObjectByName('Bip01_'+n);
  const lids=[];
  for(const [n,ang] of [['LEyeBlinkTop',.42],['REyeBlinkTop',.42],['LEyeBlinkBottom',-.14],['REyeBlinkBottom',-.14]]){
   const b=fb(n);if(!b)continue;
   lids.push({bone:b,rest:b.quaternion.clone(),axis:LEFT.clone().applyQuaternion(b.getWorldQuaternion(QT()).invert()).normalize(),angle:ang})
  }
  const shift=(b,dir,m)=>{const w=b.getWorldPosition(V()),a=b.parent.worldToLocal(w.clone());return b.parent.worldToLocal(w.addScaledVector(dir,m)).sub(a)};
  // mood: [bone, up (m), outwards (m)] for each feeling given by o.feel()
  const MOODS={happy:[['MouthCorner',.015,.007],['Cheek',.008,.001],['OuterEyebrow',.002,0]],
   cross:[['InnerEyebrow',-.007,-.003],['MMiddleEyebrow',-.006,0],['MouthCorner',-.004,-.001]],
   unsure:[['InnerEyebrow',.009,0],['MMiddleEyebrow',.006,0],['OuterEyebrow',-.002,0],['MouthCorner',-.003,.002]]};
  const face=new Map();
  for(const [mood,list] of Object.entries(MOODS))for(const [n,up,out] of list)for(const side of n[0]==='M'?['']:['L','R']){
   const b=fb(side+n);if(!b)continue;
   if(!face.has(b))face.set(b,{rest:b.position.clone(),moods:{}});
   const d=shift(b,UP,up).add(out?shift(b,LEFT.clone().multiplyScalar(side==='R'?-1:1),out):V());
   face.get(b).moods[mood]=d
  }
  const jaw=fb('MJaw');let moodK={},talkJaw=0;
  const feel=o.feel;o.feel=m=>{o.mood=m;feel&&feel(m)};
  let typeW=0,mouseT=5,mouseK=0,blinkT=1+Math.random()*3,blinkK=1;
  let cur=null,curName='',hold=0,idleClock=6+Math.random()*6,look=QT(),lookW=0,ground=0,prop=null,propKind='',ikW=0,seatK=0;
  const st={state:'idle',seated:false,clock:0};
  function play(name,fade=FADE,scale=1){
   if(curName===name){if(cur)cur.timeScale=scale;return}
   const a=actions[name];if(!a)return;
   a.reset();a.timeScale=scale;a.setEffectiveWeight(1);a.fadeIn(fade).play();
   if(cur)cur.fadeOut(fade);
   cur=a;curName=name;hold=0
  }
  const finished=()=>cur&&!cur.isRunning()&&ONCE.has(curName);
  function setProp(kind){
   if(kind===propKind)return;
   if(prop){prop.parent?.remove(prop);prop=null}
   propKind=kind;if(!kind)return;
   const hand=kind==='documents'?bones.lHand:bones.rHand,finger=kind==='documents'?bones.lFinger:bones.rFinger;if(!hand)return;
   prop=propMesh(kind);clone.updateMatrixWorld(true);
   const at=hand.getWorldPosition(V()).lerp(finger?finger.getWorldPosition(V()):hand.getWorldPosition(V()),.65);
   hand.add(prop);prop.position.copy(hand.worldToLocal(at));
   const up=new Q.Vector3(0,1,0),fwd=new Q.Vector3(0,0,1).applyQuaternion(o.root.getWorldQuaternion(QT()));
   const wq=QT().setFromRotationMatrix(new Q.Matrix4().lookAt(new Q.Vector3(),fwd.clone().negate(),up));
   if(kind==='documents')wq.multiply(QT().setFromAxisAngle(new Q.Vector3(1,0,0),-.9));
   if(kind==='phone')wq.multiply(QT().setFromAxisAngle(new Q.Vector3(1,0,0),-.7));
   prop.quaternion.copy(hand.getWorldQuaternion(QT()).invert().multiply(wq))
  }
  // ctx: {speed m/s, turn rad/s, activity, player:Vector3, dist, seat:{x,z,yaw}, target:Vector3 (IK)}
  function update(dt,ctx){
   st.clock+=dt;hold+=dt;
   const act=ctx.activity||'idle',moving=ctx.speed>.05;
   // ---- sitting: down and up are clips of their own; walking or standing waits for them to finish
   if(st.seated&&act!=='sit'&&act!=='type'){if(curName!=='standUp')play('standUp',.25);if(finished()){st.seated=false}}
   else if(!st.seated&&(act==='sit'||act==='type')&&!moving){if(curName!=='sitDown')play('sitDown',.25);if(finished())st.seated=true}
   else if(st.seated)play(act==='type'?'type':(Math.floor(st.clock/14)%2?'sitBreathe':'sitIdle'),.5);
   else if(moving){
    // speed decides the clip and its playback rate, so feet do not slide
    const fast=ctx.speed>1.45,name=ctx.speed<.75?'walkSlow':fast?'walkFast':'walk',base=name==='walkSlow'?slowSpeed:fast?fastSpeed:walkSpeed;
    play(name,.3,Math.max(.4,Math.min(1.8,ctx.speed/base)))
   }else if(Math.abs(ctx.turn||0)>.9){play('walkSlow',.25,Math.min(1.2,Math.abs(ctx.turn)*.32))}   // small steps while turning on the spot
   else if(act==='talk')play(Math.floor(st.clock/7)%2?'talk2':'talk');
   else if(act==='listen')play(Math.floor(st.clock/6)%2?'listen2':'listen');
   else if(act==='wave')play('wave',.25);
   else if(['phone','documents','documentsCheck','drink','drinkIdle','present','moderate','door','knock'].includes(act))play(act);
   else{ // idle with variations, and the handshake / button reach handled by IK below
    if(!curName.startsWith('idle')||(idleClock-=dt)<0){idleClock=7+Math.random()*8;const v=['idle','idle','idle2','idle3','idle4'][Math.random()*5|0];play(curName.startsWith('idle')?v:'idle',.6)}
   }
   mixer.update(dt);
   // ---- proportions: the clips' actor was another height; keep the root at this avatar's scale
   bones.root.position.multiplyScalar(ratio);
   clone.updateMatrixWorld(true);
   // ---- ground lock when standing: the lower toe touches the floor (no floating, no sinking)
   if(bones.lToe&&bones.rToe){
    const y=Math.min(bones.lToe.getWorldPosition(V()).y,bones.rToe.getWorldPosition(V()).y)-o.root.position.y-.012;
    ground+=(-y-ground)*Math.min(1,dt*8)
   }
   o.glb.holder.position.y=ground/o.root.scale.y;
   // ---- head: turns smoothly towards the player when near and not busy walking or seated at work
   const wantLook=ctx.player&&ctx.dist<3.6&&!moving&&act!=='type'&&act!=='phone';
   lookW+=((wantLook?1:0)-lookW)*Math.min(1,dt*3);
   if(lookW>.01&&bones.head){
    const h=bones.head.getWorldPosition(V()),to=ctx.player.clone().sub(h),R=o.root.getWorldQuaternion(QT()),loc=to.clone().applyQuaternion(R.clone().invert());
    const yaw=Math.max(-1.1,Math.min(1.1,Math.atan2(loc.x,loc.z))),pitch=Math.max(-.4,Math.min(.4,Math.atan2(loc.y,Math.hypot(loc.x,loc.z))));
    look.slerp(QT().setFromEuler(new Q.Euler(-pitch,yaw,0,'YXZ')),Math.min(1,dt*5));
    for(const [b,w] of [[bones.neck,.4],[bones.head,.6]]){
     if(!b)continue;
     const add=QT().identity().slerp(look,w*lookW),qw=R.clone().multiply(add).multiply(R.clone().invert()).multiply(b.getWorldQuaternion(QT()));
     b.quaternion.copy(b.parent.getWorldQuaternion(QT()).invert().multiply(qw));b.updateMatrixWorld(true)
    }
   }
   // ---- hands: handshake towards the player, a press towards a button (IK, blended in and out)
   const reach=act==='handshake'||act==='press';ikW+=((reach?1:0)-ikW)*Math.min(1,dt*(reach?5:3));
   if(ikW>.01&&bones.rUp){
    const R=o.root.getWorldQuaternion(QT()),fwd=new Q.Vector3(0,0,1).applyQuaternion(R),side=new Q.Vector3(-1,0,0).applyQuaternion(R);
    const sh=bones.rUp.getWorldPosition(V());
    // targets from the shoulder, so they suit every avatar's size: a hand offered at the waist, a finger to a button
    const target=act==='press'?(ctx.target?ctx.target.clone():sh.clone().addScaledVector(fwd,.52).addScaledVector(side,-.04).add(new Q.Vector3(0,-.1,0)))
     :sh.clone().addScaledVector(fwd,.46).addScaledVector(side,-.1).add(new Q.Vector3(0,-.4+Math.sin(st.clock*9)*.018*ikW,0));
    ik(bones.rUp,bones.rLow,bones.rHand,target,sh.clone().addScaledVector(side,.4).add(new Q.Vector3(0,-.5,0)),ikW);
    // the hand itself: fingers forward (palm to the side for a handshake, down for a press)
    if(bones.rFinger){const h=bones.rHand.getWorldPosition(V()),f=bones.rFinger.getWorldPosition(V()).sub(h),want=f.clone().lerp(fwd.clone().multiplyScalar(f.length()),ikW);aim(bones.rHand,f,want)}
    st.ik={w:+ikW.toFixed(2),err:+bones.rHand.getWorldPosition(V()).distanceTo(target).toFixed(3),hand:bones.rHand.getWorldPosition(V()).toArray().map(v=>+v.toFixed(2)),target:target.toArray().map(v=>+v.toFixed(2)),root:o.root.position.toArray().map(v=>+v.toFixed(2))}
   }
   // ---- seated at the desk: both hands on the keyboard in front (IK), fingers tapping; now and then
   // the right hand goes to the mouse. The keyboard is 0.42 m ahead of the hips, at desk height.
   const typing=st.seated&&act==='type'&&curName==='type';typeW+=((typing?1:0)-typeW)*Math.min(1,dt*2.5);
   if(typeW>.01&&bones.lUp&&bones.rUp){
    const R=o.root.getWorldQuaternion(QT()),fwd=new Q.Vector3(0,0,1).applyQuaternion(R),side=new Q.Vector3(-1,0,0).applyQuaternion(R);
    const hip=bones.pelvis.getWorldPosition(V()),kb=hip.clone().addScaledVector(fwd,.42).setY(o.root.position.y+(ctx.desk||.75)+.035);
    mouseT-=dt;if(mouseT<-3.5)mouseT=4+Math.random()*7;const onMouse=mouseT<0;
    mouseK+=((onMouse?1:0)-mouseK)*Math.min(1,dt*3);
    const tapL=Math.max(0,Math.sin(st.clock*13.1))*.012*(1-mouseK*.7),tapR=Math.max(0,Math.sin(st.clock*11.7+1.9))*.012*(1-mouseK);
    const l=kb.clone().addScaledVector(side,-.13).add(new Q.Vector3(0,tapL,0)).addScaledVector(fwd,Math.sin(st.clock*2.3)*.015);
    const r=kb.clone().addScaledVector(side,.13+mouseK*.2).addScaledVector(fwd,mouseK*(.02+Math.sin(st.clock*1.7)*.025)).add(new Q.Vector3(0,tapR,0));
    ik(bones.lUp,bones.lLow,bones.lHand,l,bones.lUp.getWorldPosition(V()).addScaledVector(side,-.5).add(new Q.Vector3(0,-.4,0)).addScaledVector(fwd,-.2),typeW);
    ik(bones.rUp,bones.rLow,bones.rHand,r,bones.rUp.getWorldPosition(V()).addScaledVector(side,.5).add(new Q.Vector3(0,-.4,0)).addScaledVector(fwd,-.2),typeW)
   }
   // ---- face: blinking every few seconds; the eyelid bones close and open in 0.15 s
   blinkT-=dt;if(blinkT<0){blinkT=2+Math.random()*4;blinkK=0}
   if(blinkK<1&&lids.length){blinkK=Math.min(1,blinkK+dt/.16);const k=Math.sin(blinkK*Math.PI);for(const l of lids){l.bone.quaternion.copy(l.rest).multiply(QT().setFromAxisAngle(l.axis,l.angle*k))}}
   // expressions blend in over about half a second; the jaw moves while the person speaks
   for(const m of ['happy','cross','unsure'])moodK[m]=(moodK[m]||0)+(((o.mood||'calm')===m?1:0)-(moodK[m]||0))*Math.min(1,dt*2.5);
   for(const [b,f] of face){b.position.copy(f.rest);for(const [m,d] of Object.entries(f.moods))b.position.addScaledVector(d,moodK[m])}
   talkJaw+=((o.talking?Math.max(0,Math.sin(st.clock*10.5)*Math.sin(st.clock*3.1+1))*.16:0)-talkJaw)*Math.min(1,dt*14);
   if(jaw&&talkJaw>.002)jaw.quaternion.multiply(QT().setFromAxisAngle(new Q.Vector3(0,0,1),talkJaw));
   setProp(PROP[curName]||'');
   st.state=curName
  }
  // what another client needs to show the same thing: state, time in the clip, speed, sitting
  const snapshot=()=>({s:curName,t:cur?+cur.time.toFixed(2):0,seated:st.seated});
  function apply(snap){if(!snap)return;play(snap.s,.2);if(cur&&Math.abs(cur.time-snap.t)>.3)cur.time=snap.t;st.seated=!!snap.seated}
  play('idle',0);
  // placed on a chair already (when a floor is built during working hours)
  const sitNow=name=>{st.seated=true;cur&&cur.stop();cur=null;curName='';play(name,0)};
  return {update,snapshot,apply,sitNow,state:st,speeds:{walk:walkSpeed,fast:fastSpeed,slow:slowSpeed},bones,actions,play,get current(){return curName}}
 }
 return {load,ready,create,packs,ik}
})();
