// First-person tower. The layout is in metres, Y up, lobby to the south.
(()=>{
 const Q=window.THREE,dialog=$('walk3d'),canvas=$('walkCanvas'),ui=$('walkPanel');
 const pi=Math.PI, clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),V=(x,y,z)=>new Q.Vector3(x,y,z);
 let probes=null,pipe,engine,scene,cam,staticRoot,level=6,length,places=[],walls=[],doors=[],people=[],active=null,trip=null,plan=null,goal=null;
 let px=0,pz=2.65,yaw=0,pitch=-.045,last=0,bob=0,frameId=0,drag=null,stick=[0,0],keys={},roster='',page=0;
 const cache=new Map(),mats=new Map(),boxGeo=new Q.BoxGeometry(),ballGeo=new Q.SphereGeometry(1,16,12),tubeGeo=new Q.CylinderGeometry(1,1,1,16);
 const group=(parent,x=0,y=0,z=0)=>{const o=new Q.Group();o.position.set(x,y,z);parent.add(o);return o};
 // What each plain colour is made of (js/materials.js). Anything not listed is satin plastic in that colour.
 const SEM={'#f6f5ef':'paint','#e6e2db':'paint','#e0d8cd':'paint','#efebe2':'paint','#edeae4':['plastic',{rough:.5}],'#cdcac4':'paint','#eceadc':'paint',
  '#9dba35':'fabric','#494f34':'fabric','#91ae39':'fabric','#829831':'fabric','#54575a':'fabric',
  '#676662':'rubber','#696c6d':'steel','#d6d4c8':'concrete','#785037':'walnut','#4b3828':['plastic',{rough:1.2}],
  '#e5e9db':['plastic',{rough:.35,env:.7}],'#afc9cd':['plastic',{rough:.3}],'#173449':['plastic',{rough:.25,env:.8}]};
 function material(c){
  if(typeof c!=='string')return c;
  if(!mats.has(c)){
   const k=Materials.ready?[].concat(SEM[c]||'plastic'):null;
   mats.set(c,k?Materials.get(k[0],c,k[1]||{}):new Q.MeshStandardMaterial({color:c,roughness:.68,metalness:0,envMapIntensity:.55}))
  }
  return mats.get(c)
 }
 function mesh(parent,geo,c,x,y,z,w=1,h=1,d=1){
  const m=new Q.Mesh(geo,material(c));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
 }
 const block=(p,c,x,y,z,w,h,d)=>mesh(p,boxGeo,c,x,y,z,w,h,d);
 const ball=(p,c,x,y,z,w,h,d)=>mesh(p,ballGeo,c,x,y,z,w,h,d);
 const tube=(p,c,x,y,z,r,h)=>mesh(p,tubeGeo,c,x,y,z,r,h,r);
 function tex(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new Q.CanvasTexture(c);t.colorSpace=Q.SRGBColorSpace;t.wrapS=t.wrapT=Q.RepeatWrapping;t.anisotropy=4;return t
 }
 function surface(kind,col,rx,ry){
  const t=tex(512,512,(c,w,h)=>{
   c.fillStyle=col;c.fillRect(0,0,w,h);
   let seed=13;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
   if(kind==='wood'){
    for(let i=0;i<620;i++){c.fillStyle=i%2?'#51290d14':'#fff5d618';c.fillRect(rand()*w,0,rand()*3,h)}
    for(let i=0;i<4;i++){c.fillStyle='#3d291826';c.fillRect(i*128,0,1.6,h)}
   }else if(kind==='stone'){
    for(let i=0;i<900;i++){c.fillStyle=i%2?'#4e403007':'#ffffff10';c.fillRect(rand()*w,rand()*h,rand()*50,rand()*40)}
    c.strokeStyle='#6859494d';c.lineWidth=3;c.strokeRect(0,0,w,h)
   }else if(kind==='ceiling'){
    c.strokeStyle='#07090b';c.lineWidth=6;
    for(let i=0;i<16;i++){c.beginPath();c.moveTo(i*32,0);c.lineTo(i*32,512);c.stroke()}
   }else{
    c.strokeStyle='#645c4f19';c.lineWidth=3;c.strokeRect(0,0,w,h);
   }
   const im=c.getImageData(0,0,w,h),a=im.data;
   for(let j=0;j<a.length;j+=4){let k=(rand()-.5)*(kind==='carpet'?39:14);a[j]+=k;a[j+1]+=k;a[j+2]+=k}
   c.putImageData(im,0,0)
  });
  t.repeat.set(rx,ry);
  const rough={wood:.5,stone:.42,carpet:.96,ceiling:.82}[kind]??.8;
  const m=new Q.MeshStandardMaterial({map:t,roughness:1,metalness:0,envMapIntensity:kind==='stone'?.6:.45});
  // Roughness map: polished base with soft smudges and fine scratches, not dirt.
  m.roughnessMap=tex(256,256,(c,w,h)=>{
   const g=Math.round(rough*255);c.fillStyle=`rgb(${g},${g},${g})`;c.fillRect(0,0,w,h);
   let seed=29;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
   for(let i=0;i<70;i++){const x=rand()*w,y=rand()*h,r=8+rand()*30,k=Math.round(Math.min(255,g+18+rand()*26)),gr=c.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${k},${k},${k},.55)`);gr.addColorStop(1,`rgba(${k},${k},${k},0)`);c.fillStyle=gr;c.fillRect(x-r,y-r,2*r,2*r)}
   c.strokeStyle=`rgba(255,255,255,${kind==='stone'?.10:.05})`;c.lineWidth=.6;
   for(let i=0;i<40;i++){const x=rand()*w,y=rand()*h,a=rand()*pi;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*(6+rand()*24),y+Math.sin(a)*(6+rand()*24));c.stroke()}
  });
  m.roughnessMap.colorSpace=Q.NoColorSpace;m.roughnessMap.repeat.set(rx,ry);
  return m
 }
 // Soft pools of light from the ceiling tracks and bounced daylight by windows.
 // Patterns are laid out in metres (size), so a long wall and a small shelf share one grain.
 function architectural(m,glass=false,size=0){
  if(m.userData.architectural)return m;m.userData.architectural=true;
  const before=Object.hasOwn(m,'onBeforeCompile')?m.onBeforeCompile:null,beforeKey=Object.hasOwn(m,'customProgramCacheKey')?m.customProgramCacheKey:null;
  m.onBeforeCompile=(shader,r)=>{
   if(before)before(shader,r);
   shader.vertexShader='varying vec3 worldP;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    vec4 wp=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     wp=instanceMatrix*wp;
    #endif
    worldP=(modelMatrix*wp).xyz;`);
   if(size)shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    vec3 facing=abs(cross(dFdx(worldP),dFdy(worldP)));
    vec2 metres=facing.y>max(facing.x,facing.z)?worldP.xz:facing.x>facing.z?worldP.zy:worldP.xy;
    diffuseColor*=texture2D(map,metres/${size.toFixed(3)});`);
   shader.fragmentShader='varying vec3 worldP;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float X=abs(worldP.x),Y=worldP.y;
    float band=abs(mod(worldP.z,4.8)-2.4);
    float shadow=1.;
    float edge=clamp(shadow*2.,0.,1.);
    float lightPool=.5+.5*cos(band*1.31);
    float ambient=(.58+.40*edge)*(.86+.24*lightPool)+.30*smoothstep(4.,7.4,X);
    ambient*=.93;
    ambient=mix(ambient,.84+.16*cos(3.*X),1.-smoothstep(1.8,2.,X));
    float wallAO=.65+.35*smoothstep(0.,.44,Y);
    float influence=mix(ambient,wallAO*(.75+.18*lightPool+.23*smoothstep(4.,7.,X)),smoothstep(.015,.08,Y));
    outgoingLight*=influence;
    outgoingLight+=vec3(.14,.12,.10)*pow(lightPool,3.)*max(0.,1.-abs(Y-2.45)*1.55);
    ${glass?`vec3 sight=normalize(cameraPosition-worldP);
     float ref=abs(sin(worldP.z*.68+Y*2.1+sight.z*2.));
     outgoingLight+=vec3(.30,.36,.42)*pow(ref,25.)+.08;
     diffuseColor.a+=.23*pow(1.-abs(sight.x),2.);`:''}
    #include <opaque_fragment>`)
  };
  m.customProgramCacheKey=()=>(beforeKey?beforeKey():'')+(glass?'glazing':'interior')+size;
  return m
 }
 const lib=Materials.ready;
 const oak=lib?Materials.get('oak'):surface('wood','#cba57d',2,1),tile=lib?Materials.get('tiles'):surface('stone','#d1cabc',8,5);
 const slab=lib?Materials.get('concrete'):surface('stone','#c0bbaa',3,3),marble=lib?Materials.get('marble',null,{grey:.82}):tile;
 const carpet=lib?Materials.get('carpet','#c4b7a7'):surface('carpet','#c4b7a7',7,6),ceiling=surface('ceiling','#27292e',8,2);
 const black='#21252b',white='#f6f5ef',lime='#9dba35',metal=lib?Materials.get('steel'):new Q.MeshStandardMaterial({color:0xb9bec0,metalness:.85,roughness:.34,envMapIntensity:1});
 const alu=lib?Materials.get('aluminium'):metal,frame=lib?Materials.get('aluminium','#2e3135'):black,doorSteel=lib?Materials.get('steel',null,{moving:true}):metal;
 const screenLime=new Q.MeshBasicMaterial({color:0xa9d94f});
 const glow=new Q.MeshBasicMaterial({color:0xfffcef}),pane=lib?Materials.glass():new Q.MeshStandardMaterial({color:0x90b4bf,transparent:true,opacity:.16,depthWrite:false,roughness:.05,metalness:0,envMapIntensity:1.2});
 // Architecture kit (js/arch.js): one set of components for every floor.
 const libM=(n,c,o)=>lib?Materials.get(n,c,o):(c||'#8a8d90');
 let arch=null;
 const kitM={
  steel:metal,alu,black,oak,lime,concrete:slab,walnut:lib?Materials.get('walnut'):'#785037',
  duct:libM('aluminium','#34373b'),ductBand:libM('aluminium','#4a4d51'),rod:libM('steel','#55585b'),grille:'#202225',
  tray:libM('aluminium','#3b3e42'),cable:'#141517',cableGrey:'#3c4044',sprinkler:'#91392e',chrome:libM('steel','#ffffff'),
  profile:libM('aluminium','#25272a'),wire:'#111214',switchPlate:libM('plastic','#f2f1ed',{rough:.5}),socketHole:'#3a3c3f',
  solid:libM('plastic','#f3f1ec',{rough:.35}),screenBlue:'#173449',screenLine:'#83a8b4',fabric:libM('fabric','#2f3338'),
  splash:lib?Materials.get('marble',null,{grey:.6}):'#d8d4cc',sinkDark:'#2b2d30',rug:libM('carpet','#8e8879'),ceramic:libM('plastic','#eeeeea',{rough:.3})
 };
 const kit=()=>arch||(arch=Arch({Q,block,tube,group,label,wall,glow,M:kitM}));
 const windowGlass=lib?Materials.glass({window:true}):null;
 const frost=lib?Materials.glass({frosted:true}):new Q.MeshStandardMaterial({color:0xbac8c9,transparent:true,opacity:.68,depthWrite:false,roughness:.55,metalness:0});
 for(const [m,size] of [[oak,1.1],[tile,1.2],[slab,2.4],[carpet,1],[ceiling,3.2],[metal,0],[marble,0],[alu,0]])architectural(m,false,lib&&m!==ceiling?0:size);architectural(pane,true);architectural(frost,true);
 const shadowMat=new Q.MeshBasicMaterial({map:tex(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#24180cc0');g.addColorStop(.6,'#2c1c0e57');g.addColorStop(1,'#28180d00');c.fillStyle=g;c.fillRect(0,0,128,128)}),transparent:true,depthWrite:false});
 // The soft decals were drawn for blending in sRGB. In the linear HDR path the same alpha looks
 // weaker, so there it is raised with a curve (decalBoost 1 = as drawn).
 const decalBoost={value:1};
 shadowMat.onBeforeCompile=sh=>{sh.uniforms.decalBoost=decalBoost;
  sh.fragmentShader='uniform float decalBoost;\n'+sh.fragmentShader.replace('#include <alphamap_fragment>','#include <alphamap_fragment>\n diffuseColor.a=1.-pow(1.-clamp(diffuseColor.a,0.,1.),decalBoost);')};
 const plane=new Q.PlaneGeometry(1,1);
 function shade(p,x,z,w,h){const o=mesh(p,plane,shadowMat,x,.009,z,w,h,1);o.rotation.x=-pi/2;return o}
 function label(p,text,x,y,z,w,h,angle=0,bg='#182728',color='#ffffff'){
  text=inWords(text);
  const key=text+bg+color+w/h;
  if(!cache.has(key)){
   const t=tex(768,Math.max(64,Math.round(768*h/w)),(c,a,b)=>{
    c.fillStyle=bg;c.fillRect(0,0,a,b);c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
    c.font='bold '+Math.min(b*.53,680/(text.length*.56))+'px Segoe UI,Arial';c.fillText(text,a/2,b*.48,a*.92)
   });
   cache.set(key,new Q.MeshBasicMaterial({map:t}))
  }
  const m=mesh(p,plane,cache.get(key),x,y,z,w,h,1);m.rotation.y=angle;return m
 }
 // Project distant scenery by viewing angle so the skyline stays at the horizon.
 const sky=new Q.TextureLoader().load(walkSky);sky.colorSpace=Q.SRGBColorSpace;
 const viewMat=new Q.MeshBasicMaterial({map:sky,fog:false});
 viewMat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 windowP;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   windowP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`);
  shader.fragmentShader='varying vec3 windowP;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec3 look=normalize(windowP-cameraPosition);
   vec2 pano=vec2(.5+atan(look.z,abs(look.x))*.30*sign(look.x),clamp(.48+look.y*.87,.01,.99));
   diffuseColor.rgb=(texture2D(map,pano).rgb*1.26+vec3(.068,.077,.09))*diffuse;`)
 };
 function wall(x,z,w,d){walls.push([x-w/2,z-d/2,x+w/2,z+d/2])}
 function solid(c,x,y,z,w,h,d){block(staticRoot,c,x,y,z,w,h,d);wall(x,z,w,d)}
 function light(x,y,z,w,d){
  kit().linear(staticRoot,x,y,z,w,d)
 }
 function plant(x,z,size=1){
  const g=group(staticRoot,x,0,z);g.scale.setScalar(size);shade(g,0,0,1.1,1.1);
  tube(g,'#d6d4c8',0,.23,0,.216,.46);tube(g,'#4b3828',0,.465,0,.194,.01);
  for(let i=0;i<15;i++){
   const a=i*2.39,h=.37+.1*(i%5);
   const stem=group(g,0,.44,0);stem.rotation.y=a;stem.rotation.z=.1+.075*(i%7);
   tube(stem,'#49672d',0,h*.43,0,.01,h*.86);
   const leaf=ball(stem,['#3d723f','#72a148','#447851'][i%3],-.055,h,0,.07,.24,.033);leaf.rotation.z=.38
  }
  wall(x,z,.36*size,.36*size)
 }
 function chair(x,z,a,c=black){
  const g=group(staticRoot,x,0,z);g.rotation.y=a;shade(g,0,0,1.15,.96);
  // Ergonomic chair (js/props.js); seat colour, headrest and swivel differ from chair to chair.
  const r=seeded(x,z);g.rotation.y=a+(r()-.5)*.36;props().chair(g,c,r);
  wall(x,z,.45,.45)
 }
 const powder=lib?Materials.get('plastic','#f1f0eb',{rough:.6}):white;   // powder-coated steel of the desk frames
 function desk(x,z,dir){
  const g=group(staticRoot,x,0,z);g.rotation.y=dir;
  shade(g,0,0,3.2,2.2);
  // Sit-stand desk with its own set of things: one or two monitors or a laptop, cups, notes, phones.
  props().desk(g,seeded(x*1.7,z*2.3));kit().deskPower(g);
  wall(x,z,1.65,.78);chair(x,z+(dir?-.72:.72),dir+pi)
 }
 function couch(x,z,s){
  const g=group(staticRoot,x,0,z);g.rotation.y=-s*pi/2;shade(g,0,0,3.25,1.42);
  for(let i=-1;i<=1;i++)props().sofa(group(g,i*.89,0,0),.88,.78,'#91ae39','#494f34');
  wall(x,z,.85,2.69);shade(staticRoot,x,z,1.65,3.85)
 }

 function glass(parent,x,z,w){
  block(parent,pane,x,1.3,z,.024,2.6,w);
  for(const [bottom,top] of [[.06,.99],[1.055,1.29],[1.35,1.52]])block(parent,frost,x,(bottom+top)/2,z,.03,top-bottom,w);
  for(const a of [-1,1])block(parent,frame,x,1.31,z+a*w/2,.046,2.62,.035);
  block(parent,frame,x,.032,z,.046,.064,w)
 }
 // Plan coordinates from 1-floors.js. North is -Z. Door coordinates are in plan units.
 const scale=3.4,X=u=>(u-6.075)*scale,Z=v=>(v-2.8)*scale;
 let lifts=[],currentLift,grid,rooms3=[],furniture=[],peopleSeats=[];
 const inside3=(r,x,z)=>r.rects.some(([a,b,w,h])=>x>=a&&x<a+w&&z>=b&&z<b+h);
 const roomAt=(x,z)=>rooms3.find(r=>inside3(r,x,z));
 const nearLift=()=>lifts.find(l=>Math.abs(px-l.x)<1.6&&Math.abs(pz-l.z)<1.25);
 const inCab=()=>lifts.find(l=>(px-l.x)*l.s>.1&&(px-l.x)*l.s<2.75&&Math.abs(pz-l.z)<1.18);
 const angleTo=(x,z)=>Math.atan2(x-px,pz-z);
 const gridBox=(x,z,w,d,c,h=3)=>solid(c,X(x+w/2),h/2,Z(z+d/2),w*scale,h,d*scale);
 function entrances(f,i,cell){
  const [x,y,w,d]=cell;
  if(f===6)return [
   ['r',1.22],['b',4.03],['r',3.36],['r',4.54],['r',6.31],['t',3.02],['b',3.31],['b',8.33],['l',2.22],
   ['l',3.29],['l',4.45],['l',5.89],['l',8.13],['r',5.27],['t',8.25],['t',3.68],['t',8.28],['r',3.55],['l',3.74],['l',5.41]
  ][i];
  if(y===0||y===8.9)return [y===0?'b':'t',x+w*.51];
  if(y===7.3){
   if(x===0||x>9)return [x===0?'r':'l',8.07];
   return ['t',x<5?4.1:8.13]
  }
  if(y===.6&&d>1.3)return [x===0?'r':'l',2.27];
  return [x===0?'r':'l',y+d*.5]
 }
 // Same variation for the same desk every time the floor is built.
 const seeded=(x,z)=>{let s=(Math.abs(Math.round(x*97+z*131+level*7919))%2147483646)+1;return()=>(s=s*16807%2147483647)/2147483647};
 // Office objects (js/props.js) and the points where people and the player use them.
 let P=null,anchors=[],floorAnchors=[];
 const anchor=(name,obj,x,y,z)=>anchors.push({name,obj,v:new Q.Vector3(x,y,z),f:new Q.Vector3(x,y,z+1)});
 const props=()=>P||(P=(kitM.slide=0,Props({Q,mesh,group,anchor,mat:libM,M:{oak,white,powder,steel:metal,alu,chrome:kitM.chrome,walnut:kitM.walnut,felt:libM('fabric','#99b439',{scale:.3})}})),kitM.slide=P.SLIDE,P);
 // A free spot for a large object along the walls of a room, away from the door and from other solids.
 function freeSpot(r,w,d,list){
  const [a,b,W,D]=r.rects[0];
  for(const [x,z] of list||[[a+.5,b+.5],[a+W-.5,b+.5],[a+.5,b+D-.5],[a+W-.5,b+D-.5]]){
   if(Math.hypot(x-r.x,z-r.z)<2)continue;
   // thin wall strips may touch the object; furniture and fittings may not
   if(walls.some(([p,q,s,t])=>Math.min(s-p,t-q)>.14&&x+w/2+.25>p&&x-w/2-.25<s&&z+d/2+.25>q&&z-d/2-.25<t))continue;
   if(walls.some(([p,q,s,t])=>x+w/2>p&&x-w/2<s&&z+d/2>q&&z-d/2<t&&Math.min(s-p,t-q)<=.14&&Math.max(s-p,t-q)<.9))continue;
   return [x,z]
  }
  return null
 }
 let columns=[];
 // Structural columns at the facade, placed after the furniture so that none stands in a desk or sofa.
 function placeColumns(){
  const hits=(x,z,w,d)=>walls.some(([a,b,c,e])=>Math.min(c-a,e-b)>.14&&x+w/2>a&&x-w/2<c&&z+d/2>b&&z-d/2<e);
  for(const [x,z,w,d] of columns)if(!hits(x,z,w,d))kit().column(staticRoot,x,z,w,d);
  columns=[]
 }
 function buildRooms(f){
  rooms3=PLAN[f].map(([cell,name,type,abbr,look],i)=>{
   const built=S.built[f]?.[i];
   const [a,b,w,h]=cell,[side,t]=entrances(f,i,cell);
   const vertical='lr'.includes(side),dx=side==='l'?1:side==='r'?-1:0,dz=side==='t'?1:side==='b'?-1:0;
   const x=X(vertical?a+(side==='r'?w:0):t),z=Z(!vertical?b+(side==='b'?h:0):t);
   const rects3=rects(cell).map(([u,v,l,d])=>[X(u),Z(v),l*scale,d*scale]);
   const s=a<5?-1:1;
   return {i,f,s,cell,side,vertical,dx,dz,x,z,rects:rects3,look,type:type||built?.t,
    name:nameOf(f,i)||(built?TYPES[built.t].n:tl('Free room')),occupied:!!(name||built)}
  });
  places=rooms3.filter(r=>r.occupied);
  const lines=new Map();
  function edge(vertical,k,a,b){
   const key=Number(vertical)+':'+k.toFixed(3);
   if(!lines.has(key))lines.set(key,{vertical,k,ends:new Set()});
   const E=lines.get(key).ends;E.add(+a.toFixed(3));E.add(+b.toFixed(3))
  }
  for(const r of rooms3){
   for(const [x,z,w,d] of r.rects){
    edge(true,x,z,z+d);edge(true,x+w,z,z+d);edge(false,z,x,x+w);edge(false,z+d,x,x+w);
    block(staticRoot,r.type==='cafe'?tile:carpet,x+w/2,-.048,z+d/2,w,.096,d);
   }
  }
  const bound=SHELL.out.map(([x,y])=>[X(x),Z(y)]);
  for(let j=0;j<bound.length;j++){
   const [x,z]=bound[j],[u,v]=bound[(j+1)%bound.length];
   edge(x===u,x===u?x:z,x===u?z:x,x===u?v:u)
  }
  for(const {vertical:vert,k,ends} of lines.values()){
   const E=[...ends].sort((a,b)=>a-b);
   const point=(t,n=0)=>vert?[k+n,t]:[t,k+n];
   const stripe=(a,b,c,height=3,y=height/2,depth=.096,offset=0,lock=false)=>{
    if(b-a<.009)return;
    const [x,z]=point((a+b)/2,offset);
    block(staticRoot,c,x,y,z,vert?depth:b-a,height,vert?b-a:depth);
    if(lock)wall(x,z,vert?depth:b-a,vert?b-a:depth)
   };
   const doorList=rooms3.filter(r=>r.vertical===vert&&Math.abs((vert?r.x:r.z)-k)<.01);
   for(let j=0;j<E.length-1;j++){
    let a=E[j],b=E[j+1];const mid=(a+b)*.5;
    const around=[-.01,.01].map(t=>point(mid,t)),[left,right]=around.map(p=>roomAt(...p));
    const side=around.map(([x,z])=>inside(SHELL.out,x/scale+6.075,z/scale+2.8));
    if(side[0]!==side[1]){
     if((vert&&Math.abs(k)>18||!vert&&(k<Z(.65)||k>Z(9.85)))&&b-a>1.5){
      const [x,z]=point(mid);
      const rot=vert?(side[0]?-pi/2:pi/2):(side[0]?pi:0);
      mesh(staticRoot,plane,viewMat,x,1.58,z,b-a,2.84,1).rotation.y=rot;
      if(lib){const [gx,gz]=point(mid,(side[0]?-1:1)*.04);mesh(staticRoot,plane,windowGlass,gx,1.58,gz,b-a,2.84,1).rotation.y=rot}
      stripe(a,b,white,.46,.23,.22);stripe(a,b,'#e0d8cd',.54,2.73,.2);
      stripe(a,b,'#efebe2',.045,.48,.36);
      const n=Math.ceil((b-a)/1.64);
      const inward=side[0]?-1:1;
      for(let l=0;l<=n;l++){
       const u=a+(b-a)*l/n;stripe(u-.038,u+.038,alu,3,1.5,.145);
       if(l%3===0&&l>0&&l<n){const [cx,cz]=point(u,inward*.19);columns.push([cx,cz,vert?.3:.44,vert?.44:.3])}
      }
      stripe(a,b,alu,.045,2.24,.12)
      wall(x,z,vert?.12:b-a,vert?b-a:.12)
     }else stripe(a,b,white,3,1.5,.12,0,true);
     continue
    }
    if(left===right)continue;
    const r=left||right;
    const pair=[left?.i,right?.i].sort((l,h)=>l-h).join('-');
    if(f===10&&pair==='3-4')continue;
    if(f===6&&['9-10','10-11'].includes(pair))a=Math.max(a,X(10.2));
    if(f===6&&vert&&[9,10,11].includes(r.i)&&!left)continue;
    if(f===6&&left?.i===6&&!right)continue;
    const glassFront=(!left||!right)&&r.occupied&&r.type!=='cafe'&&!(f===6&&[6,8].includes(r.i));
    const partition=(start,end)=>{
     if(end-start<.01)return;
     if(glassFront&&end-start>.31){
      const n=Math.ceil((end-start)/1.52),unit=(end-start)/n;
      for(let l=0;l<n;l++){
       const [x,z]=point(start+unit*(l+.5)),g=group(staticRoot,x,0,z);
       if(!vert)g.rotation.y=pi/2;
       glass(g,0,0,unit);
       wall(x,z,vert?.065:unit,vert?unit:.065)
      }
      stripe(start,end,oak,.405,2.8,.13)
     }else{
      const accent=f===6&&[18,19].some(i=>i===left?.i||i===right?.i);
      stripe(start,end,accent?lime:r.type==='meet'?oak:'#e6e2db',3,1.5,.10,0,true);
      stripe(start,end,'#676662',.09,.045,.116);
      for(let u=start+1.1;u<end-.6;u+=2.6)for(const n of [-1,1]){const [sx,sz]=point(u,n*.052);kit().socket(staticRoot,sx,.32,sz,vert?n:0,vert?0:n)}
     }
    };
    let last=a;
    for(const dr of doorList){
     const p=vert?dr.z:dr.x;
     if(p+.69<=a||p-.69>=b)continue;
     partition(last,p-.69);last=p+.69;
     stripe(p-.69,p+.69,oak,.405,2.8,.14);
     if(dr.added)continue;
     dr.added=true;
     for(const t of [-.70,.70])stripe(p+t-.04,p+t+.04,black,2.61,1.305,.13);
     const moving=group(scene,dr.x,0,dr.z);if(!vert)moving.rotation.y=pi/2;
     if(dr.occupied)glass(moving,0,0,1.36);else block(moving,oak,0,1.3,0,.058,2.6,1.36);
     kit().pull(moving,.5);
     doors.push({moving,room:dr,open:0})
    }
    partition(last,b)
   }
  }
  for(const r of rooms3){
   if(!r.occupied)continue;
   const {x,z,dx,dz}=r,open=!r.added;
   const rot=Math.atan2(-dx,-dz);
   const wide=open?1.43:clamp(r.name.length*.078,1.3,2.35);
   // The name hangs over the door, where nobody has to look for it; the number sits on the door post.
   const hh=open?2.4:2.5,off=open?.105:.115,sx=x-dx*off,sz=z-dz*off;
   block(staticRoot,black,sx,hh,sz,r.vertical?.05:wide+.09,open?.25:.31,r.vertical?wide+.09:.05);
   label(staticRoot,r.name,sx-dx*.035,hh,sz-dz*.035,wide,open?.235:.27,rot,'#1e2927','#f8faf6');
   kit().signEdge(staticRoot,sx,hh,sz,wide+.09,open?.25:.31,r.vertical,dx,dz);
   if(!open){
    const t=dz||-dx; // the right-hand post for someone facing the door
    label(staticRoot,f+' / '+String(r.i+1).padStart(2,'0'),sx+(r.vertical?0:t*-1.02),1.55,sz+(r.vertical?-t*1.02:0),.46,.17,rot,'#263631','#d0f482')
   }
  }
 }
 function core3(){
  const p=staticRoot;
  for(let s of [-1,1]){
   const x=s*1.92;
   for(let j=0;j<3;j++){
    const z=1.31+j*2.6,l={x,z,s};lifts.push(l);
    for(let a of [-1,1]){
     solid(slab,x,1.49,z+a*1.09,.14,2.98,.44);
     block(p,metal,x-s*.07,1.19,z+a*.84,.16,2.38,.085);
     solid(metal,x+s*1.44,1.47,z+a*1.26,2.82,2.94,.074);
     block(p,'#696c6d',x+s*1.47,.96,z+a*1.19,2.4,.062,.065);
     const moving=group(scene,x,0,z+a*.405);
     block(moving,doorSteel,0,1.18,0,.065,2.36,.81);
     block(moving,black,0,1.18,-a*.4,.071,2.36,.01);
     doors.push({l,moving,a,open:0})
    }
    solid(metal,x+s*2.8,1.48,z,.135,2.96,2.52);
    block(p,glow,x+s*1.4,2.54,z,2.64,.02,2.42);
    block(p,slab,x,2.68,z,.16,.64,1.84);
    label(p,'▲   '+level+'   ▼',x-s*.10,2.53,z,.64,.24,-s*pi/2,'#15171b','#c3ef86');
    label(p,'FLOOR '+level,x+s*2.72,1.66,z,1.1,.29,-s*pi/2);
    kit().callPanel(p,x-s*.083,z+1.07,-s);
    block(p,marble,x+s*1.4,.005,z,2.7,.01,2.56)
   }
   solid(slab,s*3.34,1.5,0,2.87,3,.09);
   solid(slab,s*4.82,1.49,3.93,.13,2.98,7.86)
  }
  gridBox(4.65,0,2.85,1.8,slab);
  gridBox(4.65,5.1,2.85,1.48,slab);
  gridBox(4.65,7.3,2.85,3.2,slab);
  function serviceDoor(x,z,a,name){
   const g=group(p,x,0,z);g.rotation.y=a;
   block(g,black,0,1.15,0,1.19,2.3,.07);block(g,oak,0,1.13,.044,1.08,2.23,.052);
   label(g,name,0,1.62,.08,.84,.24);block(g,black,.36,1,.13,.23,.033,.08);
   for(let i=0;i<7;i++)block(g,'#46494c',0,.16+.021*i,.076,.62,.011,.015)
  }
  serviceDoor(.05,Z(1.8)+.012,0,'STAIRS');
  serviceDoor(0,Z(7.3)-.009,pi,'STAIRS');
  for(const s of [-1,1])serviceDoor(s*.81,Z(6.58)+.01,0,s===1?'WC  02':'WC  01');
  label(p,'IT-PARK',0,1.84,Z(5.1)-.02,2.54,.64,pi,'#f1f3ea','#527825');
  label(p,'U Z B E K I S T A N',0,1.36,Z(5.1)-.024,2.1,.27,pi,'#73a52b','#ffffff');
  kit().reception(p,0,Z(5.1)-.82,pi,1.6);
  label(p,'FLOOR   '+level,-2.1,2.16,Z(1.8)+.01,1.32,.44);
  label(p,'←  WEST     EAST  →',2.36,2.16,Z(1.8)+.01,2.38,.32);
  for(let i=0;i<9;i++)for(let s of [-1,1])tube(p,glow,.94*s,2.94,-.26+i*.95,.082,.026);
  for(let i=0;i<4;i++)block(p,marble,0,.004,1.1+i*1.95,4.1,.008,1.95);
  for(let i=0;i<5;i++)block(p,ceiling,0,3.03,-6+i*8,42,.075,8.15);
  for(let i=0;i<5;i++)for(let j=0;j<5;j++)block(p,carpet,X(1.2+2.4*i),-.075,Z(1.05+2.1*j),8.17,.134,7.15);
  for(const s of [-1,1]){
   const x=X(s<0?(level===6?2.96:4.06):(level===6?9.14:8.1));
   for(let j=0;j<5;j++){
    const z=1.4+j*2.63;light(x,2.66,z,.074,2.55);
    for(let k of [-1,1])block(p,black,x+k*.61,2.87,z,.12,.14,2.65);
    tube(p,'#91392e',x+.39,2.78,z,.038,2.65).rotation.x=pi/2
   }
   kit().duct(p,x-.38,.1,x-.38,13.2,2.68,.13,2.6);kit().tray(p,x+.12,.1,x+.12,13.2,2.9,.28);kit().sprinklers(p,x+.39,.1,13.2,2.78);
   light(s*3.61,2.68,Z(6.97),6.96,.078);
   light(s*5.8,2.65,Z(2.31),4.4,.076);
   mesh(p,ringShape,black,s*2.66,2.54,-1.6).rotation.x=pi/2;
   mesh(p,ringShape,glow,s*2.66,2.51,-1.6).rotation.x=pi/2;
   for(const a of [-.5,.5])tube(p,black,s*2.66+a,2.78,-1.6,.009,.46)
  }
 }
 function fit(r){
  const p=staticRoot,[a,b,w,d]=r.rects[0],cx=a+w/2,cz=b+d/2;
  const {type,s}=r,west=s<0,far=west?a+.55:a+w-.55;
  for(let j=0;j<Math.ceil(w/4.1);j++){
   const x=a+w*(j+.5)/Math.ceil(w/4.1);
   light(x,2.61,cz,.065,d-.66);
   for(let l of [-.8,.8])block(p,black,x+l,2.86,cz,.09,.15,d)
  }
  if(w>2.8&&d>2.8){const dz=cz+(d>4?.95:.6);kit().duct(p,a+.45,dz,a+w-.45,dz,2.64,.12,2.6)}
  if(!r.occupied)return;
  if(level===6&&r.i===9){
   // Leave the entry free for founders on their way to Analytics.
   r.workstations=developers.map((_,index)=>{
    const x=a+3.04+index*1.98;
    desk(x,b+1.16,pi);
    return [x,b+1.97]
   });
   solid(white,a+1.05,.39,b+.55,1.24,.78,.76);
   for(let j=0;j<5;j++)block(p,j%2?white:'#627793',a+1.05,.81+.05*j,b+.55,.37,.048,.26);
   label(p,'ANALYTICS   /   IT-PARK TYCOON',cx,2.07,b+.09,3.55,.36,0,'#163734','#e5f7cb');
   return
  }
  if(type==='lounge'){
   const x=a+2.04;
   for(let i=0;i<4;i++)props().sofa(group(p,x-1.32+i*.85,0,b+.55),.84,.79,'#8bab3c','#626e32');
   wall(x-.04,b+.55,3.46,.86);shade(p,x,b+.52,4.35,1.8);
   const corner=group(p,a+.49,0,b+2.21);corner.rotation.y=pi/2;
   for(let j=0;j<3;j++)props().sofa(group(corner,j*.76-.75,0,0),.75,.77,'#84a22d','#434f29');
   shade(p,a+.49,b+2.21,1.4,3.01);wall(a+.49,b+2.21,.77,2.28)
   for(const [i,t] of ['Together,','we create','the future'].entries())
    label(p,t,x+.34,1.99-i*.3,b+.076,1.64,.28,0,'#dfdcd2','#454944');
   for(let j=0;j<5;j++)label(p,'IT-PARK',a+.093,1.54+.24*(j%2),b+.41+j*.57,.43,.31,pi/2,'#63704d','#edf1da');
   if(d>3.6&&w>3.4)kit().loungeTable(p,x,b+1.62);
   return
  }
  if(type==='meet'||type==='hall'){
   const conf=r.look==='conf',longX=w>d,t=longX?Math.min(5.36,w-3.3):Math.min(5.36,d-3.35);
   const z=cz+(d<4?.26:0),x=cx+(r.vertical?s*.50:0);
   const g=group(p,x,0,z);if(!longX)g.rotation.y=pi/2;
   const oakTop=conf?'#785037':oak;
   props().conferenceTable(g,t,material(oakTop));shade(g,0,0,t+1.6,2.9);const tt=group(g,0,.781,0),rm=seeded(x,z);
   wall(x,z,longX?t:1.19,longX?1.19:t);
   for(const j of [-1,1]){
    for(let k=0;k<Math.floor(t/.84);k++){
     const u=(k-(Math.floor(t/.84)-1)/2)*.87;
     chair(x+(longX?u:j*.89),z+(longX?j*.89:u),longX?(j===1?pi:0):-j*pi/2,conf?'#b37c53':'#535a60');
     if(rm()<.3)props().laptop(tt,u,j*.33,j>0?pi:0,rm()*5|0);else props().notebook(tt,u,j*.38,(rm()-.5)*.4+(j>0?pi:0),k);
     if(rm()<.7)props().mug(tt,u+.2,j*.27,rm()*6|0)
    }
   }

   light(x,2.22,z,longX?t:.07,longX?.07:t);
   {const k=longX?(r.side==='r'?-1:1):(r.side==='b'?-1:1),o=t/2+.85;
    if(longX)kit().display(p,x+k*o,z,k>0?-pi/2:pi/2);else kit().display(p,x,z+k*o,k>0?pi:0)}
   if(conf){
    // Clothes rail in the recess beside the meeting room.
    const cx1=a-.61,cz1=b+d-.59;
    solid('#5b5c57',cx1,.057,cz1,.94,.075,.36);
    for(const s1 of [-1,1])block(p,black,cx1+s1*.45,1,cz1,.025,1.91,.025);
    block(p,black,cx1,1.94,cz1,.97,.026,.036);
    for(let j=0;j<4;j++){
     const rack=group(p,cx1-.29+j*.17,1.78,cz1);rack.rotation.y=1.13;
     for(const f of [-1,1])block(rack,oak,f*.109,-.043,0,.24,.021,.027).rotation.z=-f*.38;
     block(rack,oak,0,-.09,0,.44,.018,.025);
     tube(rack,metal,0,.076,0,.006,.175)
    }
    block(p,oak,cx,1.48,b+.081,w,.0+2.96,.072);
    label(p,'IT-PARK    /    MEETING ROOM',a+.13,1.49,b+1.22,2.12,1.15,pi/2,'#192526','#cded98');
    solid(oak,a+.28,.33,b+1.34,.44,.66,2.43);
    for(let i=0;i<4;i++)chair(a+1.95+i*.89,b+d-.55,pi,'#b47d52')
   }
   return
  }
  if(type==='cafe'){
   solid('#edeae4',a+.46,.47,cz,.8,.94,d-.4);
   block(p,oak,a+.46,.96,cz,.88,.061,d-.35);
   kit().kitchen(p,a+.06,a+.86,cz-(d-.4)/2,cz+(d-.4)/2,(d-.4)/2>1.6?cz+1.1:null);
   for(let i=0;i<5;i++)block(p,white,a+.34,2.07,b+1+i*1.25,.52,.8,1.23);
   props().waterDispenser(p,a+w-.56,b+.55,0);wall(a+w-.56,b+.55,.54,.56);
   chair(cx-.15,cz+1.23,pi,'#267d8a');
   // Espresso machine: brushed steel body, two group heads, drip tray, steam wand, cups on the warmer; a grinder beside it.
   const mx=a+.56;
   block(p,metal,mx,1.215,cz,.4,.43,.52);block(p,black,mx,1.44,cz,.41,.018,.53);
   block(p,black,mx+.205,1.33,cz,.012,.16,.47);block(p,screenLime,mx+.213,1.37,cz,.006,.035,.11);
   for(const k of [-.11,.11]){tube(p,metal,mx+.235,1.205,cz+k,.043,.06);block(p,black,mx+.3,1.17,cz+k,.15,.024,.032);tube(p,white,mx+.255,1.05,cz+k,.033,.068)}
   block(p,metal,mx+.245,1.005,cz,.15,.022,.47);block(p,black,mx+.245,1.018,cz,.13,.006,.43);
   tube(p,metal,mx+.235,1.15,cz+.22,.007,.17);
   for(const k of [-.15,0,.15])props().mug(group(p,mx-.02,1.449,cz+k),0,0,k*7+1|0);
   {const f=freeSpot(r,.65,.7,[[a+w-.45,b+d-.5],[a+w-.45,cz+.6],[cx+.6,b+d-.45]]);if(f){props().fridge(p,f[0],f[1],Math.atan2(cx-f[0],cz-f[1]));wall(f[0],f[1],.62,.66)}}
   block(p,black,mx-.02,1.13,cz-.4,.2,.27,.16);tube(p,metal,mx-.02,1.28,cz-.4,.055,.04);tube(p,'#6b4a2e',mx-.02,1.37,cz-.4,.062,.15);
   return
  }
  if(type==='office'){
   const x=cx+(r.vertical?s*.98:0),z=cz+(r.side==='b'?-.6:.42);
   desk(x,z,pi);chair(x-.52,z+1.02,pi,'#956c4a');chair(x+.52,z+1.02,pi,'#956c4a');
   props().cabinet(p,far,cz,west?pi/2:-pi/2,2.5,2.04,.48,seeded(far,cz));wall(far,cz,.48,2.5);
   plant(far,b+d-.55,1.28);return
  }
  // Bench desks face one another, leaving a clear aisle along the glazed frontage.
  const width=w-(r.vertical?2.45:1.44),n=Math.max(1,Math.floor(width/1.83));
  const rowCount=d>6.85?2:1;
  for(let j=0;j<rowCount;j++){
   const z=b+(j+.5)*d/rowCount;
   for(let k=0;k<n;k++){
    const x=west?a+1.42+k*1.84:a+w-1.42-k*1.84;
    if(!r.vertical&&Math.abs(x-r.x)<1.04)continue;
    for(let side of [-1,1])desk(x,z+side*.405,side===1?0:pi);
    if(k%2===0)props().screen(p,x,z)
   }
  }
  if(r.rects[1]){
   const [x,z,l]=r.rects[1];
   for(let k=0;k<Math.floor(l/1.97);k++)desk(x+1.13+k*1.93,z+1.83,pi)
  }
  if(r.look){
   const x=cx-s*(w/2-1.19),z=b+.58;
   props().cabinet(p,x,z,0,1.18,.78,.8,seeded(x,z),white);wall(x,z,1.18,.8);
   if(r.look==='books')for(let j=0;j<6;j++)block(p,j%2?white:'#657992',x+.25*(j%2),.811+.052*j,z,.304,.047,.25);
   else{
    const fir=new Q.ConeGeometry(.35,.75,16);
    for(let j=0;j<3;j++)mesh(p,fir,'#255641',x,1.17+.18*j,z,1-j*.15,1,1-j*.15);
    for(let j=0;j<20;j++)ball(p,['#bdac65','#e9ece7','#374f9a'][j%3],x+(.31-j*.009)*Math.sin(j*4),.918+j*.037,z+(.31-j*.009)*Math.cos(j*4),.048,.048,.048);
    if(r.look==='xmas'){
     props().printer(p,x,z+1.42,west?pi/2:-pi/2);wall(x,z+1.42,.6,.6)
    }
   }
  }
  if(d>4.8)plant(far,b+.62);
  if((!type||type==='biz'||type==='dept')&&w>5&&d>4){const f=freeSpot(r,.6,.6);if(f){props().printer(p,f[0],f[1],Math.atan2(cx-f[0],cz-f[1]));wall(f[0],f[1],.6,.6)}}
 }


 // Batch repeated details so furniture and fittings do not each require a draw call.
 // Small things (geometry.userData.lod, in metres) are drawn only near the camera; see updateLOD().
 let lodSets=[],sortSets=[],lodClock=0;
 function batch(root){
  const sets=new Map();root.updateMatrixWorld(true);
  floorAnchors=anchors.map(a=>{const at=a.v.clone().applyMatrix4(a.obj.matrixWorld),f=a.f.clone().applyMatrix4(a.obj.matrixWorld).sub(at);return {name:a.name,at,dir:[f.x,f.z]}});anchors=[];
  root.traverse(m=>{
   if(!m.isMesh)return;
   const k=m.geometry.uuid+m.material.uuid;
   if(!sets.has(k))sets.set(k,[]);
   sets.get(k).push(m)
  });
  root.clear();
  for(const list of sets.values()){
   const a=list[0],o=new Q.InstancedMesh(a.geometry,a.material,list.length);
   list.forEach((v,i)=>o.setMatrixAt(i,v.matrixWorld));
   const lod=a.geometry.userData.lod;
   if(lod){o.frustumCulled=false;lodSets.push({o,all:o.instanceMatrix.array.slice(),lod2:lod*lod,n:list.length})}
   else if(a.material.transparent&&list.length>1)sortSets.push({o,all:o.instanceMatrix.array.slice(),n:list.length})
   root.add(o)
  }
 }
 // Daylight by the hour of the career clock: morning, midday or afternoon. Cine3D.light(name) overrides it.
 const DAYLIGHT={
  morning:{sun:0xffd6ab,sunI:1.5,sunP:[11,6,-9],hemi:[0xfff0dc,0xc9bcae,1.2],fill:0xcfe2ff,fillI:.55,exp:.8},
  midday:{sun:0xfff3e2,sunI:1.35,sunP:[6,10,-4],hemi:[0xfff9ee,0xcabfb6,1.38],fill:0xd5e9ff,fillI:.6,exp:.84},
  afternoon:{sun:0xffc48c,sunI:1.45,sunP:[-10,6,7],hemi:[0xffecd6,0xc8b6a4,1.22],fill:0xc9dcff,fillI:.5,exp:.8},
  evening:{sun:0x8ea2d8,sunI:.12,sunP:[6,10,-4],hemi:[0xffe2c2,0x5e534b,.62],fill:0xffdcb8,fillI:.3,exp:1.05,night:true}
 };
 let daylight=null;
 function hourLight(){
  if(daylight)return DAYLIGHT[daylight];
  const h=(S.career?.clock?.min??720)/60;
  return DAYLIGHT[h<11?'morning':h<15?'midday':h<18.5?'afternoon':'evening']
 }
 const environment=()=>Render.environment(engine);
 function updateLOD(){
  const m=new Float32Array(16);
  for(const s of lodSets){
   let n=0;const A=s.all,B=s.o.instanceMatrix.array;
   for(let i=0;i<s.n;i++){
    const k=i*16,dx=A[k+12]-px,dz=A[k+14]-pz;
    if(dx*dx+dz*dz<s.lod2){if(n!==i)B.set(A.subarray(k,k+16),n*16);n++}
   }
   s.o.count=n;s.o.instanceMatrix.needsUpdate=true
  }
  for(const o of people)Characters.lod(o,Math.hypot(o.root.position.x-px,o.root.position.z-pz));
  for(const s of sortSets){
   const A=s.all,B=s.o.instanceMatrix.array,d=[];
   for(let i=0;i<s.n;i++){const k=i*16;d.push([(A[k+12]-px)**2+(A[k+14]-pz)**2,i])}
   d.sort((p,q)=>q[0]-p[0]);d.forEach(([,i],n)=>B.set(A.subarray(i*16,i*16+16),n*16));s.o.instanceMatrix.needsUpdate=true
  }
 }
 // Reflection probes: one per room, boxed to the room, and a grid over corridors and lobby.
 function setupProbes(){
  if(!probes)return;probes.reset();
  if(!Render.get().probes)return;
  for(const r of rooms3){const [a,b,w,d]=r.rects[0];probes.add(a+w/2,1.45,b+d/2,[a,0,b],[a+w,3.02,b+d])}
  for(let x=X(0)+2;x<X(12.15)-2;x+=5)for(let z=Z(0)+2;z<Z(10.5)-2;z+=5){
   if(roomAt(x,z)||!inside(SHELL.out,x/scale+6.075,z/scale+2.8)||!clear(x,z,.3))continue;
   probes.add(x,1.5,z,[x-2.6,0,z-2.6],[x+2.6,3.02,z+2.6])
  }
 }
 function makeFloor(f){
  if(scene)scene.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
  level=f;scene=new Q.Scene();scene.background=new Q.Color('#b8cede');
  scene.fog=new Q.FogExp2(0xc8d3db,.026);
  walls=[];doors=[];people=[];places=[];active=null;roster='';lodSets=[];sortSets=[];anchors=[];
  staticRoot=group(scene);
  lifts=[];buildRooms(f);core3();
  for(const r of rooms3)fit(r);placeColumns();
  buildGrid();const bounds=new Q.Box3().setFromObject(staticRoot);batch(staticRoot);
  const L=hourLight();
  scene.environment=environment();
  // With shadows the room is lit like an office: a soft light from the ceiling casts the shadows,
  // daylight and sky fill the rest. Without shadows the older balance is kept.
  const G=Render.get(),shady=G.shadows>0;
  if(pipe)pipe.exposure=L.exp*(shady?.88:.88);
  scene.add(new Q.HemisphereLight(L.hemi[0],L.hemi[1],L.hemi[2]*(shady?.9:1)));
  const sun=new Q.DirectionalLight(L.sun,L.sunI*(shady?.62:1));sun.position.set(...L.sunP);scene.add(sun);
  const fill=new Q.DirectionalLight(L.fill,L.fillI);fill.position.set(-5,4,1);scene.add(fill);
  Render.shadows(staticRoot,shady);for(const s of lodSets)s.o.castShadow=false;updateLOD();shadowMat.opacity=shady&&G.live?.6:1;decalBoost.value=G.post?1.7:1;
  // In the evening only the office lights are on (about 3500 K) and the city outside is dim.
  viewMat.color.set(L.night?0x2a3550:0xffffff);
  if(shady||L.night){
   const key=new Q.DirectionalLight(L.night?0xffdcb4:0xffead4,L.night?1.35:.9);scene.add(key,key.target);
   key.castShadow=shady;key.shadow.mapSize.set(G.shadows||512,G.shadows||512);key.shadow.radius=G.radius;
   key.shadow.bias=-.0006;key.shadow.normalBias=.02;
   bounds.min.y=-.05;key.position.set(0,10,0);key.target.position.set(0,0,0);Render.fit(key,bounds,2.33);pipe.refreshShadows()
  }
  lamp=new Q.PointLight(0xfff2dd,2.7,7,1);scene.add(lamp);
  setupProbes();
  spawn();$('floor3').textContent='F'+f;
 }
 let lamp;
 const ringShape=new Q.TorusGeometry(.54,.036,8,48);
 // Cross-sections in local coordinates form tapered limbs, coats, heads and shoes.
 const forms=new Map();
 function loft(p,c,rows){
  const key=JSON.stringify(rows);
  if(!forms.has(key)){
   const a=[],ix=[],uv=[],n=24;
   rows.forEach(([y,w,d,z=0],j)=>{
    for(let i=0;i<n;i++){
     const t=2*pi*i/n;uv.push(i/n,j/(rows.length-1));a.push(w*Math.sin(t),y,z+d*Math.cos(t));
     if(j){const b=j*n+i,k=j*n+(i+1)%n;ix.push(b-n,k-n,k,b-n,k,b)}
    }
   });
   const geo=new Q.BufferGeometry();geo.setAttribute('position',new Q.Float32BufferAttribute(a,3));geo.setAttribute('uv',new Q.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();forms.set(key,geo)
  }
  return mesh(p,forms.get(key),c,0,0,0)
 }
 // People come from folk.js: modelled heads, hair and clothes instead of photographs.
 // The three game developers sit in Analytics. Their looks are modelled like everyone else's.
 const developers=[
  {style:{look:'s',cloth:'#6b4a38',wear:'jacket',pin:'badge',hair:'#2f211c'},
   topic:['Indicators','Ko‘rsatkichlar','Показатели'],
   line:['I helped build IT-Park Tycoon. In Analytics we design indicators to track resident activity. When you compare two months, check that both use the same definition of an active company.',
   'Men IT-Park Tycoon o‘yinini yaratishda qatnashdim. Biz rezidentlar faoliyatini baholash uchun ko‘rsatkichlar ishlab chiqamiz. Ikki oyni solishtirganda faol kompaniya ta’rifi bir xil ekanini tekshiring.',
   'Я участвовал в разработке IT-Park Tycoon. Мы разрабатываем показатели деятельности резидентов. Сравнивая два месяца, проверьте, одинаково ли определена активная компания.']},
  {style:{look:'sga',cloth:'#5b4146',wear:'knit',hair:'#1b1a20'},
   topic:['Reports','Hisobotlar','Отчётность'],
   line:['I helped build IT-Park Tycoon. Our team prepares analytical reports. If an office reports zero exports, I first check whether the figure is zero or the report is missing.',
   'Men IT-Park Tycoon o‘yinini yaratishda qatnashdim. Biz tahliliy hisobotlar tayyorlaymiz. Eksport nol bo‘lsa, bu haqiqiy nolmi yoki hisobot kelmaganmi, tekshiraman.',
   'Я участвовал в разработке IT-Park Tycoon. Мы готовим аналитические отчёты. Увидев нулевой экспорт, я проверяю, действительно ли он равен нулю или отчёт ещё не поступил.']},
  {style:{look:'sgx',cloth:'#202d50',wear:'jacket',pin:'square',hair:'#231b1c'},
   topic:['Data analysis','Ma’lumotlar tahlili','Анализ данных'],
   line:['I helped build IT-Park Tycoon. Our team interprets resident data. If total sales rise, I check how much came from new companies and how much came from existing ones.',
   'Men IT-Park Tycoon o‘yinini yaratishda qatnashdim. Biz rezidentlar ma’lumotlarini tahlil qilamiz. Savdo oshsa, yangi va avvalgi kompaniyalarning hissasini alohida tekshiraman.',
   'Я участвовал в разработке IT-Park Tycoon. Мы анализируем данные резидентов. При росте продаж я отдельно проверяю вклад новых компаний и тех, кто уже работал.']}
 ];
 const folk=Crew.people();
 // Today's figures are the procedural provider; a GLB provider can register beside it (docs/CHARACTER_ASSETS.md).
 Characters.register('procedural',{ready:()=>true,build:(d,kind,style)=>folk.human(d.id,d.female,kind,style)});
 function human(id,female,kind){
  const o=folk.human(id,female,kind,kind==='developer'?developers[id-100].style:{});scene.add(o.root);shade(o.root,0,0,1.16,.76);return o
 }
 const gait=(o,dt,walking)=>folk.gait(o,dt,walking,active===o&&!ui.hidden);
 const employees=[['Saida','Mentor'],['Otabek','Producer'],['Rano','Trade adviser']];
 // A career player works in the office: colleagues sit at their desks. The founders and the Campus team
 // (who can be hired) belong to the founder game and are not shown, so nothing here hires people.
 const careerMode=()=>typeof Career!=='undefined'&&Career.on();
 function spawn(){
  for(const o of people)scene.remove(o.root);
  people=[];seatsTaken=new Set();
  function add(id,female,kind,name,job,x,z,angle,data){
   const o=human(id,female,kind);Object.assign(o,{name,job,data,x,z});
   // one description per person: the same data a networked player would send (js/characters.js)
   o.desc=Characters.describe({id,name,role:kind==='desk'||kind==='employee'?'staff':kind==='developer'?'developer':'founder',unit:job,female});
   Characters.dress(o);   // a realistic avatar when its files are loaded, else the procedural figure
   if(o.anim&&(kind==='desk'||kind==='developer'))o.seat=takeSeat(x,z,data?.rects?data:null);
   o.root.position.set(x,0,z);o.root.rotation.y=angle;people.push(o);return o
  }
  // employees with a working day (js/npc.js) when the animated avatars are loaded; else people stand at their places
  const npcMode=typeof NPC!=='undefined'&&typeof Animator!=='undefined'&&Animator.ready('f')&&Animator.ready('m'),used=new Set();
  const employ=(o,spec)=>{if(!npcMode)return o;NPC.attach(o,NPC.profile({level,used,...spec}));return o};
  const s=S.story,p=S.park;
  const visitors=Object.values(p.people).filter(x=>x.step<3&&x.due<=S.day);
  if(page*4>=visitors.length)page=0;
  if(live()&&s.ph!=='result'&&!careerMode()){
   const q=SIT[s.i],r=goal?.f===level?places.find(o=>o.i===goal.i):null;
   add(s.i,lookOf(s.i).long,'case',q.n,q.b,r?.host?.[0]??-.83,r?.host?.[1]??-.55,r?Math.atan2(-r.dx,-r.dz):.28,s.i).room=r
  }
  if(!careerMode())employees.forEach(([n,j],i)=>{
   const o=add(65+i,i!==1,'employee',who(n),j,i===0?.95:i===1?-2.51:2.51,i===0?.38:-1.55,0,i);
   if(npcMode){employ(o,{room:null,k:i,kind:'employee',id:65+i,name:o.name,female:i!==1,job:j});o.npc.p.spot=[o.x,o.z];o.npc.p.spotYaw=0;return}
   if(i){
    const x=X(i===1?(level===6?2.95:4.05):(level===6?9.14:8.14));
    o.track=[[o.x,o.z],[x,-1.55],[x,Z(6.96)],[0,Z(6.96)],[x,Z(6.96)],[x,-1.55]];o.index=1;o.speed=0;
   }
  });
  if(!careerMode())visitors.slice(page*4,page*4+4).forEach((x,i)=>{
   const q=SIT[x.i],r=places.filter(o=>o.i!==goal?.i||goal.f!==level)[i];
   add(x.i,lookOf(x.i).long,'return',q.n,q.b,...r.host,Math.atan2(-r.dx,-r.dz),x.i).room=r
  });
  const office=level===6&&places.find(r=>r.i===9);
  if(office?.workstations){
   office.workstations.forEach(([x,z],i)=>{
    const role=byLang(['Developer','Dasturchi','Разработчик']);
    const worker=add(100+i,false,'developer',role+' '+(i+1),byLang(developers[i].topic),x,z,0,i);
    worker.room=office;
    employ(worker,{room:office,k:i+1,kind:'developer',id:100+i,name:worker.name,female:false,job:worker.job});if(worker.npc)worker.npc.p.seat=worker.seat;
    worker.visitPoint=pt(nearest(x,z+1.18,(a,b)=>inside3(office,a,b)&&visible([x,z],[a,b],.08)));
   })
  }
  for(const [i,r] of places.entries()){
   if(!r.host||people.some(o=>o.room===r))continue;
   const w=Crew.who(level,r.i);
   const o=add(w.id,w.female,'desk',who(w.name),r.type==='office'?'Assistant, '+r.name:r.name,...r.host,Math.atan2(-r.dx,-r.dz),r);
   o.room=r;
   if(!npcMode)continue;
   employ(o,{room:r,k:0,kind:'desk',id:w.id,name:o.name,female:w.female,job:r.type==='office'?o.job:null});
   o.npc.p.seat=o.seat;if(!o.seat){o.npc.p.spot=[...r.host];o.npc.p.spotYaw=Math.atan2(-r.dx,-r.dz)}
   // colleagues at the other desks of a unit's room; in the player's own room one desk stays free for the player
   if(r.type!=='dept'&&r.type!=='biz')continue;
   const mine=careerMode()&&(()=>{const u=Work.unit(S.career.dept);return u.floor===level&&u.room===r.i})();
   const free=floorAnchors.filter((a,i)=>a.name==='seat'&&!seatsTaken.has(i)&&inside3(r,a.at.x,a.at.z)).length-(mine?1:0);
   for(let k=1;k<=Math.min(2,free)&&people.length<34;k++){
    const spec=NPC.profile({level,used:new Set(used),room:r,k,kind:'desk'});
    const c=add(spec.id,spec.female,'desk',spec.name,spec.post,...r.host,0,r);c.room=r;
    if(!c.seat){scene.remove(c.root);people.pop();continue}
    used.add(spec.name);NPC.attach(c,spec);spec.seat=c.seat
   }
  }
  if(npcMode){for(const o of people)if(o.npc)o.seat=null;NPC.setup(npcWorld,people)}
  // People take shadows from the room; they cast real ones only on Ultra (live shadows), else their soft decal stays.
  {const G=Render.get();for(const o of people)Render.shadows(o.root,G.shadows>0,G.shadows>0&&G.live)}
  roster=stamp()
 }
 function stamp(){return JSON.stringify([goal,S.day,S.story.i,S.story.ph,page,Object.values(S.park.people).map(x=>[x.i,x.step,x.due])])}
 // The nearest free chair (props anchor 'seat') within 2.4 m: its place and the way the sitter faces.
 let seatsTaken=new Set();
 function takeSeat(x,z,room){
  let best=null,d0=room?99:2.4;
  floorAnchors.forEach((a,i)=>{if(a.name!=='seat'||seatsTaken.has(i)||room&&!inside3(room,a.at.x,a.at.z))return;const d=Math.hypot(a.at.x-x,a.at.z-z);if(d<d0){d0=d;best=i}});
  if(best==null)return null;
  seatsTaken.add(best);const a=floorAnchors[best];return {i:best,x:a.at.x,z:a.at.z,yaw:Math.atan2(a.dir[0],a.dir[1])}
 }
 // The world as js/npc.js sees it: routes, rooms, seats, lifts and doors of this floor.
 const npcWorld={
  route:(x,z,tx,tz)=>{
   const n=nearest(x,z,(a,b)=>visible([x,z],[a,b],.1));if(n<0)return route(x,z,tx,tz);
   const s=pt(n),r=route(s[0],s[1],tx,tz);return Math.hypot(s[0]-x,s[1]-z)>.15?[s,...r]:r},clear:(x,z,m)=>clear(x,z,m),inside:(r,x,z)=>inside3(r,x,z),roomAt:(x,z)=>roomAt(x,z),
  cell:(x,z,f)=>{const n=nearest(x,z,f);return n<0?null:pt(n)},
  places:()=>places,anchors:()=>floorAnchors,lifts:()=>lifts,people:()=>people,player:()=>({x:px,z:pz}),active:()=>ui.hidden?null:active,
  playerCab:()=>inCab(),goalRoom:()=>goal&&goal.f===level?goal.i:null,
  cafe:()=>places.find(r=>r.type==='cafe')||null,
  coffee:()=>{const r=places.find(r=>r.type==='cafe');if(!r)return null;const [a,b,,d]=r.rects[0];return [a+.59,b+d/2]},
  water:()=>{const r=places.find(r=>r.type==='cafe');if(!r)return null;const [a,b,w]=r.rects[0];return [a+w-.56,b+.55]},
  liftDoor:l=>Math.min(...doors.filter(d=>d.l===l).map(d=>d.open))
 };
 // the panel lines of an employee: post, unit, what they do now, energy and their day (js/npc.js)
 function npcInfo(o,withDuty){
  if(!o.npc)return '';
  const c=NPC.card(o);
  return '<p><b>'+c.post+'</b> · '+c.unit+'<br>'+c.task+'</p>'+(withDuty&&c.duty?'<p><small>'+wt('Duties (nizom)')+': '+c.duty+'</small></p>':'')+
   '<p><small>'+wt('Energy {0}%',c.energy)+' · '+c.day+'</small></p>'
 }
 const colleague=(o,i)=>o.npc?.hidden?'<p>'+o.name+' · '+NPC.task(o)+'</p>':act('visit',o.name+' · '+(o.npc?NPC.where(o):o.job),i);
 // What a realistic person does now; the animator (js/animator.js) turns it into movement.
 function activityOf(o,dist,dt){
  if(o.forceActivity)return o.forceActivity;
  if(active===o&&!ui.hidden){o.conv=(o.conv||0)+dt;return o.conv<1.4?'handshake':Math.floor(o.conv/6)%2?'listen':'talk'}
  o.conv=0;
  if(o.seat&&dist>3.2){o.waved=false;return 'type'}
  if(dist<4&&!o.waved&&!(o.speed>.05)){o.waveT=(o.waveT||0)+dt;if(o.waveT>2.2){o.waved=true;o.waveT=0}return o.waveT>.25&&!(o.anim?.state.seated)?'wave':'idle'}
  if(dist>6)o.waved=false;
  if(o.room?.type==='cafe')return Math.floor((performance.now()/1000+o.root.id)/9)%2?'drink':'drinkIdle';
  if(o.kind==='case'||o.kind==='return')return 'documents';
  if(o.track&&!(o.speed>.05)){
   o.stopAct=o.stopAct||['phone','documentsCheck','idle'][o.index%3];
   const l=lifts.find(l=>Math.hypot(o.root.position.x-(l.x-l.s*.083),o.root.position.z-(l.z+1.07))<1.4);
   if(l){o.pressAt=new Q.Vector3(l.x-l.s*.083,1.24,l.z+1.07);return 'press'}
   return o.stopAct
  }
  o.stopAct=null;return 'idle'
 }
 function updatePeople(dt){
  if(typeof NPC!=='undefined'&&people.some(o=>o.npc))NPC.update(dt,npcWorld);
  const s=S.story,mood=!live()||['go','plan'].includes(s.ph)?'calm':s.ph==='result'?'happy':s.trail?.length>1||s.miss?.length>1?'cross':'unsure';
  for(const o of people){
   if(o.hold?.mood)o.feel(o.hold.mood);else if(o.kind==='case')o.feel(mood);else if(o.kind==='return')o.feel((S.park.people[o.data]?.trust??0)>3?'happy':'calm');
   const v=o.root.position,dist=Math.hypot(px-v.x,pz-v.z);
   if(o.npc&&o.anim){
    if(o.hold){v.x=o.hold.x;v.z=o.hold.z;if(o.hold.yaw!=null)o.root.rotation.y=o.hold.yaw}
    o.root.visible=!o.npc.hidden&&dist<18&&dist>.48;
    if(!o.root.visible)continue;
    const yaw0=o.prevYaw??o.root.rotation.y,talking=active===o&&!ui.hidden;
    if(o.seat){
     const sitting=o.anim.state.seated||o.anim.current==='sitDown';
     o.seatK=(o.seatK??1)+((sitting?1:0)-(o.seatK??1))*Math.min(1,dt*3);
     const out=(o.seat.out??.48)*(1-o.seatK),fx=Math.sin(o.seat.yaw),fz=Math.cos(o.seat.yaw);
     v.x=o.seat.x+fx*(out-.04);v.z=o.seat.z+fz*(out-.04);
     if(o.seatK>.2)o.root.rotation.y=o.seat.yaw
    }else if(talking&&!o.hold)o.root.rotation.y+=Math.atan2(Math.sin(Math.atan2(px-v.x,pz-v.z)-o.root.rotation.y),Math.cos(Math.atan2(px-v.x,pz-v.z)-o.root.rotation.y))*Math.min(1,dt*5);
    const turn=Math.atan2(Math.sin(o.root.rotation.y-yaw0),Math.cos(o.root.rotation.y-yaw0))/Math.max(dt,1e-3);o.prevYaw=o.root.rotation.y;
    // in a conversation a seated colleague stays seated; otherwise the NPC's own activity
    const activity=o.forceActivity||(talking?(o.anim.state.seated?'sit':activityOf(o,dist,dt)):o.npc.activity);o.walkingNow=o.npc.speed>.05;
    const pa=o.npc.pressAt;
    // far people: the skeleton every second (over 9 m) or third frame (over 14 m), with the time that passed
    o.animAcc=(o.animAcc||0)+dt;if(((o.animTick=(o.animTick||0)+1)%(dist>14?3:dist>9?2:1))&&!talking)continue;
    const adt=Math.min(.1,o.animAcc);o.animAcc=0;
    o.anim.update(adt,{speed:o.hold?0:o.npc.speed,turn,activity,player:new Q.Vector3(px,(seated?1.18:1.61),pz),dist,target:activity==='press'&&pa?new Q.Vector3(pa[0],pa[1],pa[2]):o.pressAt});
    continue
   }
   let angle=dist<2.84?Math.atan2(px-v.x,pz-v.z):o.faceTo?Math.atan2(o.faceTo.root.position.x-v.x,o.faceTo.root.position.z-v.z):o.room?Math.atan2(-o.room.dx,-o.room.dz):o.kind==='case'?.3:-.54;
   let walking=false;
   if(o.kind==='developer'&&dist>=2.84)angle=pi;
   if(o.hold){v.x=o.hold.x;v.z=o.hold.z;if(o.hold.yaw!=null)angle=o.hold.yaw;o.speed=0}
   else if(o.track){
    const [a,b]=o.track[o.index],u=a-v.x,w=b-v.z,d=Math.hypot(u,w);
    if(d<.05)o.index=(o.index+1)%o.track.length;
    const approach=dist>1.75&&active!==o&&plan?.person!==o;
    if(approach)angle=Math.atan2(u,w);
    const speed=approach?Math.max(0,Math.cos(angle-o.root.rotation.y))*(o.data===1?1.26:1.11):0;
    o.speed+=clamp(speed-o.speed,-dt*4,dt*2.55);
    if(d>.01){const stepSize=Math.min(o.speed*dt,d);v.x+=stepSize*u/d;v.z+=stepSize*w/d}
    walking=o.speed>.04
   }
   o.root.rotation.y+=Math.atan2(Math.sin(angle-o.root.rotation.y),Math.cos(angle-o.root.rotation.y))*Math.min(1,dt*6);
   o.root.visible=dist<18&&dist>.48;
   if(!o.root.visible)continue;
   if(o.anim){
    // seated people stay on their chair and face the desk; standing up they step out of it
    const yaw0=o.prevYaw??o.root.rotation.y;
    if(o.seat){
     const sitting=o.anim.state.seated||o.anim.current==='sitDown';
     o.seatK=(o.seatK??1)+((sitting?1:0)-(o.seatK??1))*Math.min(1,dt*3);
     const out=.48*(1-o.seatK),fx=Math.sin(o.seat.yaw),fz=Math.cos(o.seat.yaw);
     v.x=o.seat.x+fx*(out-.04);v.z=o.seat.z+fz*(out-.04);
     if(o.seatK>.2)o.root.rotation.y=o.seat.yaw
    }
    const turn=Math.atan2(Math.sin(o.root.rotation.y-yaw0),Math.cos(o.root.rotation.y-yaw0))/Math.max(dt,1e-3);o.prevYaw=o.root.rotation.y;
    const speed=walking?(o.speed||1.1):0;o.walkingNow=walking;
    o.anim.update(dt,{speed,turn,activity:activityOf(o,dist,dt),player:new Q.Vector3(px,(seated?1.18:1.61),pz),dist,target:o.pressAt});
    continue
   }
   gait(o,dt,walking);if(o.retarget)o.retarget()
  }
 }
 const act=(cmd,label,v='')=>`<button data-walk="${cmd}" data-value="${v}">${label}</button>`;
 function panel(title,html){
  plan=null;stop();ui.hidden=false;
  ui.innerHTML='<div class="walkHead"><strong>'+title+'</strong>'+act('back','×')+'</div>'+html;
  ui.scrollTop=0;
 }
 function closePanel(){Park.endMeeting();ui.hidden=true;active=null;stop()}
 function directory(){
  if(careerMode())return workDirectory();
  const p=Object.values(S.park.people).filter(x=>x.step<3&&x.due<=S.day);
  panel(tl('Floor {0} directory',level),'<p>Choose a destination to walk there. Move to take over.</p>'+
   act('liftRoute','↑ ↓ &nbsp; Elevators · all floors')+
   (live()?act('resume','Story · '+SIT[S.story.i].n):'')+
   (level===6?'<h3>'+byLang(['Analytics · Game developers','Tahlil · O‘yin dasturchilari','Аналитика · Разработчики игры'])+'</h3>'+
     people.map((o,i)=>o.kind==='developer'?colleague(o,i):'').join(''):'')+
   '<h3>People nearby</h3>'+people.map((o,i)=>o.kind==='desk'||o.kind==='developer'?'':o.npc?colleague(o,i):act('visit',o.name+' · '+o.job+(o.kind==='return'?' ↗':''),i)).join('')+
   (people.some(o=>o.npc&&o.kind==='desk')?'<h3>'+wt('Staff on this floor')+'</h3>'+people.map((o,i)=>o.kind==='desk'?colleague(o,i):'').join(''):'')+
   (p.length>4?act('page','More visitors · group '+(page+1)+' of '+Math.ceil(p.length/4)):'')+
   (!p.length?'<p>No returning visitors yet. Complete cases from chapters 1–4, then advance the day.</p>':'')+
   act('advance','Next day · current day '+S.day)+
   '<h3>Rooms</h3><canvas id="guide3" width="600" height="525" style="width:100%;border-radius:10px"></canvas>'+places.map((r,i)=>act('room',(r.i+1)+' · '+r.name,i)).join('')+
   '<p>Walk with WASD or the touch pad. Drag to look. Press E or tap the prompt to interact. M opens this list. Esc closes a panel or exits.</p>');mapPanel()
 }
 // The directory of an employee: the own desk first, then the kitchen, the colleagues of this floor and the rooms.
 function workDirectory(){
  const u=Work.unit(S.career.dept),mine=level===u.floor&&places.findIndex(r=>r.i===u.room),cafe=places.findIndex(r=>r.type==='cafe');
  panel(tl('Floor {0} directory',level),
   (mine>=0&&mine!==false?act('room','★ '+wt('My desk')+' · '+byLang(u.name),mine):'<p>'+wt('Your desk is on floor {0}. Take the lift.',u.floor)+'</p>')+
   act('liftRoute','↑ ↓ &nbsp; '+wt('Lifts to all floors'))+
   (cafe>=0?act('room',wt('Kitchen: coffee and water'),cafe):'')+
   '<h3>'+wt('Colleagues on this floor')+'</h3>'+people.map((o,i)=>o.kind==='desk'||o.kind==='developer'?colleague(o,i):'').join('')+
   '<h3>'+wt('Rooms')+'</h3><canvas id="guide3" width="600" height="525" style="width:100%;border-radius:10px"></canvas>'+places.map((r,i)=>act('room',(r.i+1)+' · '+r.name,i)).join('')+
   '<p>'+wt('Walk with WASD or the touch pad. Drag to look. Press E to use what is in front of you. M opens this list.')+'</p>');mapPanel()
 }
 function casePanel(){
  const s=S.story,q=SIT[s.i];
  if(!live()){closePanel();return}
  let h='';
  if(choosing()){
   h='<p>'+q.q+'</p>'+(s.ph==='sent'?'<p>'+cur().r+'</p>':'')+CLUE[s.i].map(([a,b],i)=>s.asked.includes(i)?'<p><b>'+a+'</b><br>'+b+'</p>':act('ask',a,i)).join('')+
   '<h3>Your advice</h3>'+q.a.map((a,i)=>s.trail.includes(i)?'':act('answer',a.t+'<small>'+place(a)+'</small>',i)).join('')+
   '<small>Fictional training scenario. This is not legal advice.</small>'
  }else if(s.ph==='go'){
   const a=cur();
   if(own()){skip();return casePanel()}
   h='<p>'+tl('Meet {0} here: {1}',q.n,place(a))+'</p>'+act('routeCase',level===a.f?'Walk to the room':'Walk to the lifts · '+tl('Floor {0}',a.f))+act('fast','Skip the walk')
  }else if(s.ph==='sent')h='<p>'+cur().r+'</p>'+act('refer','Follow the referral');
  else if(s.ph==='plan')h=STEPS[s.i].map(([a,b])=>'<p><strong>'+a+'</strong><br>'+b+'</p>').join('')+act('check','Quick check');
  else if(s.ph==='check'){
   const a=CHK[s.i];h='<p>'+a[0]+'</p>'+ORD[s.i%4].map(i=>s.miss.includes(i)?'':act('quiz',a[i],i)).join('')+(s.miss.length?'<p>'+a[4]+'</p>':'')
  }else if(s.ph==='result')h='<h3>'+cur().h+'</h3><p>'+cur().r+'</p>'+Park.link(s.i)+act('next','Next visitor');
  panel(q.n+' · '+q.b,h)
 }
 function converse(o){
  active=o;
  yaw=Math.atan2(o.root.position.x-px,pz-o.root.position.z)+.16;pitch=-.11;
  if(o.kind==='developer'){
   const profile=developers[o.data];
   const title=byLang(['Analytics','Tahlil','Аналитика'])+' · '+o.job;
   const links=people.map((person,index)=>person.kind==='developer'&&person!==o?
    act('visit',person.name+' · '+person.job,index):'').join('');
   const photo=Crew.shot(100+o.data,false,'developer',profile.style);
   return panel(title,photo+'<p>'+byLang(profile.line)+'</p>'+npcInfo(o,false)+'<h3>IT-Park Tycoon</h3>'+links+
    act('back',byLang(['Back to the office','Ofisga qaytish','Вернуться в офис'])))
  }
  if(o.kind==='case')return casePanel();
  if(o.kind==='return'){
   return Park.meeting('person',o.data,panel)
  }
  if(o.kind==='employee'){
   const job=['I can help founders test their ideas.','I can organise the next live event.','I can help open a regional or foreign office.'][o.data];
   return Park.meeting('team',o.data,(title,h)=>panel(title,'<p>'+job+'</p>'+h+
    (o.data===0?act('visitors','Find founders'):'<button data-park="'+(o.data===1?'events':'network')+'">'+(o.data===1?'Plan an event':'Explore locations')+'</button>')))
  }
  const r=o.data,match=SIT.find(q=>q.a.some(a=>a.st===3&&a.f===level&&a.to===r.i));
  // an employee who waits for an answer from this unit gets it at once in person (js/work-rules.js)
  const c=typeof Career!=='undefined'&&Career.on()&&S.career,ask=c&&Work.UNITS.find(u=>u.floor===level&&u.room===r.i&&c.wait.some(w=>w.to===u.id));
  if(ask){
   Work.act(c,{type:'talk',to:ask.id});save();
   return panel(o.name+' · '+byLang(ask.name),'<p>'+wt('Here is what you asked for. I have sent it to your mail as well.')+'</p>'+act('back',wt('Thank you')))
  }
  if(careerMode())return panel(o.name+' · '+o.job,'<p>'+(match?match.niz:wt('Welcome to {0}.',r.name))+'</p>'+npcInfo(o,!match)+act('directory',wt('Find a colleague'))+act('back',wt('Back to work')));
  panel(o.name+' · '+o.job,'<p>'+(match?match.niz:'Welcome to '+r.name+'. I can help you find your way around this floor.')+'</p>'+npcInfo(o,!match)+act('directory','Find a colleague')+'<button data-park="map">Campus services</button>')
 }
 function liftPanel(){
  panel('Select a floor','<p>'+tl('You are on floor {0}.',level)+'</p>'+ORDER.map(f=>f===level?'':act('ride',tl('Floor {0}',f)+' · '+({5:'Residents & HR',6:'Executive & export',9:'Ventures',10:'Events & PR',11:'Startups'})[f],f)).join(''))
 }
 function stop(){keys={};stick=[0,0];drag=null;$('knob3').style.transform=''}

 function routeCase(){
  const a=cur();
  goal={f:a.f,i:a.to};
  if(level!==a.f)toLift();else toRoom(places.find(r=>r.i===a.to))
 }
 // Things an employee can use (js/career.js): the own desk, the coffee machine and the water in a kitchen.
 function workSpot(){
  if(typeof Career==='undefined'||!Career.on())return null;
  for(const r of places)if(r.type==='cafe'){
   const [a,b,w,d]=r.rects[0];
   if(Math.hypot(px-(a+.59),pz-(b+d/2))<1.35)return 'coffee';
   if(Math.hypot(px-(a+w-.56),pz-(b+.55))<1.25)return 'water'
  }
  const u=Work.unit(S.career.dept);
  if(level===u.floor&&roomAt(px,pz)?.i===u.room)return 'desk';
  return null
 }
 let seated=false,brew=null;
 function findNearby(){
  if(inCab())return 'lift';
  if(goal&&goal.f===level&&roomAt(px,pz)?.i===goal.i)return 'arrive';
  const spot=workSpot();if(spot)return spot;
  let found=null,score=10;
  for(const o of people){
   if(!o.root.visible)continue;
   const v=o.root.position,x=v.x-px,z=v.z-pz,d=Math.hypot(x,z),dot=(Math.sin(yaw)*x-Math.cos(yaw)*z)/Math.max(.001,d);
   if(d>2.6||dot<Math.cos(Math.atan(Math.tan(cam.fov*pi/360)*cam.aspect)+.04)||d<.48)continue;
   if(!visible([px,pz],[v.x,v.z],.04))continue;
   const weight=d+(1-dot)*2;
   if(weight<score){found=o;score=weight}
  }
  if(!found&&nearLift()&&nearLift().s*Math.sin(yaw)>.55)return 'enter';
  return found
 }
 let lesson=null;
 window.trainingVisit=info=>{
  lesson=info;
  $('walkStart').click();
  if(!engine){dialog.close();return}
  level=info.floor;px=0;pz=2.65;yaw=0;pitch=-.045;
  makeFloor(level);
  const room=places.find(r=>r.i===info.room);
  dialog.classList.add('lesson');
  const leave=document.createElement('button');
  leave.id='lessonExit';leave.textContent=info.fallback;
  leave.onclick=()=>dialog.close();dialog.append(leave);
  path(...room.at,()=>{
   yaw=angleTo(...room.host);
   panel(info.name,'<p>'+info.message+'</p><button id="lessonDone">'+info.action+'</button>');
   $('lessonDone').onclick=()=>{info.done();dialog.close()}
  })
 };
 function prompt(){
  if(lesson){
   $('where3').textContent=lesson.name;
   $('use3').textContent=lesson.walking;
   return
  }
  const r=roomAt(px,pz);
  const here=inCab()?'Elevator':r?r.name:Math.abs(px)<2&&pz>0?'Lift lobby':px<0?'West corridor':'East corridor';
  const mine=typeof Career!=='undefined'&&Career.on()&&Work.unit(S.career.dept);
  const hint=goal&&r?.i!==goal.i?' · '+nameOf(goal.f,goal.i)+' F'+goal.f:mine&&!goal&&(level!==mine.floor||r?.i!==mine.room)?' · '+wt('My desk')+' F'+mine.floor:'';
  if($('where3').textContent!==here+hint)$('where3').textContent=here+hint;
  const a=findNearby();
  const txt=trip?tl('Floor {0}',trip.to)+' · Moving…':plan?'Walking · Stop':a==='desk'?'E · '+wt('Use computer'):a==='coffee'?'E · '+wt('Make coffee'):a==='water'?'E · '+wt('Drink water'):a==='arrive'?'Meet '+SIT[S.story.i].n:a==='lift'?'Select floor':a==='enter'?'Enter lift':a?'Talk to '+a.name:goal?'Continue to '+SIT[S.story.i].n:'Directory';
  if($('use3').textContent!==txt)$('use3').textContent=txt;
 }
 function use(){
  if(plan){plan=null;return}
  const a=findNearby();
  if(a==='desk'){seated=true;pitch=-.18;stop();WorkOS.open();return}
  if(a==='coffee')return coffee('menu');
  if(a==='water'){const r=Work.act(S.career,{type:'water'});save();return panel(wt('Water'),'<p>'+wt('A glass of water: +{0} energy, {1} minutes.',2,Work.cost(S.career,'water'))+'</p>'+act('back',wt('Back to work')))}
  if(a==='lift')liftPanel();else if(a==='enter'){const l=nearLift();path(l.x+l.s*1.4,l.z,()=>liftPanel())}
  else if(a==='arrive'){active=people.find(o=>o.kind==='case');goal=null;skip();casePanel()}
  else if(a)converse(a);else if(goal)routeCase();else directory()
 }
 // The coffee machine: choose, wait while it runs, take the cup, drink, put the cup on the tray.
 function coffee(step,i){
  const D=[wt('Espresso'),wt('Americano'),wt('Black tea'),wt('Green tea')],c=S.career;
  if(step==='menu')return panel(wt('Coffee machine'),'<p>'+wt('First cup in two hours: +15 energy. Another cup: +3 energy and +3 stress. It takes {0} minutes.',Work.cost(c,'coffee'))+'</p>'+D.map((d,k)=>act('brew',d,k)).join('')+act('back',wt('Back to work')));
  if(step==='brew'){
   clearTimeout(brew);Sound.play('door');
   panel(D[i],'<p class="brewing">'+wt('The machine is running…')+'</p><div class="bar"><div id="brew3"></div></div>');
   requestAnimationFrame(()=>{const b=$('brew3');if(b){b.style.transition='width 2.4s linear';b.style.width='100%'}});
   brew=setTimeout(()=>{Sound.play('bell');panel(D[i],'<p>'+wt('Your drink is ready.')+'</p>'+act('cup',wt('Take the cup'),i))},2400);return
  }
  if(step==='cup')return panel(D[i],'<p>'+wt('You hold a warm cup.')+'</p>'+act('drink',wt('Drink'),i));
  if(step==='drink'){
   const r=Work.act(c,{type:'coffee'});save();const e=r.ev.find(x=>x[0]==='coffee');
   return panel(D[i],'<p>'+wt('+{0} energy. Energy now {1}.',e?e[1]:0,Math.round(c.needs.energy))+'</p>'+act('tray',wt('Put the cup on the tray')))
  }
  if(step==='tray'){Sound.play('click');return closePanel()}
 }
 function command(k,i){
  if(trip)return;
  if(['brew','cup','drink','tray'].includes(k))return coffee(k,i);
  if(k==='exit'){dialog.close();return}
  if(k==='back')return closePanel();
  if(k==='use')return use();
  if(k==='directory'||k==='visitors'){closePanel();if(stamp()!==roster)spawn();return directory()}
  if(k==='resume'){
   if(S.story.ph==='go'&&goal)return routeCase();
   const o=people.findIndex(o=>o.kind==='case');
   return o>=0&&choosing()?command('visit',o):casePanel()
  }
  if(k==='advance'){newDay(true);after();spawn();return directory()}
  if(k==='page'){page++;spawn();return directory()}
  if(k==='liftRoute')return toLift();
  if(k==='graphics'||k==='gfx'||k==='res'){
   const keys=Object.keys(Render.PRESETS);
   if(k==='gfx')Render.set({preset:keys[i]});
   if(k==='res')Render.set({scale:Render.SCALES[i]});
   const G=Render.get(),pick=(on,t)=>(on?'● ':'○ ')+t;
   return panel(wt('Graphics'),'<p>'+wt('Higher settings add shadows, ambient occlusion, soft glow and smoother edges. Lower settings run faster.')+'</p>'+
    keys.map((x,n)=>act('gfx',pick(G.key===x,wt(Render.PRESETS[x].label)),n)).join('')+
    '<h3>'+wt('Resolution')+'</h3>'+Render.SCALES.map((v,n)=>act('res',pick(G.chosen===v,v?Math.round(v*100)+'%':wt('Automatic')),n)).join('')+
    '<p>'+wt('Now: {0}, {1}% of screen pixels.',wt(Render.PRESETS[G.key].label),Math.round(pipe.pixelRatio*100))+'</p>'+act('back',wt('Back')))
  }
  if(k==='ride'){
   closePanel();trip={to:i,time:0,changed:false};const l=inCab()||lifts[0];px=l.x+l.s*1.43;pz=l.z;yaw=-l.s*pi/2;pitch=0;return
  }
  if(k==='visit'){
   const o=people[i],v=o.root.position;
   const spot=nearest(v.x,v.z,(a,b)=>Math.hypot(v.x-a,v.z-b)>1.14&&visible([a,b],[v.x,v.z],.14));
   if(o.npc?.hidden)return directory();
   const [x,z]=o.npc?(spot>=0?pt(spot):[v.x,v.z]):o.visitPoint||o.room?.at||(spot>=0?pt(spot):[v.x,v.z]);
   return path(x,z,()=>{yaw=Math.atan2(v.x-px,pz-v.z);if(o.kind==='case'&&findNearby()==='arrive')use();else converse(o)},o)
  }
  if(k==='room'){
   const room=places[i];
   const first=people.find(o=>o.kind==='developer'&&o.room===room);
   if(first&&!goal){
    return path(...first.visitPoint,()=>{yaw=angleTo(first.x,first.z);pitch=-.12;prompt()})
   }
   return toRoom(room)
  }
  if(k==='ask')ask(i);
  if(k==='answer')answer(i);
  if(k==='routeCase')return routeCase();
  if(k==='fast'){goal=null;skip()}
  if(k==='refer')refer();
  if(k==='check')toCheck();
  if(k==='quiz')check(i);
  if(k==='next'){
   nextStory();spawn();
   if(!live()){dialog.close();return}
   return path(0,1.85,()=>{yaw=-.48;casePanel()})
  }
  casePanel()
 }
 // A clearance grid drives directory routes and staff patrols.
 const step=.20,cols=217,rows=191,pt=(i)=>[X(0)+step*(i%cols),Z(0)+step*Math.floor(i/cols)];
 function clear(x,z,margin=.246){
  return !walls.some(([a,b,c,d])=>x>a-margin&&x<c+margin&&z>b-margin&&z<d+margin)
 }
 function buildGrid(){
  const size=cols*rows;
  grid=new Uint8Array(size);
  for(let i=0;i<size;i++){
   const [x,z]=pt(i);
   grid[i]=Number(inside(SHELL.out,x/scale+6.075,z/scale+2.8)&&clear(x,z,.302))
  }
  // Flood from the main hall so a destination cannot be trapped behind a desk.
  const stack=[nearest(0,1,null,1)];
  for(let h=0;h<stack.length;h++){
   const i=stack[h];if(grid[i]!==1)continue;grid[i]=2;
   for(const d of [1,-1,cols,-cols])if(grid[i+d]===1)stack.push(i+d)
  }
  for(const r of places){
   const ok=(x,z)=>inside3(r,x,z);
   const dest=nearest(r.x+r.dx*.97,r.z+r.dz*.97,ok);
   if(dest<0){console.error('No route to',level,r.i,r.name);continue}
   r.at=pt(dest);
   const spot=nearest(r.x+r.dx*2.42,r.z+r.dz*2.42,(x,z)=>ok(x,z)&&Math.hypot(x-r.at[0],z-r.at[1])>1.06&&visible(r.at,[x,z]));
   r.host=spot>=0?pt(spot):r.at;
  }
 }
 function nearest(x,z,filter,flag=2){
  let score=Infinity,best=-1;
  const col=Math.round((x-X(0))/step),row=Math.round((z-Z(0))/step);
  for(let range of [3,11,36]){
   for(let j=Math.max(0,row-range);j<=Math.min(rows-1,row+range);j++)for(let i=Math.max(0,col-range);i<=Math.min(cols-1,col+range);i++){
    const n=j*cols+i;if(grid[n]!==flag)continue;
    const [a,b]=pt(n),d=(x-a)**2+(z-b)**2;
    if(d<score&&(!filter||filter(a,b))){score=d;best=n}
   }
   if(best>=0)return best
  }
  return best
 }
 function visible(a,b,gap=.265){
  const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.1);
  for(let i=1;i<=n;i++)if(!clear(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,gap))return false;
  return true
 }
 function route(x,z,tx,tz){
  const from=nearest(x,z),to=nearest(tx,tz);
  if(from<0||to<0)return [];
  const parent=new Int32Array(grid.length).fill(-1),q=[from];parent[from]=from;
  for(let h=0;h<q.length&&parent[to]<0;h++){
   const i=q[h];
   for(const d of [1,-1,cols,-cols])if(grid[i+d]===2&&parent[i+d]===-1){parent[i+d]=i;q.push(i+d)}
  }
  if(parent[to]<0)return [];
  const raw=[];
  for(let i=to;i!==from;i=parent[i])raw.push(pt(i));
  const steps=[];let start=[x,z];
  while(raw.length){
   let n=0;while(n<raw.length-1&&!visible(start,raw[n],.285))n++;
   start=raw[n];steps.push(start);raw.length=n
  }
  if(!steps.length)steps.push(pt(to));return steps
 }
 function path(x,z,done,person=null){
  closePanel();const steps=route(px,pz,x,z);
  if(!steps.length){panel('Route unavailable','<p>Move into the aisle and try again.</p>');return}
  plan={steps,done,person,blocked:0};pitch=level3()
 }
 const level3=()=>cam&&cam.aspect<.8?-.17:-.05;
 function toLift(){
  const l=inCab()||lifts[px<0?0:3];
  path(l.x+l.s*1.43,l.z,()=>{yaw=-l.s*pi/2;liftPanel()})
 }
 function toRoom(r){
  if(!r?.at)return;
  path(...r.at,()=>{yaw=angleTo(...r.host);prompt()})
 }
 function legal(x,z){
  if(!clear(x,z))return false;
  for(const d of doors){
   if(d.open>.84)continue;
   if(d.l&&Math.abs(x-d.l.x)<.23&&Math.abs(z-d.l.z)<1.02)return false;
   const r=d.room;
   if(r&&Math.abs(r.vertical?x-r.x:z-r.z)<.22&&Math.abs(r.vertical?z-r.z:x-r.x)<.81)return false
  }
  return true
 }
 function animateDoors(dt){
  for(const d of doors){
   const l=d.l,r=d.room,x=l?.x??r.x,z=l?.z??r.z;
   const near=(a,b)=>Math.abs((l||r.vertical)?a-x:b-z)<1.55&&Math.abs((l||r.vertical)?b-z:a-x)<(l?1.05:1.2);
   const open=near(px,pz)&&(!trip||trip.time>1.68)||(l?l.npcOpen>(typeof NPC!=='undefined'?NPC.time():0):people.some(o=>o.npc&&!o.npc.hidden&&o.npc.speed>.05&&near(o.root.position.x,o.root.position.z)));
   d.open=clamp(d.open+dt*(open?2.8:-2.55),0,1);
   if(l)d.moving.position.z=z+d.a*(.405+.785*d.open);
   else if(r.vertical)d.moving.position.z=z-1.38*d.open;
   else d.moving.position.x=x-1.38*d.open
  }
 }
 function mapPanel(){
  const c=$('guide3');if(!c)return;
  const k=c.getContext('2d');k.fillStyle='#e5eae6';k.fillRect(0,0,600,525);
  k.save();k.scale(50/scale,50/scale);k.translate(-X(0),-Z(0));
  for(const r of rooms3){
   k.fillStyle=goal?.i===r.i&&goal.f===level?'#c1ef83':r.occupied?'#c3d5cd':'#d5dfda';
   r.rects.forEach(v=>k.fillRect(...v))
  }
  k.fillStyle='#58736a';
  for(const [a,b,c,d] of walls)k.fillRect(a,b,Math.max(c-a,.112),Math.max(d-b,.112));
  for(const l of lifts){k.fillStyle='#1c4040';k.fillRect(l.x+l.s*.07,l.z-1.06,l.s*2.56,2.12)}
  k.font='bold 1.13px Arial';k.textAlign='center';k.fillStyle='#173531';
  for(const r of places)if(r.host)k.fillText(String(r.i+1),...r.host);
  k.translate(px,pz);k.rotate(yaw);k.fillStyle='#006aef';k.beginPath();k.moveTo(0,-1.1);k.lineTo(-.56,.6);k.lineTo(0,.32);k.lineTo(.56,.6);k.fill();k.restore()
 }


 function move(x,z){
  const n=Math.ceil(Math.hypot(x,z)/.09);
  for(let i=0;i<n;i++){
   if(legal(px+x/n,pz))px+=x/n;
   if(legal(px,pz+z/n))pz+=z/n
  }
 }
 function motion(dt){
  const forward=Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown))-stick[1],
    side=Number(!!keys.KeyD)-Number(!!keys.KeyA)+stick[0],turn=Number(!!keys.ArrowRight)-Number(!!keys.ArrowLeft);
  const l=Math.hypot(forward,side),x0=px,z0=pz;
  if(l||turn)plan=null;
  yaw+=turn*dt*2.18;
  if(l){
   const k=dt*(keys.ShiftLeft?4.7:2.64)/Math.max(1,l);
   move((Math.sin(yaw)*forward+Math.cos(yaw)*side)*k,(-Math.cos(yaw)*forward+Math.sin(yaw)*side)*k)
  }
  if(plan){
   const [x,z]=plan.steps[0],dx=x-px,dz=z-pz,d=Math.hypot(dx,dz);
   if(d<.045){
    plan.steps.shift();
    if(!plan.steps.length){const fn=plan.done;plan=null;fn()}
   }else{
    const a=Math.atan2(dx,-dz);yaw+=Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw))*Math.min(1,dt*8);
    const k=Math.min(1,dt*3.42/d);move(dx*k,dz*k);
    plan.blocked=Math.hypot(px-x0,pz-z0)<.001?plan.blocked+dt:0;
    if(plan.blocked>1.4){plan=null;panel('Path blocked','<p>Step around the furniture, then try again.</p>'+act('back','Continue'))}
   }
  }
  bob+=Math.hypot(px-x0,pz-z0)*5;
 }
 function draw(t){
  if(!dialog.open)return;
  frameId=requestAnimationFrame(draw);
  const dt=Math.max(0,Math.min(.085,(t-last)/1000));last=t;
  if($('campus').open)return;
  if(ui.hidden&&stamp()!==roster)spawn();
  if(trip){
   trip.time+=dt;
   if(trip.time>.85&&!trip.changed){trip.changed=true;Sound.play('bell');makeFloor(trip.to)}
   if(trip.time>2.2){trip=null;prompt();if(goal&&goal.f===level)routeCase()}
  }
  animateDoors(dt);
  if((lodClock+=dt)>.25){lodClock=0;updateLOD()}
  if(lesson){keys={};stick=[0,0]}
  if(ui.hidden&&!trip)motion(dt);
  updatePeople(dt);
  cam.rotation.set(pitch,-yaw,0,'YXZ');
  if(seated&&(plan||keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD||stick[0]||stick[1]))seated=false;
  cam.position.set(px,cine.y??((seated?1.18:1.61)+(still.matches?0:.022*Math.sin(bob))),pz);
  if(cine.roll)cam.rotation.z=cine.roll;
  lamp.position.set(px,2.43,pz-.56);
  if(probes&&Render.get().probes)probes.update(scene,px,pz,environment());else{scene.environment=environment();Reflections.U.rfBoxOn.value=0}
  pipe.planarHint=Math.abs(px)<2.4&&pz>-1&&pz<8.2||!!inCab()||roomAt(px,pz)?.type==='cafe';
  prompt();pipe.render(scene,cam,dt)
 }
 // Cinematic camera for trailers and screenshots: Cine3D.set({px,pz,yaw,pitch,y,fov}), Cine3D.floor(n).
 const cine={};
 window.Cine3D={
  get:()=>({px,pz,yaw,pitch,level,seated}),
  set(o){
   if('px'in o)px=o.px;if('pz'in o)pz=o.pz;if('yaw'in o)yaw=o.yaw;if('pitch'in o)pitch=o.pitch;
   if('y'in o)cine.y=o.y;if('roll'in o)cine.roll=o.roll;
   if('fov'in o&&cam){cam.fov=o.fov;cam.updateProjectionMatrix()}
   if('pr'in o){cine.pr=o.pr;resize()}
  },
  floor(n){if(n!==level){level=n;makeFloor(n)}},
  light(name){daylight=DAYLIGHT[name]?name:null;makeFloor(level)},
  // For tests: rooms without a route, entries pushed far from their door, lifts or the start spot inside a solid.
  check(){
   const blocked=[],far=[];
   for(const r of places){
    if(!r.at){blocked.push(r.name);continue}
    const d=Math.hypot(r.at[0]-(r.x+r.dx*.97),r.at[1]-(r.z+r.dz*.97));
    if(d>1.2)far.push([r.name,+d.toFixed(2)])
   }
   for(const l of lifts)if(!clear(l.x+l.s*1.43,l.z))blocked.push('lift '+l.s+'/'+l.z.toFixed(1));
   if(!clear(0,2.65))blocked.push('lobby start');
   return {rooms:places.length,blocked,far,solids:walls.length}
  },
  anchors:()=>floorAnchors.reduce((o,a)=>(o[a.name]=(o[a.name]||0)+1,o),{}),
  // headRatio: chin to crown (the head is modelled from 0 to 0.228 m, hair not counted) over the height to the crown
  animate:(name,activity,at)=>{const o=people.find(p=>p.name===name);if(!o)return false;o.forceActivity=activity||null;
   if(at){o.hold=at;o.root.position.x=at.x;o.root.position.z=at.z;o.root.rotation.y=at.yaw??o.root.rotation.y}else if(!activity)o.hold=null;return !!o.anim},
  npc:()=>people.filter(o=>o.npc).map(o=>{const v=o.root.position,c=NPC.card(o);return {name:o.name,kind:o.kind,unit:o.npc.p.unit,unitName:c.unit,post:c.post,duty:!!c.duty,seat:!!o.npc.p.seat,
   x:+v.x.toFixed(2),z:+v.z.toFixed(2),yaw:+o.root.rotation.y.toFixed(2),goal:o.npc.goal?.kind||null,step:o.npc.steps[o.npc.si]?.t||null,phase:o.npc.steps[o.npc.si]?.phase||null,blocked:+((o.npc.steps[o.npc.si]?.leg||o.npc.steps[o.npc.si])?.blocked||0).toFixed(1),lift:o.npc.steps[o.npc.si]?.l?[o.npc.steps[o.npc.si].l.x,o.npc.steps[o.npc.si].l.z]:null,hidden:!!o.npc.hidden,seated:!!o.anim?.state.seated,
   speed:+o.npc.speed.toFixed(2),room:roomAt(v.x,v.z)?.type||null,roomI:roomAt(v.x,v.z)?.i??null,task:c.task,energy:c.energy,day:c.day,meetings:o.npc.sched.meetings.length,sched:{arrive:o.npc.sched.arrive,coffee:o.npc.sched.coffee,lunch:o.npc.sched.lunch,leave:o.npc.sched.leave},anim:o.anim?.current||null}}),
  npcDebug:name=>{const o=people.find(p=>p.name===name);if(!o?.npc)return null;const s=o.npc.steps[o.npc.si],g=s?.leg||s;const v=o.root.position;
   return {x:v.x,z:v.z,yaw:o.root.rotation.y,step:s?.t,phase:s?.phase,path:g?.path,wi:g?.wi,target:g?[g.x,g.z]:null,clear13:clear(v.x,v.z,.13),lat:o.npc.lat,speed:o.npc.speed}},
  npcClock:m=>{NPC.clock=m??null;return NPC.now},npcMeetings:()=>NPC.meetings.map(m=>({from:m.from,to:m.to,room:m.room.i,unit:m.unit,who:m.who.length})),
  // people closer than 0.42 m to each other, or standing inside a wall (people on, or stepping into or out of, a chair are inside the desk margin)
  npcCheck:()=>{const live=people.filter(o=>!o.npc?.hidden),bad=[];
   for(let i=0;i<live.length;i++){const a=live[i].root.position;
    if(live[i].npc&&!live[i].seat&&!['glide','stand'].includes(live[i].npc.steps[live[i].npc.si]?.t)&&!clear(a.x,a.z,.02))bad.push(['wall',live[i].name,+a.x.toFixed(2),+a.z.toFixed(2)]);
    for(let j=i+1;j<live.length;j++){const b=live[j].root.position,d=Math.hypot(a.x-b.x,a.z-b.z);if(d<.42)bad.push(['close',live[i].name,live[j].name,+d.toFixed(2)])}}
   return bad},
  people:()=>people.map(o=>{o.root.updateMatrixWorld(true);const chin=new Q.Vector3().setFromMatrixPosition(o.head.matrixWorld).y-o.root.position.y,head=.228*o.head.scale.y*o.root.scale.y,crown=chin+head;
   return {name:o.name,kind:o.kind,x:o.root.position.x,z:o.root.position.z,yaw:o.root.rotation.y,desc:o.desc,near:o.lodNear,avatar:o.glb?o.glb.name:null,anim:o.anim?o.anim.current:null,ik:o.anim?.state.ik||null,mood:o.mood||null,seated:!!o.anim?.state.seated,seat:o.seat||null,feet:o.anim?+Math.min(o.anim.bones.lToe.getWorldPosition(new Q.Vector3()).y,o.anim.bones.rToe.getWorldPosition(new Q.Vector3()).y).toFixed(3):null,pelvis:o.anim?+o.anim.bones.pelvis.getWorldPosition(new Q.Vector3()).y.toFixed(3):null,speed:+(o.speed||0).toFixed(2),walking:!!o.walkingNow,rate:o.anim?.actions?.walk?+o.anim.actions.walk.timeScale.toFixed(2):null,walkSpeed:o.anim?+o.anim.speeds.walk.toFixed(2):null,headRatio:+(head/crown).toFixed(3),height:+crown.toFixed(3)}}),
  probes:()=>probes?{count:probes.count,ready:probes.ready}:null,
  rooms:()=>places.map(r=>({name:r.name,type:r.type||'',w:+r.rects[0][2].toFixed(1),d:+r.rects[0][3].toFixed(1),parts:r.rects.length})),
  anchorsAt:name=>floorAnchors.filter(a=>a.name===name).map(a=>({at:[a.at.x,a.at.y,a.at.z],dir:a.dir})),
  lodStats:()=>lodSets.reduce((o,s)=>(o.sets++,o.all+=s.n,o.drawn+=s.o.count,o),{sets:0,all:0,drawn:0}),
  distanceToRoom:i=>places[i]?.at?Math.hypot(px-places[i].at[0],pz-places[i].at[1]):null,
  free(){delete cine.y;delete cine.roll;delete cine.pr;resize()}
 };
 function resize(){
  if(!engine||!dialog.open)return;
  const w=dialog.clientWidth,h=dialog.clientHeight;
  pipe.setSize(w,h,cine.pr);cam.aspect=w/h;cam.fov=w<h?81:69;cam.updateProjectionMatrix()
 }
 $('walkStart').onclick=()=>{
  dialog.showModal();
  try{
   if(!engine){
    engine=new Q.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
    pipe=Render.attach(engine);probes=Reflections.Probes(engine);
    Characters.preload(()=>{if(dialog.open){spawn();setupProbes()}});   // realistic people replace the figures when loaded
    cam=new Q.PerspectiveCamera(69,1,.045,75);
    Render.on(()=>{if(dialog.open){resize();makeFloor(level)}});
   }
   closePanel();resize();trip=plan=goal=null;
   if(S.walkPoint?.plan===2){({px,pz,pitch,yaw,level}=S.walkPoint)}
   else {px=0;pz=2.65;pitch=level3();yaw=0;level=6}
   makeFloor(level);
   if(!clear(px,pz)){px=0;pz=2.65}
   last=performance.now();frameId=requestAnimationFrame(draw)
  }catch(e){console.error(e);panel('3D view unavailable','<p>Open the game in a browser with WebGL enabled.</p>'+act('exit','Return to tower'))}
 };
 dialog.addEventListener('close',()=>{
  cancelAnimationFrame(frameId);Park.endMeeting();stop();plan=goal=trip=null;
  if(lesson){
   lesson=null;dialog.classList.remove('lesson');$('lessonExit')?.remove();ui.hidden=true;return
  }
  S.walkPoint={px,pz,yaw,pitch,level,plan:2};after()
 });
 dialog.addEventListener('cancel',e=>{if(!lesson&&!ui.hidden){e.preventDefault();closePanel()}});
 $('campus').addEventListener('close',()=>{if(dialog.open){closePanel();spawn()}});
 dialog.addEventListener('click',e=>{
  const choice=e.target.closest('[data-do]');
  if(choice){
   if(choice.dataset.do==='nav'&&choice.dataset.v==='people'){closePanel();spawn();directory();return}
   if(choice.dataset.do==='story'){dialog.close();$('tstory').click();return}
   Park.action(choice);return
  }
  const follow=e.target.closest('[data-park="person"]');
  if(follow){e.stopPropagation();Park.meeting('person',Number(follow.dataset.id),panel);return}
  const b=e.target.closest('[data-walk]');if(b)command(b.dataset.walk,Number(b.dataset.value))
 });
 addEventListener('resize',resize);addEventListener('blur',stop);
 addEventListener('keydown',e=>{
  if(!dialog.open||lesson||$('campus').open)return;
  if(e.code==='Escape'||!ui.hidden||trip)return;
  if(['KeyE','KeyM'].includes(e.code)){if(!e.repeat)command(e.code==='KeyE'?'use':'directory');return}
  if(/^(Arrow|Key[WASD]|Shift)/.test(e.code)){keys[e.code]=true;e.preventDefault()}
 });
 addEventListener('keyup',e=>{keys[e.code]=false});
 canvas.onpointerdown=e=>{if(ui.hidden&&!trip){drag=[e.pointerId,e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}};
 canvas.onpointermove=e=>{
  if(!drag||drag[0]!==e.pointerId)return;
  const dx=e.clientX-drag[1],dy=e.clientY-drag[2];
  yaw+=dx*.005;pitch=clamp(pitch-dy*.004,-1.32,1.32);drag=[e.pointerId,e.clientX,e.clientY]
 };
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
 // Tap a visible character to talk, or approach them if further away.
 let pressPoint;
 canvas.addEventListener('pointerdown',e=>{pressPoint=[e.clientX,e.clientY]});
 canvas.addEventListener('click',e=>{
  if(!pressPoint||trip||!ui.hidden||Math.hypot(e.clientX-pressPoint[0],e.clientY-pressPoint[1])>5)return;
  const rect=canvas.getBoundingClientRect(),ray=new Q.Raycaster();
  ray.setFromCamera({x:(e.clientX-rect.left)*2/rect.width-1,y:1-(e.clientY-rect.top)*2/rect.height},cam);
  const hits=ray.intersectObjects(people.filter(o=>o.root.visible).map(o=>o.root),true);
  if(!hits.length)return;
  let node=hits[0].object;
  while(node.parent&&node.parent!==scene)node=node.parent;
  const i=people.findIndex(o=>o.root===node);
  if(i<0)return;
  const o=people[i],v=o.root.position;
  if(Math.hypot(px-v.x,pz-v.z)<2.5&&visible([px,pz],[v.x,v.z],.04)){
   if(o.kind==='case'&&findNearby()==='arrive')use();else converse(o)
  }else command('visit',i)
 });
 const pad=$('pad3');
 function padMove(e){
  const r=pad.getBoundingClientRect(),a=e.clientX-r.left-r.width/2,b=e.clientY-r.top-r.height/2,d=Math.max(34,Math.hypot(a,b));
  stick=[a/d,b/d];$('knob3').style.transform='translate('+34*a/d+'px,'+34*b/d+'px)'
 }
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);padMove(e)};
 pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))padMove(e)};
 pad.onlostpointercapture=()=>{stick=[0,0];$('knob3').style.transform=''};
})();
