// Architectural components of the 3D floors (js/walk.js), in real metres.
// Arch(kit) gets the drawing helpers of walk.js and returns builders that every floor shares:
// exposed ceiling services, columns, door hardware, sockets, signage, lift panels, a reception
// counter, kitchen units, lounge and meeting-room furniture. Anything solid is registered with
// kit.wall() so routes and staff go around it; nothing here moves walls or doors of the plan.
// The references are the photos of the IT-Park floors: black open ceilings with ducts and cable
// trays, frosted glass with black frames, wood door frames, long pull handles, concrete lift cores.
const Arch=K=>{
 const {Q,block,tube,group,label,wall,M}=K,pi=Math.PI;
 // A horizontal tube from (x1,z1) to (x2,z2) at height y.
 function run(p,c,x1,z1,x2,z2,y,r){
  const len=Math.hypot(x2-x1,z2-z1),m=tube(p,c,(x1+x2)/2,y,(z1+z2)/2,r,len);
  m.rotation.order='YXZ';m.rotation.y=Math.atan2(x2-x1,z2-z1);m.rotation.x=pi/2;return m
 }
 const along=(x1,z1,x2,z2,t)=>[x1+(x2-x1)*t,z1+(z2-z1)*t];
 const CEIL=3.0;
 // Round spiral duct with joint bands every 1.2 m, threaded hangers and downward diffusers.
 function duct(p,x1,z1,x2,z2,y=2.7,r=.14,diffusers=3){
  const len=Math.hypot(x2-x1,z2-z1);if(len<.6)return;
  run(p,M.duct,x1,z1,x2,z2,y,r);
  // both ends turn up into the slab, so the run reads as part of a system
  for(const [x,z] of [[x1,z1],[x2,z2]]){tube(p,M.duct,x,(y+CEIL)/2,z,r,CEIL-y);tube(p,M.ductBand,x,y,z,r+.006,.02)}
  for(let s=.6;s<len;s+=1.2){const [x,z]=along(x1,z1,x2,z2,s/len);run(p,M.ductBand,...along(x1,z1,x2,z2,(s-.02)/len),...along(x1,z1,x2,z2,(s+.02)/len),y,r+.009)}
  for(let s=.9;s<len;s+=2.4){const [x,z]=along(x1,z1,x2,z2,s/len);tube(p,M.rod,x,(y+r+CEIL)/2,z,.005,CEIL-y-r);block(p,M.rod,x,y+r+.01,z,.05,.02,.05)}
  if(diffusers)for(let s=diffusers/2;s<len-.3;s+=diffusers){const [x,z]=along(x1,z1,x2,z2,s/len);tube(p,M.ductBand,x,y-r-.03,z,.07,.08);tube(p,M.grille,x,y-r-.072,z,.062,.006)}
 }
 // Open cable tray: base, two lips, a bundle of cables, hangers in pairs.
 function tray(p,x1,z1,x2,z2,y=2.86,w=.3){
  const len=Math.hypot(x2-x1,z2-z1),ang=Math.atan2(x2-x1,z2-z1),[cx,cz]=along(x1,z1,x2,z2,.5);
  const g=group(p,cx,y,cz);g.rotation.y=ang;
  block(g,M.tray,0,0,0,w,.008,len);for(const s of [-1,1])block(g,M.tray,s*w/2,.035,0,.008,.07,len);
  for(let i=0;i<4;i++)run(g,i%2?M.cable:M.cableGrey,-w/3+i*w/4.5,-len/2,-w/3+i*w/4.5,len/2,.022,.012);
  for(let s=-len/2+.5;s<len/2;s+=1.5)for(const k of [-1,1])tube(g,M.rod,k*(w/2+.02),(CEIL-y)/2,s,.005,CEIL-y)
 }
 // Sprinkler heads below the red main.
 function sprinklers(p,x,z1,z2,y){for(let z=z1+.7;z<z2;z+=2.6){tube(p,M.sprinkler,x,y-.06,z,.008,.08);tube(p,M.chrome,x,y-.11,z,.022,.012)}}
 // Linear LED pendant: anodised profile, end caps, opal diffuser, two cables.
 function linear(p,x,y,z,w,d){
  const along=d>w,L=Math.max(w,d);
  block(p,M.profile,x,y+.035,z,along?.07:L,.05,along?L:.07);
  block(p,K.glow,x,y+.006,z,along?.058:L-.02,.012,along?L-.02:.058);
  for(const s of [-1,1])block(p,M.profile,x+(along?0:s*L/2),y+.035,z+(along?s*L/2:0),along?.074:.008,.054,along?.008:.074);
  for(const s of [-1,1]){const cx=x+(along?0:s*L*.38),cz=z+(along?s*L*.38:0);tube(p,M.wire,cx,(y+CEIL)/2+.03,cz,.0025,CEIL-y-.06);tube(p,M.profile,cx,CEIL-.01,cz,.03,.02)}
 }
 // Structural column, concrete with a recessed black base and a shadow gap at the ceiling.
 function column(p,x,z,w,d){
  block(p,M.concrete,x,1.53,z,w,2.94,d);block(p,M.black,x,.05,z,w-.012,.1,d-.012);block(p,M.black,x,2.995,z,w-.02,.01,d-.02);
  wall(x,z,w,d)
 }
 // Two-gang socket plate on a wall; n is the outward normal (unit, x or z).
 function socket(p,x,y,z,nx,nz){
  const t=.011,w=.15,h=.082,face=(dx,dz)=>[x+nx*dx+(nz?dz:0),z+nz*dx+(nx?dz:0)];
  block(p,M.switchPlate,x,y,z,nx?t:w,h,nz?t:w);
  for(const s of [-1,1]){const [a,b]=face(t*.6,s*.037);block(p,M.socketHole,a,y,b,nx?.004:.05,.05,nz?.004:.05)}
 }
 // Long vertical pull handle on a glass or wooden door (in the door's own group: door plane x=0, width along z).
 function pull(g,z,h=.9,y=1.05){
  for(const s of [-1,1]){
   tube(g,M.steel,s*.062,y,z,.012,h);
   for(const k of [-.36,.36])block(g,M.steel,s*.04,y+k*h,z,.045,.018,.018)
  }
 }
 // Lift call panel: brushed plate with up and down buttons; n is the side it faces.
 function callPanel(p,x,z,nx){
  block(p,M.steel,x,1.18,z,.012,.3,.11);
  for(const [y,on] of [[1.24,1],[1.12,0]]){
   tube(p,on?K.glow:M.black,x+nx*.01,y,z,.024,.012).rotation.z=pi/2;
   tube(p,M.chrome,x+nx*.008,y,z,.031,.008).rotation.z=pi/2
  }
 }
 // Department sign: dark plate on aluminium stand-offs with a lime top edge.
 function signEdge(p,x,y,z,w,h,vertical,dx,dz){
  block(p,M.lime,x,y+h/2+.008,z,vertical?.052:w,.012,vertical?w:.052);
  for(const s of [-1,1]){const o=s*(w/2-.08);tube(p,M.chrome,x+(vertical?0:o)+dx*.03,y,z+(vertical?o:0)+dz*.03,.011,.012).rotation[vertical?'z':'x']=pi/2}
 }
 // Information counter of a lift lobby, facing +z by default (rot turns it): oak front, white top, lime line.
 function reception(p,x,z,rot=0,w=1.7){
  const g=group(p,x,0,z);g.rotation.y=rot;
  block(g,M.black,0,.05,0,w-.06,.1,.58);
  block(g,M.oak,0,.58,.27,w,1.0,.05);
  for(const s of [-1,1])block(g,M.oak,s*(w/2-.025),.58,0,.05,1.0,.6);
  block(g,M.solid,0,1.1,.2,w+.04,.035,.3);
  block(g,M.lime,0,.98,.298,w,.035,.008);
  block(g,M.solid,0,.74,-.06,w-.1,.03,.5);
  label(g,'IT-PARK   INFORMATION',0,.62,.296,w*.72,.13,0,'#2b2418','#e8f3d6');
  block(g,M.black,-.2,.92,-.18,.5,.3,.03).rotation.x=-.12;block(g,M.screenBlue,-.2,.92,-.164,.46,.26,.004).rotation.x=-.12;
  block(g,M.black,-.2,.77,-.15,.16,.02,.12);block(g,M.black,.22,.765,-.05,.36,.012,.13);
  const c=group(g,.05,0,-.62);c.rotation.y=pi;
  tube(c,M.black,0,.24,0,.03,.38);block(c,M.fabric,0,.47,0,.46,.08,.44);block(c,M.fabric,0,.78,-.2,.44,.52,.06);
  wall(x,z-.12*Math.cos(rot),Math.abs(Math.cos(rot))*w+Math.abs(Math.sin(rot))*.85,Math.abs(Math.sin(rot))*w+Math.abs(Math.cos(rot))*.85)
 }
 // Kitchen units along a counter: plinth, door fronts with gaps and bar handles, sink with tap,
 // splashback, LED strip under the wall cabinets. The counter runs along z at x0 (front face xf).
 function kitchen(p,xWall,xFront,z1,z2,sinkZ){
  const n=Math.max(1,Math.round((z2-z1)/.6)),u=(z2-z1)/n,dir=Math.sign(xFront-xWall);
  block(p,M.black,xFront-dir*.06,.05,(z1+z2)/2,.012,.1,z2-z1);
  for(let i=1;i<n;i++)block(p,M.black,xFront+dir*.002,.52,z1+i*u,.004,.82,.004);
  for(let i=0;i<n;i++)block(p,M.steel,xFront+dir*.022,.84,z1+(i+.5)*u,.016,.014,.18);
  block(p,M.black,xFront+dir*.002,.9,(z1+z2)/2,.004,.004,z2-z1);
  block(p,M.splash,xWall+dir*.012,1.24,(z1+z2)/2,.02,.5,z2-z1);
  block(p,K.glow,xWall+dir*.12,1.655,(z1+z2)/2,.02,.008,z2-z1-.1);
  if(sinkZ!=null){
   const xs=(xWall+xFront)/2+dir*.05;
   block(p,M.steel,xs,.994,sinkZ,.42,.01,.52);block(p,M.sinkDark,xs,.996,sinkZ,.36,.006,.44);
   const tx=xWall+dir*.1;tube(p,M.chrome,tx,1.13,sinkZ,.016,.26);
   run(p,M.chrome,tx,sinkZ,tx+dir*.2,sinkZ,1.255,.011);tube(p,M.chrome,tx+dir*.2,1.23,sinkZ,.011,.05);
   block(p,M.chrome,tx,1.2,sinkZ+.05,.012,.012,.07)
  }
 }
 // Lounge: rug and a low walnut table on steel legs; skipped if it would block the way in.
 function loungeTable(p,x,z,w=1.1,d=.55){
  block(p,M.rug,x,.006,z-.15,w+1.5,.012,d+1.2);
  block(p,M.walnut,x,.39,z,w,.035,d);
  for(const s of [-1,1])for(const k of [-1,1])tube(p,M.steel,x+s*(w/2-.06),.19,z+k*(d/2-.06),.012,.37);
  block(p,M.ceramic,x+.25,.425,z-.05,.18,.04,.12);tube(p,M.ceramic,x-.28,.46,z+.08,.045,.1);
  wall(x,z,w,d)
 }
 // Meeting-room display on a floor stand, facing +z in its own frame.
 function display(p,x,z,rot){
  const g=group(p,x,0,z);g.rotation.y=rot;
  block(g,M.steel,0,.012,0,.7,.024,.42);tube(g,M.black,0,.8,-.05,.035,1.55);
  block(g,M.black,0,1.38,0,1.42,.82,.05);block(g,M.slide||M.screenBlue,0,1.38,.027,1.36,.76,.004);
  wall(x,z,Math.abs(Math.cos(rot))*1.42+Math.abs(Math.sin(rot))*.42,Math.abs(Math.sin(rot))*1.42+Math.abs(Math.cos(rot))*.42)
 }
 // Desk details: floor box and cable spine (in the desk's own group).
 function deskPower(g){block(g,M.alu,0,.006,-.18,.22,.012,.22);tube(g,M.cable,0,.37,-.22,.028,.72)}
 return {run,duct,tray,sprinklers,linear,column,socket,pull,callPanel,signEdge,reception,kitchen,loungeTable,display,deskPower}
};
