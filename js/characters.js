// Character system: one description of a person for every part of the game (staff, founders,
// the player, later other players), a choice of providers that turn it into a 3D figure, and
// the rendering of those figures (skin, eyes, cloth, level of detail).
//
// Today's provider is the procedural figure of js/folk.js. It is stylised, not photographic.
// Realistic rigged GLB characters need assets and a loader that a page opened with a double-click
// cannot use; what they need and how they plug in is written down in docs/CHARACTER_ASSETS.md.
const Characters=(()=>{
 const VERSION=1;
 const ENUM={
  hair:['s','c','l','w','k','b','u','r'],                 // short, curls, long, wavy, long curls, bob, tied up, headscarf
  top:['jacket','shirt','knit','hoodie'],
  dress:['professional','business-casual','casual'],
  role:['staff','founder','developer','visitor','player'],
  shoes:['oxford','loafer','pump','sneaker']
 };
 const hex=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c.toLowerCase():null;
 const pick=(v,list,d)=>list.includes(v)?v:d;
 // A complete, checked description. Unknown or wrong fields fall back to defaults, never fail.
 function describe(d={}){
  const female=!!d.female,role=pick(d.role,ENUM.role,'staff');
  const top=pick(d.outfit?.top,ENUM.top,'jacket');
  return {
   v:VERSION,
   id:Number.isFinite(d.id)?d.id:0,
   name:String(d.name||'').slice(0,40),
   role,
   unit:String(d.unit||'').slice(0,60),
   female,
   skin:hex(d.skin),
   hair:{style:pick(d.hair?.style,ENUM.hair,female?'l':'s'),colour:hex(d.hair?.colour)},
   face:{glasses:!!d.face?.glasses,beard:!female&&!!d.face?.beard,stubble:!female&&!!d.face?.stubble},
   outfit:{top,colour:hex(d.outfit?.colour),dress:pick(d.outfit?.dress,ENUM.dress,top==='jacket'?'professional':'business-casual')},
   shoes:pick(d.shoes,ENUM.shoes,female?'pump':'oxford'),
   accessories:{badge:role==='staff'||role==='developer'||role==='player'||!!d.accessories?.badge,lanyard:role!=='founder'&&role!=='visitor'},
   card:role==='founder'||role==='visitor'?null:{name:String(d.name||'').slice(0,40),unit:String(d.unit||'').slice(0,60),number:String(d.card?.number||'').slice(0,16)}
  }
 }
 // The look code of js/folk.js: hair letter, then g glasses, d beard, t stubble.
 const lookCode=c=>c.hair.style+(c.face.glasses?'g':'')+(c.face.beard?'d':'')+(c.face.stubble?'t':'');
 function fromLook(code=''){return {style:code[0],glasses:/g/.test(code.slice(1)),beard:/d/.test(code.slice(1)),stubble:/t/.test(code.slice(1))}}
 // From the game's own data: a colleague (Crew.who), a founder (SIT), the player (S.career.look).
 function forStaff(w,unit,look){const l=fromLook(look||'');return describe({id:w.id,name:w.name,role:'staff',unit,female:w.female,hair:{style:l.style},face:l})}
 function forFounder(i,name,business,look,female){const l=fromLook(look||'');return describe({id:i,name,role:'founder',unit:business,female,hair:{style:l.style},face:l,outfit:{top:'shirt',dress:'business-casual'}})}
 function forPlayer(c){
  const k=c?.look||{};
  return describe({id:9000,name:[c?.first,c?.last].filter(Boolean).join(' '),role:'player',unit:c?.dept||'',female:!!k.female,skin:null,
   hair:{style:k.hair},face:{glasses:k.glasses,beard:k.beard},outfit:{top:k.wear==='knit'?'knit':k.wear==='shirt'?'shirt':'jacket'},card:{number:c?.cardNo||''}})
 }
 // For the network: plain JSON, checked again when it comes back.
 const toJSON=c=>JSON.stringify(describe(c));
 const fromJSON=s=>{try{return describe(JSON.parse(s))}catch(e){return describe({})}};

 // ---- providers: a provider builds a figure with the interface that js/walk.js animates
 // {root, body, upper, head, arms:[{a,elbow,s}], legs:[{leg,knee,foot,s}], blink(k), speak(on), feel(mood)}
 const providers=new Map();
 function register(name,p){providers.set(name,p)}
 function build(desc,kind,style={}){
  for(const name of ['glb','procedural']){const p=providers.get(name);if(p&&p.ready&&p.ready(desc)){const o=p.build(desc,kind,style);if(o){o.desc=desc;o.provider=name;return o}}}
  return null
 }

 // ---- realistic characters: rigged GLB avatars (Microsoft Rocketbox, MIT) from assets/characters/.
 // The procedural figure stays as an invisible guide: folk.gait() animates it as before (walking,
 // sitting, phone, gestures) and retarget() turns its joints into the avatar's bones every frame.
 // Far away the guide itself is drawn instead (a cheap level of detail).
 const Q=THREE,BASE=(()=>{const s=document.currentScript?.src||'';return s.slice(0,s.lastIndexOf('/js/')+1)})();
 const SET=()=>window.CHARACTER_SET||[],templates=new Map(),loading=new Map(),waiting=[];
 function choose(desc){
  const role=desc.role==='founder'||desc.role==='visitor'?'founder':'staff';
  let list=SET().filter(a=>a.female===desc.female&&a.role===role);
  if(!list.length)list=SET().filter(a=>a.female===desc.female);
  return list.length?list[Math.abs(desc.id*7+3)%list.length].name:null
 }
 function texture(url,srgb){const t=new Q.TextureLoader().load(url);t.flipY=false;t.colorSpace=srgb?Q.SRGBColorSpace:Q.NoColorSpace;t.anisotropy=4;return t}
 function prepare(name){
  const d=window.CHARACTER_DATA?.[name];if(!d)return Promise.resolve(null);
  const bin=atob(d.glb),buf=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);
  return new Promise(res=>new Q.GLTFLoader().parse(buf.buffer,'',gltf=>{
   const T=d.tex,mats={
    body:new Q.MeshStandardMaterial({map:texture(T.bodyColor,true),normalMap:texture(T.bodyNormal),roughnessMap:texture(T.bodyRough),roughness:1,metalness:0,envMapIntensity:.45}),
    head:skin(new Q.MeshStandardMaterial({map:texture(T.headColor,true),normalMap:texture(T.headNormal),roughnessMap:texture(T.headRough),roughness:1,metalness:0})),
    // hair cards and lashes; bald avatars have no such map, then the cards are not drawn
    opacity:T.opacity?new Q.MeshStandardMaterial({map:texture(T.opacity,true),alphaTest:.42,side:Q.DoubleSide,roughness:.6,metalness:0,envMapIntensity:.3}):new Q.MeshBasicMaterial({visible:false})
   };
   mats.head.roughness=1;
   gltf.scene.traverse(o=>{
    if(!o.isMesh)return;
    o.frustumCulled=false;
    const pick=m=>/opacity/.test(m.name)?mats.opacity:/head/.test(m.name)?mats.head:mats.body;
    o.material=Array.isArray(o.material)?o.material.map(pick):pick(o.material)
   });
   templates.set(name,{scene:gltf.scene,name});res(name)
  },e=>{console.error('character',name,e);res(null)}))
 }
 function load(name){
  if(!name||templates.has(name)||loading.has(name))return;
  const p=new Promise(res=>{
   if(window.CHARACTER_DATA?.[name])return res();
   const s=document.createElement('script');s.src=BASE+'assets/characters/'+name+'.js';s.onload=()=>res();s.onerror=()=>{console.error('missing character',name);res()};document.head.appendChild(s)
  }).then(()=>prepare(name));
  loading.set(name,p);
  p.then(()=>{loading.delete(name);if(!loading.size)waiting.splice(0).forEach(f=>f())})
 }
 // Load every avatar of the cast; call back once when all are ready.
 function preload(done){
  const names=SET().map(a=>a.name).filter(n=>!templates.has(n));
  // the motion-captured clips (js/animator.js) load with the avatars
  let packs=0;const both=()=>{if(++packs===2&&done)(names.length?waiting.push(done):done())};
  if(typeof Animator!=='undefined'){Animator.load('f',both);Animator.load('m',both)}else packs=2;
  if(!names.length){if(packs===2&&done)done();return}
  names.forEach(load)
 }
 const V=()=>new Q.Vector3(),QT=()=>new Q.Quaternion();
 function rel(root,o){return QT().copy(root.getWorldQuaternion(QT())).invert().multiply(o.getWorldQuaternion(QT()))}
 // The IT-Park card on a green lanyard, fixed to the chest bone so it moves with the body.
 let cardMat=null;
 function badge(o,chest,neck,R){
  if(!chest||!neck)return;
  if(!cardMat){
   const c=document.createElement('canvas');c.width=64;c.height=96;const k=c.getContext('2d');
   k.fillStyle='#ffffff';k.fillRect(0,0,64,96);k.fillStyle='#1e1e1e';k.fillRect(0,0,64,16);k.fillStyle='#7dba28';k.fillRect(0,84,64,12);
   k.fillStyle='#c9b19a';k.fillRect(16,24,32,36);k.fillStyle='#59636a';k.fillRect(10,66,44,4);k.fillRect(14,74,36,3);
   const t=new Q.CanvasTexture(c);t.colorSpace=Q.SRGBColorSpace;cardMat=new Q.MeshStandardMaterial({map:t,roughness:.35})
  }
  const fwd=new Q.Vector3(0,0,1).applyQuaternion(R),up=new Q.Vector3(0,1,0).applyQuaternion(R),side=new Q.Vector3(1,0,0).applyQuaternion(R);
  const n=neck.getWorldPosition(V()),put=(mesh,world,look)=>{chest.add(mesh);mesh.position.copy(chest.worldToLocal(world.clone()));
   const wq=QT().setFromRotationMatrix(new Q.Matrix4().makeBasis(side,up,fwd));if(look)wq.multiply(look);mesh.quaternion.copy(chest.getWorldQuaternion(QT()).invert().multiply(wq))};
  const card=new Q.Mesh(new Q.BoxGeometry(.054,.086,.003),cardMat);
  const at=n.clone().addScaledVector(fwd,.135).addScaledVector(up,-.24);put(card,at);
  const strap=new Q.MeshStandardMaterial({color:0x6fa52c,roughness:.8});
  for(const s of [-1,1]){
   const top=n.clone().addScaledVector(side,s*.055).addScaledVector(fwd,.04),bot=at.clone().addScaledVector(up,.045),len=top.distanceTo(bot);
   const m=new Q.Mesh(new Q.BoxGeometry(.012,len,.002),strap);chest.add(m);
   m.position.copy(chest.worldToLocal(top.clone().add(bot).multiplyScalar(.5)));
   const dir=bot.clone().sub(top).normalize();const wq=QT().setFromUnitVectors(new Q.Vector3(0,-1,0),dir);
   m.quaternion.copy(chest.getWorldQuaternion(QT()).invert().multiply(wq))
  }
 }
 // Put a realistic avatar on a procedural figure o (from folk.human). Returns false if not loaded yet.
 function dress(o){
  const desc=o.desc,name=desc&&choose(desc),t=name&&templates.get(name);
  if(!t){load(name);return false}
  const clone=Q.SkeletonUtils.clone(t.scene),holder=new Q.Group();
  holder.scale.setScalar(1/o.root.scale.x);o.root.add(holder);holder.add(clone);
  o.folk=[];o.body.traverse(m=>{if(m.isMesh){o.folk.push(m);m.visible=false}});
  const bone=n=>clone.getObjectByName(('Bip01 '+n).replace(/ /g,'_'));   // the loader turns spaces in names into _
  o.root.updateMatrixWorld(true);
  // T-pose arms hang down like the guide's, before the rest pose is taken
  const R=o.root.getWorldQuaternion(QT());
  const align=(b,c,dir)=>{
   if(!b||!c)return;
   const cur=c.getWorldPosition(V()).sub(b.getWorldPosition(V())).normalize(),want=dir.clone().normalize().applyQuaternion(R);
   const nw=QT().setFromUnitVectors(cur,want).multiply(b.getWorldQuaternion(QT()));
   b.quaternion.copy(b.parent.getWorldQuaternion(QT()).invert().multiply(nw));b.updateMatrixWorld(true)
  };
  for(const [side,L] of [[1,'L'],[-1,'R']]){
   align(bone(L+' UpperArm'),bone(L+' Forearm'),new Q.Vector3(side*.13,-1,-.02));
   align(bone(L+' Forearm'),bone(L+' Hand'),new Q.Vector3(side*.06,-1,.1))
  }
  const pairs=[[o.body,bone('Pelvis')],[o.upper,bone('Spine2')],[o.head,bone('Head')]];
  for(const {a,elbow,s} of o.arms){const L=s>0?'L':'R';pairs.push([a,bone(L+' UpperArm')],[elbow,bone(L+' Forearm')])}
  for(const {leg,knee,foot,s} of o.legs){const L=s>0?'L':'R';pairs.push([leg,bone(L+' Thigh')],[knee,bone(L+' Calf')],[foot,bone(L+' Foot')])}
  const map=pairs.filter(([p,b])=>p&&b).map(([p,b])=>({p,b,off:rel(o.root,p).invert().multiply(rel(o.root,b))}));
  const pelvis=bone('Pelvis'),bodyRest=o.root.worldToLocal(o.body.getWorldPosition(V())),pelvisRest=o.root.worldToLocal(pelvis.getWorldPosition(V()));
  const jaw=bone('MJaw'),jawRest=jaw?.quaternion.clone();
  let tick=0;
  o.retarget=()=>{
   if(o.glbFar&&tick++%3)return;
   o.root.updateMatrixWorld(true);
   const inv=o.root.getWorldQuaternion(QT()).invert();
   const d=o.root.worldToLocal(o.body.getWorldPosition(V())).sub(bodyRest);
   pelvis.position.copy(pelvis.parent.worldToLocal(o.root.localToWorld(pelvisRest.clone().add(d))));
   for(const m of map){
    const want=inv.clone().multiply(m.p.getWorldQuaternion(QT())).multiply(m.off);
    const parent=inv.clone().multiply(m.b.parent.getWorldQuaternion(QT()));
    m.b.quaternion.copy(parent.invert().multiply(want));m.b.updateMatrixWorld(true)
   }
   if(jaw){const t=o.talking?Math.max(0,Math.sin(performance.now()/95))*.14:0;jaw.quaternion.copy(jawRest).multiply(QT().setFromAxisAngle(new Q.Vector3(0,0,1),t))}
  };
  const speak=o.speak;o.speak=on=>{o.talking=on;speak&&speak(on)};
  if(desc.accessories.lanyard)badge(o,bone('Spine2'),bone('Neck'),R);
  o.glb={name,clone,holder};o.details=[];
  if(typeof Animator!=='undefined'&&Animator.ready(desc.female?'f':'m'))o.anim=Animator.create(o,clone,desc.female);
  o.retarget();return true
 }

 // ---- rendering of the procedural figures
 // Skin: light wraps a little around the form and the edge of the shadow turns warm, the way light
 // scattered under the skin looks (a cheap subsurface approximation, no extra pass).
 function skin(m){
  m.roughness=.5;m.envMapIntensity=.35;
  m.onBeforeCompile=sh=>{
   // Only the diffuse light wraps; highlights keep the true angle, so nothing glints on the far side.
   sh.fragmentShader=sh.fragmentShader.replace('#include <lights_physical_pars_fragment>',THREE.ShaderChunk.lights_physical_pars_fragment.replace(
    'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
    '{ float nl = dot( geometryNormal, directLight.direction ); float wrap = saturate( ( nl + 0.4 ) / 1.4 );\n\t  reflectedLight.directDiffuse += wrap * mix( vec3( 1.0, 0.56, 0.44 ), vec3( 1.0 ), smoothstep( 0.0, 0.45, nl ) ) * directLight.color * BRDF_Lambert( material.diffuseColor ); }'));
   sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n reflectedLight.indirectDiffuse *= vec3( 1.04, 0.98, 0.96 );')
  };
  m.customProgramCacheKey=()=>'skin-sss';m.needsUpdate=true;return m
 }
 // Cloth: a woven normal map, projected in each body part's own space so the weave moves with the person.
 function cloth(m,normalUrl,size=.05){
  if(!normalUrl)return m;
  const t=new THREE.TextureLoader().load(normalUrl);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.NoColorSpace;
  m.normalMap=t;m.normalScale.setScalar(.55);m.roughness=.88;
  m.onBeforeCompile=sh=>{
   sh.vertexShader='varying vec3 chP;varying vec3 chN;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n chP=position;chN=normal;');
   sh.fragmentShader='varying vec3 chP;varying vec3 chN;vec2 chUv;\n'+sh.fragmentShader
    .replace('#include <normal_fragment_begin>','vec3 chA=abs(chN);chUv=(chA.y>max(chA.x,chA.z)?chP.xz:chA.x>chA.z?chP.zy:chP.xy)/'+size.toFixed(3)+';\n'+THREE.ShaderChunk.normal_fragment_begin.replace(/vNormalMapUv/g,'chUv'))
    .replace('#include <normal_fragment_maps>',THREE.ShaderChunk.normal_fragment_maps.replace(/vNormalMapUv/g,'chUv'))
  };
  m.customProgramCacheKey=()=>'cloth-weave';m.needsUpdate=true;return m
 }
 // Eyes: a wet cornea, so they catch the light of the room.
 function eyes(m){m.roughness=.06;m.envMapIntensity=1.1;m.needsUpdate=true;return m}
 function shade(M){
  const maps=window.MATERIAL_MAPS;
  if(M.skin)skin(M.skin);if(M.lip)skin(M.lip);if(M.eye)eyes(M.eye);
  if(M.cloth&&maps?.fabric)cloth(M.cloth,maps.fabric.normal,.045)
 }
 // ---- level of detail: faces, eyes and glasses are hidden far away, where they are a few pixels.
 const LOD={face:9,body:12};
 function lod(o,dist){
  // An avatar (about 9,000 triangles) is lighter than the procedural figure, so far away it is not swapped:
  // its skeleton is only updated every third frame (walk.js stops drawing people beyond 18 m).
  if(o.glb){o.glbFar=dist>LOD.body;return}
  if(!o.details)return;
  const near=dist<LOD.face;
  if(o.lodNear===near)return;
  o.lodNear=near;for(const m of o.details)m.visible=near
 }
 return {VERSION,ENUM,preload,dress,choose,templates,describe,lookCode,fromLook,forStaff,forFounder,forPlayer,toJSON,fromJSON,register,build,shade,lod,LOD,providers}
})();
