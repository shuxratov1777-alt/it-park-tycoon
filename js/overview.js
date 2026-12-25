// Floor art uses the plan projection at T=64, with origin (720,136).
// Only the static interior is baked. People and hit targets follow live coordinates.
const Overview=(()=>{
 const images={},pins=[],people=[],sheet=new Image();
 sheet.src='assets/commute.webp';
 const kit=new Image(),roomTags=[];
 kit.src='assets/kit.webp';
 for(const f of Object.keys(PLAN)){
  const img=images[f]=new Image();
  img.src='assets/floor-'+f+'.webp';
 }
 let lastArt,plate;
 function backdropFor(img){
  if(lastArt===img)return plate;
  lastArt=img;
  plate=document.createElement('canvas');
  plate.width=2560;plate.height=2048;
  const c=plate.getContext('2d');
  c.translate(512,512);
  // Extend the crop for portrait screens, wide windows and camera pans.
  c.drawImage(img,0,0,1536,1024);
  c.drawImage(img,0,img.height-2,img.width,2,0,1023,1536,513);
  // The tower sinks into the shade instead of ending in stripes.
  const dusk=c.createLinearGradient(0,930,0,1330);dusk.addColorStop(0,'#0e1f2a00');dusk.addColorStop(.45,'#0e1f2abf');dusk.addColorStop(1,'#0e1f2a');
  c.fillStyle=dusk;c.fillRect(0,930,1536,606);
  c.save();c.scale(1,-1);c.drawImage(plate,512,512,1536,512,0,0,1536,512);c.restore();
  for(const edge of [0,1536]){
   c.save();c.translate(edge,0);c.scale(-1,1);
   c.drawImage(plate,edge?1536:512,0,512,2048,edge?-512:0,-512,512,2048);c.restore();
  }
  const blur=document.createElement('canvas');blur.width=2560;blur.height=2048;
  const b=blur.getContext('2d');b.filter='blur(9px)';b.drawImage(plate,0,0);
  for(const [x,y,x2,y2] of [[0,0,0,62],[0,0,46,0],[1536,0,1490,0],[0,1024,0,950]]){
   const grad=c.createLinearGradient(x,y,x2,y2);grad.addColorStop(0,'#000');grad.addColorStop(1,'#0000');
   c.globalCompositeOperation='destination-out';c.fillStyle=grad;c.fillRect(-512,-512,2560,2048)
  }
  c.globalCompositeOperation='destination-over';c.drawImage(blur,-512,-512);c.globalCompositeOperation='source-over';
  return plate
 }
 // behind the doors of a lift
 const hidden=w=>w.mode==='ride'||w.mode==='leave'||!!w.lift&&(w.lift.side<0?w.x<=5.45:w.x>=6.75);
 function person(w){
  if(!sheet.naturalWidth||hidden(w)||w.mode==='stay'&&w!==actor&&w.home==null)return;
  const [x,y]=P(w.x,w.y,w.z||0),main=w===actor;
  // Whoever stands and tells us something looks at the player; in a talk at the door both face each other.
  let {sx=0,sy=0}=w;
  if(!main&&!w.mv&&w.home!=null){sx=.45;sy=.9}
  if(main&&!w.mv){
   const ph=S.story.ph;
   if(ph==='ask'||w.out||!w.door){sx=0;sy=1}else if(w.work)[sx,sy]=w.door.face
  }
  const angle=Math.round(Math.atan2(sx,sy)*4/Math.PI+8)%8;
  const variant=main?(lookOf(SIT[S.story.i].h).long?0:1):w.guide?w.k:2+w.k%6;
  const frame=(w.mv||w.f)?Math.floor((w.ph||0)*12/(2*Math.PI))%12:12;
  const h=T*1.41;
  people.push({w,x,y,h});
  g.save();g.globalAlpha=w.al??1;
  // A service core screens the lower part of a passing figure.
  // Vertices use the same crop as the architectural plates.
  function behind(points){
   g.beginPath();g.rect(0,0,W,H);
   points.forEach(([u,v],i)=>g[i?'lineTo':'moveTo'](ox+(u-720)*T/64,oy+(v-136)*T/64));
   g.closePath();g.clip('evenodd')
  }
  if(w.x<7.47&&w.y<5.08)behind([[828,420],[963,349],[1011,373],[1011,466],[872,539],[828,516]]);
  if(w.x<5.54&&w.y<5.07)behind([[691,344],[834,272],[880,296],[880,388],[740,460],[691,435]]);
  if(w.x<7.4&&w.y<6.64)behind([[609,470],[702,426],[866,506],[866,543],[783,585],[609,502]]);
  if(main){
   g.beginPath();g.ellipse(x,y,T*.27,T*.125,0,0,Math.PI*2);
   g.fillStyle='#bade7750';g.fill();g.strokeStyle='#efffd2';g.lineWidth=1.4;g.stroke()
  }
  const live=main||w.guide?Crew.figure(pose(w,Math.atan2(sx,sy))):w.q!=null||w.look?waiter(w,Math.atan2(sx,sy)):null;
  if(live){
   // the light comes from the windows on the left, so the shadow falls to the right
   g.beginPath();g.ellipse(x,y,T*.16,T*.075,0,0,Math.PI*2);g.fillStyle='#0b151a70';g.fill();
   g.beginPath();g.ellipse(x+T*.2,y+T*.05,T*.32,T*.085,.22,0,Math.PI*2);g.fillStyle='#0b151a38';g.fill();
   const b=h*1.08;g.drawImage(live,x-b*.3,y-b*.807,b*.6,b)
  }else g.drawImage(sheet,frame*96,(variant*8+angle)*160,96,160,x-h*.3,y-h*.807,h*.6,h);
  g.restore()
 }
 // People who wait in the lobby are drawn a few times a second and kept, so a full lobby stays light.
 function waiter(w,yaw){
  const now=performance.now();
  if(!w.snap||now-w.snapAt>(w.mv?40:150)){
   const k=w.look||{id:SIT[w.q].h,w:lookOf(SIT[w.q].h).long,kind:'case'},m=w.look?(w.mate!=null?'happy':'calm'):Day.feeling(w);
   const live=Crew.figure({id:k.id,female:k.w,kind:k.kind,yaw,walking:!!w.mv,talk:Grow.thinking()===w,mood:m,pose:Day.pose(w)});
   if(!live)return null;
   w.snap??=document.createElement('canvas');w.snapAt=now;
   if(w.snap.width!==live.width||w.snap.height!==live.height){w.snap.width=live.width;w.snap.height=live.height}
   const c=w.snap.getContext('2d');c.clearRect(0,0,live.width,live.height);c.drawImage(live,0,0)
  }
  return w.snap
 }
 // What the founder or the colleague is doing right now.
 function pose(w,yaw){
  const s=S.story,ph=s.ph,a=actor;
  if(w.guide)return {id:w.guide.id,female:w.guide.female,kind:'desk',yaw,walking:false,mood:ph==='result'?'happy':'calm',pose:'',
   talk:ph==='go'?a.work>1.3:ph==='sent'?!!s.line:ph==='plan'};
  const m=/sent|result/.test(ph)&&!s.line&&w.out?ph==='result'?'happy':feel().m:'';
  return {id:SIT[s.i].h,female:lookOf(SIT[s.i].h).long,kind:'case',yaw,walking:!!w.mv,
   talk:!w.mv&&(ph==='ask'?cam.e<5:w.work>.15&&w.work<1.3),
   mood:{happy:'happy',angry:'cross',sad:'unsure',unsure:'unsure'}[m]||(ph==='ask'?'unsure':'calm'),
   pose:{happy:'cheer',angry:'cross',sad:'low'}[m]||''}
 }
 // The colleague of the division, waiting at the door for the founder.
 function specialist(tale){
  const w=actor,d=w?.door,ph=S.story.ph;
  if(!tale||!d||d.k!==target()||ph==='ask'||w.leave)return null;
  if(ph==='go'&&!w.work&&Math.hypot(w.x-d.o[0],w.y-d.o[1])>2.6)return null;
  const guide=Crew.who(S.floor,d.k);
  return {x:d.desk[0],y:d.desk[1],guide,k:guide.female?2:3,mode:'tale',sx:-d.face[0],sy:-d.face[1],ph:0}
 }
 // Name of the division on a plate over its door.
 let plateEnd=0;
 function doorPlate(tale){
  plateEnd=0;
  const w=actor,d=w?.door;
  if(!tale||S.story.ph==='ask'||!d||d.k!==target()||cam.k<.3)return;
  const t=nameOf(S.floor,d.k),n=String(S.floor),u=W<560?13:17,[x0,y0]=P(d.desk[0],d.desk[1],1.95),[,foot]=P(d.desk[0],d.desk[1],1.12);
  g.save();g.globalAlpha=Math.min(1,(cam.k-.3)*2.5);
  g.font='600 '+u+'px "Segoe UI",Arial,sans-serif';
  const a=g.measureText(n).width+u*1.1,b=g.measureText(t).width+u*1.5,h=u*2.05,left=$('tower').offsetWidth+16;
  const x=Math.max(left,Math.min(W-a-b-8,x0-(a+b)/2)),y=Math.max(W<560?46:66,y0-h);
  plateEnd=y+h;
  g.strokeStyle='#b9de76';g.lineWidth=2;g.beginPath();g.moveTo(Math.max(x+8,Math.min(x+a+b-8,x0)),y+h);g.lineTo(x0,Math.max(y+h,foot));g.stroke();
  g.shadowColor='#07191790';g.shadowBlur=12;g.shadowOffsetY=3;
  g.fillStyle='#10292a';g.beginPath();g.roundRect(x,y,a+b,h,7);g.fill();g.shadowColor='transparent';
  g.fillStyle='#b9de76';g.beginPath();g.roundRect(x,y,a,h,[7,0,0,7]);g.fill();
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#10292a';g.fillText(n,x+a/2,y+h/2+1);
  g.fillStyle='#fff';g.fillText(t,x+a+b/2,y+h/2+1);g.restore()
 }
 function mark(p,t,on){
  const d=W<500?20:25,[x,y]=p;
  pins.push({x,y,t,d});
  g.save();g.translate(Math.round(x),Math.round(y));
  g.shadowColor='#07191780';g.shadowBlur=7;g.shadowOffsetY=2;
  g.beginPath();g.roundRect(-d/2,-d/2,d,d,6);
  g.fillStyle=on?'#c3ea83':'#132e2d';g.fill();g.shadowColor='transparent';
  g.strokeStyle=on?'#fff':'#e3f8d6';g.lineWidth=1.4;g.stroke();
  g.fillStyle=on?'#112820':'#fff';g.font='600 '+(d*.57)+'px Segoe UI, sans-serif';
  g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,0);g.restore()
 }
 function label(p,t,on=false,room=-1){
  g.save();
  g.font='600 '+(W<550?11:13)+'px Segoe UI, sans-serif';
  const w=g.measureText(t).width+18,x=Math.max(3,Math.min(W-w-3,p[0]-w/2)),y=p[1]-12;
  if(room>=0)roomTags.push({x,y,w,room});
  g.shadowColor='#0a181e70';g.shadowBlur=7;g.shadowOffsetY=2;
  g.beginPath();g.roundRect(x,y,w,23,6);g.fillStyle=on?'#ceeaa2':'#132524ef';g.fill();
  g.shadowColor='transparent';g.fillStyle=on?'#10281e':'white';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x+w/2,y+11.5);g.restore()
 }
 function render(){
  const img=images[S.floor],F=FLOORS[S.floor],B=shown(S.floor),scale=T/64;
  roomTags.length=pins.length=people.length=0;
  if(!img?.naturalWidth)return false;
  g.setTransform(DPR,0,0,DPR,0,0);
  g.fillStyle='#17272a';g.fillRect(0,0,W,H);
  g.drawImage(backdropFor(img),ox-1232*scale,oy-648*scale,2560*scale,2048*scale);
  const shade=g.createLinearGradient(0,0,0,Math.min(H*.32,165));
  shade.addColorStop(0,'#0b1d27a0');shade.addColorStop(1,'#0b1d2700');
  g.fillStyle=shade;g.fillRect(0,0,W,H);
  if(night()){g.fillStyle='#0b245f46';g.fillRect(0,0,W,H)}
  const tale=inTale(),build=!tale&&!(tab==='story'&&(live()||Day.board()));
  const picked=tale&&choosing()&&hit>=0?SIT[S.story.i].a[hit]:null;
  const focus=tale&&cam.k>.25?-1:picked&&floorOf(picked)===S.floor?roomOf(picked):tale?target():build?sel:-1;
  for(const [i,q] of F.rooms.entries()){
   if(!F.fix[i]&&B[i]&&kit.naturalWidth){
    const [x,y,w,d]=q, [cx,cy]=P(x+w/2,y+d/2);
    const variant=({hall:1,rent:2,lab:3,cafe:4})[B[i].t]??0;
    const unit=Math.min(1,w/1.45,d/1.12)*T*Math.SQRT2/3.4;
    g.drawImage(kit,360*variant,0,360,260,cx-unit*4.5,cy-unit*3.25,unit*9,unit*6.5)
   }
   if(i!==focus&&(!build||B[i]))continue;
   for(const [x,y,w,d] of rects(q)){
    g.beginPath();for(const [a,b] of [[x,y],[x+w,y],[x+w,y+d],[x,y+d]])g.lineTo(...P(a,b,.08));
    g.closePath();g.fillStyle=i===focus?'#badf6c45':'#131e29a6';g.fill();
    g.strokeStyle=i===focus?'#e0ff99':'#ffffff88';g.lineWidth=i===focus?2:1;g.stroke()
   }
  }
  const guide=specialist(tale),folks=guide?[...walkers.filter(w=>w===actor||Math.hypot(w.x-guide.x,w.y-guide.y)>.75),guide]:[...walkers];
  for(const w of folks.sort((a,b)=>a.x+a.y-b.x-b.y))person(w);
  if(build)F.rooms.forEach(([x,y,w,d],i)=>{
   const r=B[i],on=i===sel,p=P(x+w/2,y+d/2,.34);
   const name=F.short?.[i]||nameOf(S.floor,i)||(r?TYPES[r.t].n:tl('Available'));
   label(p,!on&&T<50?(r?String(i+1):'+'):(r?name+' · '+r.l:isOpen(S.floor)?'+ '+name:name),on,i)
  });
  for(const f of floats){
   const [x,y,w,d]=F.rooms[f.i]||[0,0,0,0];label(P(x+w/2,y+d/2,1+f.a),f.t,true)
  }
  const fs=W<540?11:13;
  doorPlate(tale);Day.draw();Homes.draw();storyDraw(F,fs);Grow.draw();curtain();return true
 }
 function pinAt(e){
  const b=cv.getBoundingClientRect();
  return pins.find(p=>Math.abs(e.clientX-b.left-p.x)<p.d*.65&&Math.abs(e.clientY-b.top-p.y)<p.d*.65)
 }
 function personAt(x,y){
  return people.filter(o=>o.w!==actor&&!o.w.guide&&Math.abs(x-o.x)<Math.max(12,o.h*.17)&&y<o.y+7&&y>o.y-Math.max(26,o.h*.8)).sort((a,b)=>b.y-a.y)[0]?.w
 }
 function roomAt(x,y){
  return roomTags.find(t=>x>=t.x&&x<=t.x+t.w&&y>=t.y&&y<=t.y+23)?.room
 }
 return {render,mark,label,hidden,under:()=>plateEnd,pinAt,roomAt,personAt}
})();
