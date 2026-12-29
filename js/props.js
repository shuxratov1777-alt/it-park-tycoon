// Office objects of the 3D floors: detailed procedural models in real sizes (metres).
// Props(kit) gets the helpers of js/walk.js and returns builders. Every shape comes from a shared,
// cached geometry, so the instancing in walk.js (batch) turns all copies on a floor into one draw.
// Small things carry geometry.userData.lod (metres): walk.js draws them only near the camera.
// The models are original work for this game (see assets/LICENSES.md); textures are CC0 or drawn here.
const Props=K=>{
 const {Q,mesh,group,M}=K,pi=Math.PI,G=new Map();
 const geo=(key,make,lod)=>{if(!G.has(key)){const g=make();if(lod)g.userData.lod=lod;G.set(key,g)}return G.get(key)};
 // Rounded box: a rounded rectangle in plan, extruded up, with a small bevel on the edges.
 function rbox(w,h,d,r=.01,lod=0){
  return geo(`rb${w},${h},${d},${r}`,()=>{
   const b=Math.min(r*.6,h*.3,.012),rr=Math.max(.0005,Math.min(r,w/2-b-.001,d/2-b-.001)),W=w/2-b,D=d/2-b,s=new Q.Shape();
   s.moveTo(-W+rr,-D);s.lineTo(W-rr,-D);s.quadraticCurveTo(W,-D,W,-D+rr);s.lineTo(W,D-rr);s.quadraticCurveTo(W,D,W-rr,D);
   s.lineTo(-W+rr,D);s.quadraticCurveTo(-W,D,-W,D-rr);s.lineTo(-W,-D+rr);s.quadraticCurveTo(-W,-D,-W+rr,-D);
   const g=new Q.ExtrudeGeometry(s,{depth:Math.max(.0005,h-2*b),bevelEnabled:b>.0005,bevelSize:b,bevelThickness:b,bevelSegments:1,curveSegments:2});
   g.rotateX(-pi/2);g.translate(0,-(h-2*b)/2,0);g.computeVertexNormals();return g
  },lod)
 }
 const cyl=(r1,r2,h,n=12,lod=0)=>geo(`cy${r1},${r2},${h},${n}`,()=>new Q.CylinderGeometry(r1,r2,h,n),lod);
 const sph=(n=10,lod=0)=>geo('sp'+n,()=>new Q.SphereGeometry(1,n,Math.max(4,n*.6|0)),lod);
 const tor=(r,t,arc=pi,lod=0)=>geo(`to${r},${t},${arc}`,()=>new Q.TorusGeometry(r,t,6,14,arc),lod);
 const plane=(w,h,lod=0)=>geo(`pl${w},${h}`,()=>new Q.PlaneGeometry(w,h),lod);
 const lathe=(key,pts,n=18,lod=0)=>geo('la'+key,()=>new Q.LatheGeometry(pts.map(([x,y])=>new Q.Vector2(x,y)),n),lod);
 const put=(p,g,m,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{const o=mesh(p,g,m,x,y,z,sx,sy,sz);o.rotation.set(rx,ry,rz);return o};

 // ---- drawn textures: screens, keycaps, paper, ID card
 function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new Q.CanvasTexture(c);t.colorSpace=Q.SRGBColorSpace;t.anisotropy=4;return t}
 const unlit=t=>new Q.MeshBasicMaterial({map:t});
 // A lit screen: the picture is its own light, the glass on top is dark and glossy, so it reflects the room.
 const screenMat=t=>{const m=new Q.MeshStandardMaterial({color:0x040506,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.9,roughness:.16,metalness:0,envMapIntensity:.8});
  m.userData.ssr=.3;if(typeof Reflections!=='undefined'){m.onBeforeCompile=sh=>Reflections.patch(sh,{ssr:.3});m.customProgramCacheKey=()=>'screen'}return m};
 const SCREENS=['code','sheet','dash','mail','portal'].map(kind=>screenMat(canvasTex(384,224,(c,w,h)=>{
  const bg={code:'#1b2028',sheet:'#f4f6f3',dash:'#13221d',mail:'#f2f4f6',portal:'#f5f7f2'}[kind];c.fillStyle=bg;c.fillRect(0,0,w,h);
  let seed=kind.length*97;const r=()=>((seed=seed*16807%2147483647)/2147483647);
  if(kind==='code'){for(let i=0;i<17;i++){let x=14+(i%5)*12;for(let j=0;j<4;j++){const l=10+r()*50;c.fillStyle=['#7fb4e6','#c3e88d','#f78c6c','#c792ea','#8aa0b2'][(i+j)%5];c.fillRect(x,10+i*12,l,5);x+=l+6}}}
  if(kind==='sheet'){c.fillStyle='#217346';c.fillRect(0,0,w,18);c.strokeStyle='#cfd6cf';for(let i=0;i<14;i++){c.beginPath();c.moveTo(0,30+i*14);c.lineTo(w,30+i*14);c.stroke()}for(let i=0;i<7;i++){c.beginPath();c.moveTo(20+i*52,22);c.lineTo(20+i*52,h);c.stroke()}c.fillStyle='#3d4a44';for(let i=0;i<13;i++)for(let j=0;j<6;j++)c.fillRect(26+j*52,34+i*14,14+r()*28,4)}
  if(kind==='dash'){c.fillStyle='#9ed43c';for(let i=0;i<9;i++){const v=30+r()*90;c.fillRect(24+i*18,200-v,11,v)}c.strokeStyle='#5fc3e4';c.lineWidth=3;c.beginPath();for(let i=0;i<9;i++)c.lineTo(214+i*18,150-r()*80);c.stroke();c.fillStyle='#e8f3d6';for(let i=0;i<3;i++)c.fillRect(214+i*55,24,46,30)}
  if(kind==='mail'){c.fillStyle='#e1e7ec';c.fillRect(0,0,110,h);for(let i=0;i<9;i++){c.fillStyle=i===2?'#cfe6b0':'#ffffff';c.fillRect(116,8+i*24,262,20);c.fillStyle='#57616a';c.fillRect(122,13+i*24,60,4);c.fillRect(122,20+i*24,150,3)}}
  if(kind==='portal'){c.fillStyle='#1e1e1e';c.fillRect(0,0,w,22);c.fillStyle='#7dba28';c.fillRect(8,6,46,10);for(let i=0;i<3;i++){c.fillStyle='#ffffff';c.fillRect(14+i*122,40,110,80);c.fillStyle='#7dba28';c.fillRect(14+i*122,40,110,6)}c.fillStyle='#d9d9d9';for(let i=0;i<5;i++)c.fillRect(14,136+i*16,350-i*40,6)}
 })));
 const KEYS=new Q.MeshStandardMaterial({map:canvasTex(256,96,(c,w,h)=>{c.fillStyle='#202327';c.fillRect(0,0,w,h);c.fillStyle='#34383e';
  for(let row=0;row<5;row++)for(let i=0;i<15;i++){const kw=row===4&&i>3&&i<10?0:14;if(!kw)continue;c.fillRect(5+i*16.6+(row%2)*3,5+row*18,kw,14)}c.fillRect(70,77,100,14)}),roughness:.6});
 const DOC=new Q.MeshStandardMaterial({map:canvasTex(128,180,(c,w,h)=>{c.fillStyle='#fbfbf8';c.fillRect(0,0,w,h);c.fillStyle='#7dba28';c.fillRect(10,10,30,8);c.fillStyle='#8b9096';
  for(let i=0;i<16;i++)c.fillRect(10,30+i*9,i%5===4?60:100,3)}),roughness:.9});
 const IDCARD=new Q.MeshStandardMaterial({map:canvasTex(128,80,(c,w,h)=>{c.fillStyle='#ffffff';c.fillRect(0,0,w,h);c.fillStyle='#1e1e1e';c.fillRect(0,0,w,16);c.fillStyle='#7dba28';c.fillRect(0,h-10,w,10);
  c.fillStyle='#c9d6c0';c.fillRect(8,22,32,40);c.fillStyle='#6b5a4a';c.beginPath();c.arc(24,36,8,0,7);c.fill();c.fillRect(14,46,20,14);c.fillStyle='#2b2f33';for(let i=0;i<4;i++)c.fillRect(48,26+i*9,60-i*10,4);c.fillStyle='#7dba28';c.fillRect(6,4,28,8)}),roughness:.4});
 const SLIDE=screenMat(canvasTex(512,288,(c,w,h)=>{c.fillStyle='#0f2a1e';c.fillRect(0,0,w,h);c.fillStyle='#9ed43c';c.fillRect(32,34,150,12);c.fillStyle='#ffffff';c.font='bold 30px Arial';c.fillText('Q4 resident growth',32,86);
  c.fillStyle='#9ed43c';[60,90,75,120,150,175].forEach((v,i)=>c.fillRect(40+i*48,250-v,30,v));c.strokeStyle='#e8f3d6';c.lineWidth=3;c.beginPath();[180,160,170,120,96,70].forEach((v,i)=>c.lineTo(330+i*28,v));c.stroke()}));
 const PANEL=unlit(canvasTex(64,40,(c,w,h)=>{c.fillStyle='#17323d';c.fillRect(0,0,w,h);c.fillStyle='#9ed43c';c.fillRect(6,8,30,5);c.fillStyle='#d8eef6';c.fillRect(6,20,50,3);c.fillRect(6,28,36,3)}));

 // ---- materials (from the PBR library when it is there)
 const mat=K.mat;
 const plasticBlack=mat('plastic','#1f2226'),plasticDark=mat('plastic','#2c3035'),plasticGrey=mat('plastic','#c9ccc8'),plasticWhite=mat('plastic','#eceeec',{rough:.5});
 const chrome=M.chrome,alu=M.alu,rubber=mat('rubber','#18191b');
 const coffee=new Q.MeshStandardMaterial({color:0x2a160b,roughness:.15}),paper=mat('paint','#f7f6f1'),water=new Q.MeshPhysicalMaterial({color:0x9cc8e8,transparent:true,opacity:.45,roughness:.05,depthWrite:false});
 const MUGS=['#f2f1ec','#1f2226','#7dba28','#2f5d8a','#b4453a','#e8d9b5'].map(c=>mat('plastic',c,{rough:.3}));
 const NOTE=['#2f5d8a','#1f2226','#7dba28','#b4453a','#c9a227'].map(c=>mat('leather',c));
 const STICKY=['#f6e36a','#9fe08a','#f7a3c0','#8fd3f5'].map(c=>new Q.MeshStandardMaterial({color:c,roughness:.9}));
 const SEATS={'#21252b':['#2a2e33','#353a41','#2d3a45','#3c3f44']};

 // ---- ergonomic chair. Local frame: seat centre on the axis, the sitter faces +z.
 function chair(g,seatColour,rnd=Math.random,o={}){
  const palette=SEATS[seatColour],colour=palette?palette[rnd()*palette.length|0]:seatColour;
  const seat=palette?mat('fabric',colour):mat('leather',colour),frame=plasticBlack;
  for(let i=0;i<5;i++){
   const a=i*2*pi/5+.3,ca=Math.cos(a),sa=Math.sin(a);
   put(g,rbox(.05,.032,.3,.012),frame,ca*.16,.085,sa*.16,0,-a+pi/2,0).rotation.z=0;
   put(g,cyl(.026,.026,.022,10,9),rubber,ca*.31,.028,sa*.31,0,0,pi/2).rotation.y=-a;
   put(g,rbox(.03,.04,.03,.006,9),frame,ca*.31,.058,sa*.31)
  }
  put(g,cyl(.05,.045,.06,12),frame,0,.1,0);
  put(g,cyl(.015,.015,.17,10),chrome,0,.21,0);put(g,cyl(.028,.028,.13,12),frame,0,.18,0);
  put(g,rbox(.22,.04,.22,.02),frame,0,.415,0);
  put(g,rbox(.5,.025,.47,.06),frame,0,.442,0);put(g,rbox(.5,.075,.48,.07),seat,0,.49,.01);
  put(g,rbox(.07,.32,.03,.012),frame,0,.6,-.255,-.15);
  const back=group(g,0,.9,-.245);back.rotation.x=-.1;
  put(back,rbox(.48,.58,.05,.09),frame,0,0,0);put(back,rbox(.43,.53,.03,.08),seat,0,0,.022);
  put(back,rbox(.34,.07,.03,.02),plasticDark,0,-.17,.04);
  if(o.headrest??rnd()<.35){put(g,rbox(.03,.16,.02,.008),frame,0,1.24,-.29);put(g,rbox(.3,.11,.05,.04),seat,0,1.3,-.29,-.15)}
  for(const s of [-1,1]){
   put(g,rbox(.035,.2,.06,.012),frame,s*.27,.58,-.03);put(g,rbox(.035,.02,.12,.008),frame,s*.25,.48,-.03);
   put(g,rbox(.08,.028,.25,.012),plasticDark,s*.27,.695,-.01)
  }
  K.anchor('seat',g,0,.49,0)
 }

 // ---- monitor, laptop, keyboard, mouse, phones (local: front faces +z, on a surface at y=0)
 function monitor(p,x,z,ry=0,screen=0,size=1){
  const g=group(p,x,0,z);g.rotation.y=ry;g.scale.setScalar(size);
  put(g,rbox(.24,.012,.18,.03),plasticBlack,0,.006,0);put(g,rbox(.055,.3,.03,.01),plasticBlack,0,.17,-.045);
  put(g,rbox(.3,.2,.045,.02),plasticBlack,0,.37,-.035);
  put(g,rbox(.62,.37,.022,.006),plasticBlack,0,.37,0);put(g,plane(.6,.335),SCREENS[screen%SCREENS.length],0,.377,.0115);
  put(g,rbox(.62,.024,.024,.004),plasticDark,0,.19,.001);
  K.anchor('screen',g,0,.377,.012);return g
 }
 function laptop(p,x,z,ry=0,screen=1){
  const g=group(p,x,0,z);g.rotation.y=ry;
  put(g,rbox(.32,.016,.22,.012),alu,0,.008,0);put(g,plane(.27,.1),KEYS,0,.0165,-.02,-pi/2);put(g,rbox(.1,.002,.06,.004),plasticGrey,0,.0168,.065);
  const lid=group(g,0,.016,-.11);lid.rotation.x=-1.87;
  put(lid,rbox(.32,.008,.21,.012),alu,0,.004,.105);put(lid,plane(.29,.18),SCREENS[screen%SCREENS.length],0,-.0005,.105,pi/2);
  return g
 }
 function keyboard(p,x,z,ry=0){const g=group(p,x,0,z);g.rotation.y=ry;put(g,rbox(.43,.018,.14,.008),plasticDark,0,.009,0);put(g,plane(.41,.12,7),KEYS,0,.0185,0,-pi/2);return g}
 function mouse(p,x,z,white=false){put(p,sph(10,7),white?plasticWhite:plasticBlack,x,.014,z,0,0,0,.032,.018,.055)}
 function deskPhone(p,x,z,ry=0){
  const g=group(p,x,0,z);g.rotation.y=ry;
  put(g,rbox(.2,.05,.18,.02,9),plasticDark,0,.03,0,-.25);put(g,plane(.09,.05,9),new Q.MeshBasicMaterial({map:PANEL.map}),.03,.062,.02,-pi/2-.25);
  put(g,rbox(.05,.03,.2,.02,9),plasticBlack,-.07,.07,0,-.25);return g
 }
 function smartphone(p,x,z,ry){const o=put(p,rbox(.075,.008,.155,.008,7),plasticBlack,x,.004,z,0,ry);put(p,plane(.066,.14,7),SCREENS[3],x,.0085,z,-pi/2,0,ry);return o}

 // ---- cups, stationery, personal things
 const MUG=[[0,0],[.038,0],[.04,.005],[.04,.095],[.036,.095],[.034,.01],[0,.01]];
 function mug(p,x,z,i=0){put(p,lathe('mug',MUG,16,9),MUGS[i%MUGS.length],x,0,z);put(p,tor(.024,.006,pi,9),MUGS[i%MUGS.length],x+.04,.05,z,0,0,-pi/2);put(p,cyl(.034,.034,.002,14,9),coffee,x,.08,z)}
 const PCUP=[[0,0],[.028,0],[.041,.11],[.044,.112],[.0,.112]];
 function paperCup(p,x,z){put(p,lathe('pcup',PCUP,14,9),plasticWhite,x,0,z);put(p,cyl(.044,.044,.012,14,9),plasticBlack,x,.118,z)}
 function notebook(p,x,z,ry,i=0){const g=group(p,x,0,z);g.rotation.y=ry;put(g,rbox(.15,.014,.21,.006,8),NOTE[i%NOTE.length],0,.007,0);put(g,rbox(.142,.012,.2,.002,8),paper,.002,.0075,0);
  put(g,cyl(.004,.004,.14,6,6),i%2?chrome:plasticBlack,.1,.005,0,pi/2);return g}
 function papers(p,x,z,ry){const g=group(p,x,0,z);g.rotation.y=ry;for(let i=0;i<4;i++)put(g,plane(.21,.297,8),DOC,(i%2)*.006,.002+i*.0015,i*.004,-pi/2,0,(i-1.5)*.03);return g}
 function sticky(p,x,y,z,ry,i){put(p,plane(.05,.05,6),STICKY[i%STICKY.length],x,y,z,0,ry,(i%3-1)*.08)}
 function headphones(p,x,z,ry){const g=group(p,x,0,z);g.rotation.y=ry;put(g,tor(.075,.009,pi,8),plasticBlack,0,.03,0,pi/2);for(const s of [-1,1])put(g,cyl(.04,.04,.03,14,8),plasticDark,s*.075,.02,0,0,0,pi/2);return g}
 function bottle(p,x,z){put(p,cyl(.032,.032,.2,14,9),mat('steel','#9fb7c8'),x,.1,z);put(p,cyl(.022,.03,.03,14,9),plasticBlack,x,.215,z)}
 function deskPlant(p,x,z){put(p,cyl(.05,.04,.09,14,10),mat('concrete'),x,.045,z);for(let i=0;i<7;i++)put(p,sph(8,10),mat('plastic',['#3d723f','#5f9446'][i%2],{rough:.5}),x+Math.cos(i*2.4)*.03,.11+i%3*.02,z+Math.sin(i*2.4)*.03,0,i,0,.035,.05,.018)}
 function penHolder(p,x,z){put(p,cyl(.032,.032,.1,14,8),mat('steel','#3a3d41'),x,.05,z);for(let i=0;i<4;i++)put(p,cyl(.004,.004,.14,6,6),[plasticBlack,mat('plastic','#2f5d8a'),mat('plastic','#b4453a'),chrome][i],x+Math.cos(i*1.6)*.012,.11,z+Math.sin(i*1.6)*.012,.12*Math.cos(i),0,.12*Math.sin(i))}
 function idCard(p,x,z,ry){const g=group(p,x,0,z);g.rotation.y=ry;put(g,rbox(.054,.002,.086,.004,7),plasticWhite,0,.001,0);put(g,plane(.052,.082,7),IDCARD,0,.0023,0,-pi/2,0,pi/2);
  put(g,tor(.11,.004,pi*1.6,7),mat('fabric','#7dba28'),0,.002,-.15,pi/2,0,0);return g}
 function charger(p,x,z,ry){const g=group(p,x,0,z);g.rotation.y=ry;put(g,rbox(.05,.025,.05,.006,7),plasticWhite,0,.0125,0);put(g,tor(.09,.0025,pi*1.3,6),plasticWhite,.0,.003,-.09,pi/2);return g}
 function frame(p,x,z,ry){const g=group(p,x,0,z);g.rotation.y=ry;put(g,rbox(.13,.17,.012,.004,8),M.walnut,0,.085,0,-.15);put(g,plane(.1,.13,8),mat('plastic','#cfd8c7'),0,.087,.007,-.15);return g}

 // ---- the workstation: sit-stand desk with its things, different on every desk
 function desk(g,rnd){
  const top=.772;
  put(g,rbox(1.62,.03,.78,.02),M.oak,0,.757,0);
  for(const s of [-1,1]){
   put(g,rbox(.07,.66,.07,.01),M.powder,s*.72,.39,-.05);put(g,rbox(.06,.05,.66,.01),M.powder,s*.72,.025,-.05);
   put(g,rbox(.06,.03,.62,.008),M.powder,s*.72,.727,-.02);put(g,rbox(.05,.02,.05,.01),rubber,s*.72,.005,.25);put(g,rbox(.05,.02,.05,.01),rubber,s*.72,.005,-.35)
  }
  put(g,rbox(1.38,.045,.05,.008),M.powder,0,.69,-.17);
  put(g,rbox(1.1,.012,.16,.004),plasticBlack,0,.64,-.25);for(const s of [-1,1])put(g,rbox(1.1,.05,.008,.002),plasticBlack,0,.665,-.25+s*.08);
  const t=group(g,0,top,0),R=()=>rnd(),setup=R();
  if(setup<.55)monitor(t,0,-.17,0,R()*5|0);
  else if(setup<.8){monitor(t,-.32,-.16,.18,R()*5|0,.95);monitor(t,.32,-.16,-.18,R()*5|0,.95)}
  else{laptop(t,.05,-.05,0,R()*5|0);monitor(t,-.05,-.22,0,R()*5|0,.9)}
  keyboard(t,0,.2,(R()-.5)*.08);mouse(t,.31,.21,R()<.2);
  const spots=[[-.6,.12],[.62,.02],[-.45,-.25],[.5,-.27],[-.62,-.08],[.6,.25]].sort(()=>R()-.5);
  const things=[];
  if(R()<.75)things.push(p=>mug(t,p[0],p[1],R()*6|0));
  if(R()<.5)things.push(p=>notebook(t,p[0],p[1],(R()-.5)*.6,R()*5|0));
  if(R()<.4)things.push(p=>papers(t,p[0],p[1],(R()-.5)*.5));
  if(R()<.3)things.push(p=>deskPhone(t,p[0],p[1],(R()-.5)*.4));
  if(R()<.45)things.push(p=>smartphone(t,p[0],p[1],(R()-.5)*1.2));
  if(R()<.2)things.push(p=>headphones(t,p[0],p[1],R()*3));
  if(R()<.25)things.push(p=>bottle(t,p[0],p[1]));
  if(R()<.2)things.push(p=>deskPlant(t,p[0],p[1]));
  if(R()<.3)things.push(p=>penHolder(t,p[0],p[1]));
  if(R()<.25)things.push(p=>idCard(t,p[0],p[1],R()*3));
  if(R()<.15)things.push(p=>frame(t,p[0],p[1],(R()-.5)*.8));
  if(R()<.3)things.push(p=>paperCup(t,p[0],p[1]));
  if(setup>=.8)things.push(p=>charger(t,p[0],p[1],R()*3));
  things.slice(0,spots.length).forEach((f,i)=>f(spots[i]));
  if(R()<.3)for(let i=0;i<1+(R()*3|0);i++)sticky(t,-.29+i*.055,.2,-.155,0,i+(R()*4|0));
  K.anchor('desk',g,0,top,.4)
 }
 // Fabric screen between facing desks, with clamps.
 function screen(p,x,z,w=1.62){put(p,rbox(w,.46,.03,.02),M.felt,x,1.0,z);for(const s of [-1,1])put(p,rbox(.05,.06,.07,.008),alu,x+s*(w/2-.15),.77,z)}

 // ---- shared equipment
 function printer(p,x,z,ry=0){
  const g=group(p,x,0,z);g.rotation.y=ry;
  put(g,rbox(.56,.44,.55,.02),plasticGrey,0,.22,0);for(let i=0;i<2;i++){put(g,rbox(.5,.004,.01,.002),plasticDark,0,.12+i*.15,.276);put(g,rbox(.14,.018,.02,.005),plasticDark,0,.19+i*.15,.282)}
  put(g,rbox(.56,.4,.52,.03),plasticWhite,0,.64,0);put(g,rbox(.4,.015,.3,.01),plasticDark,0,.66,.12);put(g,plane(.21,.297),DOC,0,.669,.12,-pi/2,0,pi/2);
  put(g,rbox(.54,.07,.48,.02),plasticWhite,0,.875,-.01);put(g,rbox(.3,.09,.4,.02),plasticGrey,-.08,.95,-.02);
  const panel=group(g,.12,.86,.26);panel.rotation.x=-.5;put(panel,rbox(.26,.02,.1,.01),plasticBlack,0,0,0);put(panel,plane(.12,.07),PANEL,-.04,.011,0,-pi/2);
  K.anchor('printer-output',g,0,.68,.2);return g
 }
 const BOTTLE=[[0,0],[.13,0],[.135,.04],[.135,.34],[.12,.37],[.04,.4],[.03,.44],[0,.44]];
 function waterDispenser(p,x,z,ry=0){
  const g=group(p,x,0,z);g.rotation.y=ry;
  put(g,rbox(.32,1.0,.34,.03),plasticWhite,0,.5,0);put(g,rbox(.26,.32,.02,.02),plasticDark,0,.78,.165);
  put(g,rbox(.22,.02,.1,.006),plasticGrey,0,.64,.18);for(const [s,c] of [[-.05,'#3c78c8'],[.05,'#c8463c']])put(g,rbox(.035,.06,.04,.008),mat('plastic',c),s,.88,.18);
  put(g,lathe('bottle',BOTTLE,20),water,0,1.0,0);K.anchor('water',g,0,.88,.2);return g
 }
 function fridge(p,x,z,ry=0){
  const g=group(p,x,0,z);g.rotation.y=ry;
  put(g,rbox(.6,1.85,.65,.03),M.steel,0,.925,0);put(g,rbox(.58,.004,.01,.001),plasticBlack,0,1.2,.326);
  put(g,rbox(.02,.5,.03,.008),chrome,.25,1.5,.34);put(g,rbox(.02,.4,.03,.008),chrome,.25,.85,.34);
  put(g,plane(.08,.04),PANEL,-.15,1.62,.327);K.anchor('fridge',g,.25,1.2,.35);return g
 }
 // Storage: lower doors with handles, open shelves above with binders and box files.
 function cabinet(p,x,z,ry,w,h,d,rnd,body=M.oak){
  const g=group(p,x,0,z);g.rotation.y=ry;
  put(g,rbox(w,h,d,.01),body,0,h/2,0);
  const low=Math.min(.75,h*.4),n=Math.max(2,Math.round(w/.45));
  for(let i=0;i<n;i++){put(g,rbox(w/n-.006,low-.02,.02,.004),M.white,-w/2+(i+.5)*w/n,low/2+.01,d/2+.005);put(g,rbox(.12,.012,.02,.004),M.steel,-w/2+(i+.5)*w/n,low-.08,d/2+.025)}
  for(let y=low+.02;y<h-.1;y+=.38){
   put(g,rbox(w-.04,.3,.012,.002),plasticDark,0,y+.15,-d/2+.012);
   let u=-w/2+.04;while(u<w/2-.1){const bw=.04+rnd()*.05;put(g,rbox(bw,.3,d*.75,.004),mat('plastic',['#2f5d8a','#1f2226','#7dba28','#b4453a','#d9d9d9','#c9a227'][rnd()*6|0],{rough:.6}),u+bw/2,y+.16,0);u+=bw+.004+(rnd()<.15?.08:0)}
  }
  return g
 }
 // Sofa module: frame, seat and back cushions with rounded edges, slim legs.
 function sofa(g,w,d,colour,base){
  const f=mat('fabric',colour),b=mat('fabric',base||colour);
  put(g,rbox(w,.2,d,.04),b,0,.17,0);
  put(g,rbox(w-.02,.16,d-.2,.06),f,0,.35,.08);put(g,rbox(w-.02,.5,.2,.07),f,0,.6,-d/2+.12,-.1);
  for(const s of [-1,1])for(const k of [-1,1])put(g,cyl(.02,.018,.07,8),plasticBlack,s*(w/2-.08),.035,k*(d/2-.08))
 }
 function conferenceTable(g,t,top){
  put(g,rbox(t,.045,1.19,.06),top,0,.758,0);put(g,rbox(t-.02,.008,1.17,.05),plasticBlack,0,.733,0);
  for(const j of [-1,1]){put(g,rbox(.16,.7,.84,.02),plasticBlack,j*t*.33,.36,0);put(g,rbox(.4,.02,.9,.01),M.steel,j*t*.33,.01,0)}
  put(g,rbox(.32,.01,.12,.01),M.alu,0,.785,0)
 }
 return {chair,desk,screen,monitor,laptop,keyboard,mouse,deskPhone,smartphone,mug,paperCup,notebook,papers,headphones,bottle,deskPlant,penHolder,idCard,charger,frame,
  printer,waterDispenser,fridge,cabinet,sofa,conferenceTable,SLIDE,rbox}
};
