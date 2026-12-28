// First-person tower. The layout is in metres, Y up, lobby to the south.
(()=>{
 const Q=window.THREE,dialog=$('walk3d'),canvas=$('walkCanvas'),ui=$('walkPanel');
 const pi=Math.PI, clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),V=(x,y,z)=>new Q.Vector3(x,y,z);
 let pipe,engine,scene,cam,staticRoot,level=6,length,places=[],walls=[],doors=[],people=[],active=null,trip=null,plan=null,goal=null;
 let px=0,pz=2.65,yaw=0,pitch=-.045,last=0,bob=0,frameId=0,drag=null,stick=[0,0],keys={},roster='',page=0;
 const cache=new Map(),mats=new Map(),boxGeo=new Q.BoxGeometry(),ballGeo=new Q.SphereGeometry(1,16,12),tubeGeo=new Q.CylinderGeometry(1,1,1,16);
 const group=(parent,x=0,y=0,z=0)=>{const o=new Q.Group();o.position.set(x,y,z);parent.add(o);return o};
 function material(c){
  if(typeof c!=='string')return c;
  if(!mats.has(c))mats.set(c,new Q.MeshStandardMaterial({color:c,roughness:.68,metalness:0,envMapIntensity:.55}));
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
  m.onBeforeCompile=shader=>{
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
  m.customProgramCacheKey=()=>(glass?'glazing':'interior')+size;
  return m
 }
 const oak=surface('wood','#cba57d',2,1),tile=surface('stone','#d1cabc',8,5),slab=surface('stone','#c0bbaa',3,3);
 const carpet=surface('carpet','#c4b7a7',7,6),ceiling=surface('ceiling','#27292e',8,2);
 const black='#21252b',white='#f6f5ef',lime='#9dba35',metal=new Q.MeshStandardMaterial({color:0xb9bec0,metalness:.85,roughness:.34,envMapIntensity:1});
 const screenLime=new Q.MeshBasicMaterial({color:0xa9d94f});
 const glow=new Q.MeshBasicMaterial({color:0xfffcef}),pane=new Q.MeshStandardMaterial({color:0x90b4bf,transparent:true,opacity:.16,depthWrite:false,roughness:.05,metalness:0,envMapIntensity:1.2});
 const frost=new Q.MeshStandardMaterial({color:0xbac8c9,transparent:true,opacity:.68,depthWrite:false,roughness:.55,metalness:0});
 for(const [m,size] of [[oak,1.1],[tile,1.2],[slab,2.4],[carpet,1],[ceiling,3.2],[metal,0]])architectural(m,false,size);architectural(pane,true);architectural(frost,true);
 const shadowMat=new Q.MeshBasicMaterial({map:tex(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#24180cc0');g.addColorStop(.6,'#2c1c0e57');g.addColorStop(1,'#28180d00');c.fillStyle=g;c.fillRect(0,0,128,128)}),transparent:true,depthWrite:false});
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
   diffuseColor.rgb=texture2D(map,pano).rgb*1.26+vec3(.068,.077,.09);`)
 };
 function wall(x,z,w,d){walls.push([x-w/2,z-d/2,x+w/2,z+d/2])}
 function solid(c,x,y,z,w,h,d){block(staticRoot,c,x,y,z,w,h,d);wall(x,z,w,d)}
 function light(x,y,z,w,d){
  block(staticRoot,black,x,y+.04,z,w+.035,.08,d+.035);block(staticRoot,glow,x,y-.012,z,w,.04,d);
  for(let s of [-1,1])tube(staticRoot,black,x+s*w*.39,y+.23,z+s*d*.39,.008,.38)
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
  tube(g,black,0,.24,0,.036,.38);
  for(let i=0;i<5;i++){const leg=group(g);leg.rotation.y=i*1.257;block(leg,black,0,.09,.14,.038,.03,.3);ball(leg,black,0,.05,.26,.04,.05,.04)}
  const seat=loft(g,c,[[.399,.22,.19],[.413,.258,.24],[.473,.26,.25],[.501,.23,.22],[.504,0,0]]);
  const back=loft(g,c,[[.457,.207,.04],[.53,.244,.046],[.85,.232,.047],[.963,.21,.037],[.983,.18,.022],[.985,0,0]]);
  back.position.z=-.182;back.rotation.x=-.116;
  for(const j of [-1,1])ball(g,c,j*.225,.657,-.19,.035,.162,.059).rotation.x=-.15;
  if(c===black)block(g,'#54575a',0,.705,-.317,.047,.426,.029).rotation.x=-.116;
  for(const s of [-1,1]){block(g,black,s*.235,.57,0,.03,.22,.035);block(g,c,s*.235,.68,0,.05,.03,.31)}
  wall(x,z,.45,.45)
 }
 function desk(x,z,dir){
  const g=group(staticRoot,x,0,z);g.rotation.y=dir;
  shade(g,0,0,3.2,2.2);block(g,oak,0,.745,0,1.65,.055,.78);
  for(const s of [-1,1]){
   for(const j of [-1,1])block(g,white,s*.75,.36,j*.31,.055,.72,.055);
   block(g,white,s*.75,.05,0,.06,.05,.66)
  }
  block(g,black,0,.8,-.11,.28,.036,.17);block(g,black,0,.93,-.11,.055,.28,.05);
  block(g,black,0,1.11,-.13,.68,.39,.042);
  block(g,'#173449',0,1.11,-.106,.64,.35,.008);
  for(let i=0;i<8;i++)block(g,i%3?'#83a8b4':'#99c74c',-.14,1.245-i*.033,-.10,.16+(i%3)*.045,.009,.004);
  block(g,black,0,.79,.215,.43,.023,.148);ball(g,black,.32,.8,.17,.041,.024,.061);
  tube(g,'#e5e9db',-.598,.837,.1,.047,.125);tube(g,'#574030',-.598,.901,.1,.041,.004);
  wall(x,z,1.65,.78);chair(x,z+(dir?-.72:.72),dir+pi)
 }
 function couch(x,z,s){
  const g=group(staticRoot,x,0,z);g.rotation.y=-s*pi/2;shade(g,0,0,3.25,1.42);
  block(g,'#494f34',0,.16,0,2.65,.19,.78);
  for(let i=-1;i<=1;i++){
   block(g,'#91ae39',i*.89,.345,.04,.88,.21,.78);block(g,'#829831',i*.89,.6,-.34,.88,.56,.17).rotation.x=-.1
  }
  wall(x,z,.85,2.69);shade(staticRoot,x,z,1.65,3.85)
 }

 function glass(parent,x,z,w){
  block(parent,pane,x,1.3,z,.024,2.6,w);
  for(const [bottom,top] of [[.06,.99],[1.055,1.29],[1.35,1.52]])block(parent,frost,x,(bottom+top)/2,z,.03,top-bottom,w);
  for(const a of [-1,1])block(parent,black,x,1.31,z+a*w/2,.046,2.62,.035);
  block(parent,black,x,.032,z,.046,.064,w)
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
    block(staticRoot,carpet,x+w/2,-.048,z+d/2,w,.096,d);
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
      stripe(a,b,white,.46,.23,.22);stripe(a,b,'#e0d8cd',.54,2.73,.2);
      stripe(a,b,'#efebe2',.045,.48,.36);
      const n=Math.ceil((b-a)/1.64);
      for(let l=0;l<=n;l++){
       const u=a+(b-a)*l/n;stripe(u-.038,u+.038,metal,3,1.5,.145)
      }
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
      stripe(start,end,'#676662',.09,.045,.116)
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
     for(let j of [-1,1])block(moving,black,j*.06,1.05,.42,.092,.036,.28);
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
     block(moving,metal,0,1.18,0,.065,2.36,.81);
     block(moving,black,0,1.18,-a*.4,.071,2.36,.01);
     doors.push({l,moving,a,open:0})
    }
    solid(metal,x+s*2.8,1.48,z,.135,2.96,2.52);
    block(p,glow,x+s*1.4,2.54,z,2.64,.02,2.42);
    block(p,slab,x,2.68,z,.16,.64,1.84);
    label(p,'▲   '+level+'   ▼',x-s*.10,2.53,z,.64,.24,-s*pi/2,'#15171b','#c3ef86');
    label(p,'FLOOR '+level,x+s*2.72,1.66,z,1.1,.29,-s*pi/2);
    label(p,'▲',x-s*.09,1.18,z+1.07,.19,.26,-s*pi/2);
    block(p,tile,x+s*1.4,.005,z,2.7,.01,2.56)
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
  label(p,'FLOOR   '+level,-2.1,2.16,Z(1.8)+.01,1.32,.44);
  label(p,'←  WEST     EAST  →',2.36,2.16,Z(1.8)+.01,2.38,.32);
  for(let i=0;i<9;i++)for(let s of [-1,1])tube(p,glow,.94*s,2.94,-.26+i*.95,.082,.026);
  for(let i=0;i<4;i++)block(p,tile,0,.004,1.1+i*1.95,4.1,.008,1.95);
  for(let i=0;i<5;i++)block(p,ceiling,0,3.03,-6+i*8,42,.075,8.15);
  for(let i=0;i<5;i++)for(let j=0;j<5;j++)block(p,carpet,X(1.2+2.4*i),-.075,Z(1.05+2.1*j),8.17,.134,7.15);
  for(const s of [-1,1]){
   const x=X(s<0?(level===6?2.96:4.06):(level===6?9.14:8.1));
   for(let j=0;j<5;j++){
    const z=1.4+j*2.63;light(x,2.66,z,.074,2.55);
    for(let k of [-1,1])block(p,black,x+k*.61,2.87,z,.12,.14,2.65);
    tube(p,'#91392e',x+.39,2.78,z,.038,2.65).rotation.x=pi/2
   }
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
   for(let i=0;i<4;i++){
    block(p,'#626e32',x-1.32+i*.85,.16,b+.55,.84,.2,.79);
    block(p,'#8bab3c',x-1.32+i*.85,.36,b+.57,.84,.22,.8);
    block(p,'#789537',x-1.32+i*.85,.65,b+.22,.84,.56,.16)
   }
   wall(x-.04,b+.55,3.46,.86);shade(p,x,b+.52,4.35,1.8);
   const corner=group(p,a+.49,0,b+2.21);corner.rotation.y=pi/2;
   for(let j=0;j<3;j++){
    block(corner,'#84a22d',j*.76-.75,.35,0,.75,.23,.77);
    block(corner,'#779632',j*.76-.75,.64,-.31,.747,.52,.16);
    block(corner,'#434f29',j*.76-.75,.17,0,.75,.16,.74)
   }
   shade(p,a+.49,b+2.21,1.4,3.01);wall(a+.49,b+2.21,.77,2.28)
   for(const [i,t] of ['Together,','we create','the future'].entries())
    label(p,t,x+.34,1.99-i*.3,b+.076,1.64,.28,0,'#dfdcd2','#454944');
   for(let j=0;j<5;j++)label(p,'IT-PARK',a+.093,1.54+.24*(j%2),b+.41+j*.57,.43,.31,pi/2,'#63704d','#edf1da');
   return
  }
  if(type==='meet'||type==='hall'){
   const conf=r.look==='conf',longX=w>d,t=longX?Math.min(5.36,w-3.3):Math.min(5.36,d-3.35);
   const z=cz+(d<4?.26:0),x=cx+(r.vertical?s*.50:0);
   const g=group(p,x,0,z);if(!longX)g.rotation.y=pi/2;
   const oakTop=conf?'#785037':oak;
   block(g,oakTop,0,.758,0,t,.085,1.19);shade(g,0,0,t+1.6,2.9);
   wall(x,z,longX?t:1.19,longX?1.19:t);
   for(const j of [-1,1]){
    block(g,'#312922',j*t*.33,.36,0,.16,.72,.84);
    for(let k=0;k<Math.floor(t/.84);k++){
     const u=(k-(Math.floor(t/.84)-1)/2)*.87;
     chair(x+(longX?u:j*.89),z+(longX?j*.89:u),longX?(j===1?pi:0):-j*pi/2,conf?'#b37c53':'#535a60');
     block(g,'#eceadc',u,.81,j*.38,.24,.015,.18);tube(g,'#afc9cd',u+.19,.876,j*.29,.039,.147)
    }
   }
   block(g,black,0,.806,0,t*.55,.015,.12);
   light(x,2.22,z,longX?t:.07,longX?.07:t);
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
   for(let i=0;i<5;i++)block(p,white,a+.34,2.07,b+1+i*1.25,.52,.8,1.23);
   solid('#d7dcda',a+w-.56,.51,b+.55,.54,1.02,.56);
   tube(p,'#6494ab',a+w-.56,1.25,b+.55,.188,.47);
   block(p,black,a+w-.56,.7,b+.84,.33,.28,.03);
   chair(cx-.15,cz+1.23,pi,'#267d8a');
   // Espresso machine: brushed steel body, two group heads, drip tray, steam wand, cups on the warmer; a grinder beside it.
   const mx=a+.56;
   block(p,metal,mx,1.215,cz,.4,.43,.52);block(p,black,mx,1.44,cz,.41,.018,.53);
   block(p,black,mx+.205,1.33,cz,.012,.16,.47);block(p,screenLime,mx+.213,1.37,cz,.006,.035,.11);
   for(const k of [-.11,.11]){tube(p,metal,mx+.235,1.205,cz+k,.043,.06);block(p,black,mx+.3,1.17,cz+k,.15,.024,.032);tube(p,white,mx+.255,1.05,cz+k,.033,.068)}
   block(p,metal,mx+.245,1.005,cz,.15,.022,.47);block(p,black,mx+.245,1.018,cz,.13,.006,.43);
   tube(p,metal,mx+.235,1.15,cz+.22,.007,.17);
   for(const k of [-.15,0,.15])tube(p,white,mx-.02,1.485,cz+k,.031,.064);
   block(p,black,mx-.02,1.13,cz-.4,.2,.27,.16);tube(p,metal,mx-.02,1.28,cz-.4,.055,.04);tube(p,'#6b4a2e',mx-.02,1.37,cz-.4,.062,.15);
   return
  }
  if(type==='office'){
   const x=cx+(r.vertical?s*.98:0),z=cz+(r.side==='b'?-.6:.42);
   desk(x,z,pi);chair(x-.52,z+1.02,pi,'#956c4a');chair(x+.52,z+1.02,pi,'#956c4a');
   solid(oak,far,1.02,cz,.48,2.04,2.5);
   for(let j=0;j<5;j++)block(p,'#6c5741',far-s*.25,.31+j*.38,cz,.06,.028,2.46);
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
    if(k%2===0)block(p,'#99b439',x,1.0,z,1.66,.48,.024)
   }
  }
  if(r.rects[1]){
   const [x,z,l]=r.rects[1];
   for(let k=0;k<Math.floor(l/1.97);k++)desk(x+1.13+k*1.93,z+1.83,pi)
  }
  if(r.look){
   const x=cx-s*(w/2-1.19),z=b+.58;
   solid(white,x,.39,z,1.18,.78,.8);
   for(let j=0;j<3;j++)block(p,'#cdcac4',x,.17+.225*j,z+.413,1.12,.015,.02);
   if(r.look==='books')for(let j=0;j<6;j++)block(p,j%2?white:'#657992',x+.25*(j%2),.811+.052*j,z,.304,.047,.25);
   else{
    const fir=new Q.ConeGeometry(.35,.75,16);
    for(let j=0;j<3;j++)mesh(p,fir,'#255641',x,1.17+.18*j,z,1-j*.15,1,1-j*.15);
    for(let j=0;j<20;j++)ball(p,['#bdac65','#e9ece7','#374f9a'][j%3],x+(.31-j*.009)*Math.sin(j*4),.918+j*.037,z+(.31-j*.009)*Math.cos(j*4),.048,.048,.048);
    if(r.look==='xmas'){
     solid(white,x,.46,z+1.42,.88,.92,.75);block(p,'#545c64',x,.94,z+1.42,.8,.052,.65);block(p,white,x,1.09,z+1.42,.86,.24,.69)
    }
   }
  }
  if(d>4.8)plant(far,b+.62)
 }


 // Batch repeated details so furniture and fittings do not each require a draw call.
 function batch(root){
  const sets=new Map();root.updateMatrixWorld(true);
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
   root.add(o)
  }
 }
 // Daylight by the hour of the career clock: morning, midday or afternoon. Cine3D.light(name) overrides it.
 const DAYLIGHT={
  morning:{sun:0xffd6ab,sunI:1.5,sunP:[11,6,-9],hemi:[0xfff0dc,0xc9bcae,1.2],fill:0xcfe2ff,fillI:.55,exp:.8},
  midday:{sun:0xfff3e2,sunI:1.35,sunP:[6,10,-4],hemi:[0xfff9ee,0xcabfb6,1.38],fill:0xd5e9ff,fillI:.6,exp:.84},
  afternoon:{sun:0xffc48c,sunI:1.45,sunP:[-10,6,7],hemi:[0xffecd6,0xc8b6a4,1.22],fill:0xc9dcff,fillI:.5,exp:.8}
 };
 let daylight=null;
 function hourLight(){
  if(daylight)return DAYLIGHT[daylight];
  const h=(S.career?.clock?.min??720)/60;
  return DAYLIGHT[h<11?'morning':h<15?'midday':'afternoon']
 }
 const environment=()=>Render.environment(engine);
 function makeFloor(f){
  if(scene)scene.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
  level=f;scene=new Q.Scene();scene.background=new Q.Color('#b8cede');
  scene.fog=new Q.FogExp2(0xc8d3db,.026);
  walls=[];doors=[];people=[];places=[];active=null;roster='';
  staticRoot=group(scene);
  lifts=[];buildRooms(f);core3();
  for(const r of rooms3)fit(r);
  buildGrid();const bounds=new Q.Box3().setFromObject(staticRoot);batch(staticRoot);
  const L=hourLight();
  scene.environment=environment();
  // With shadows the room is lit like an office: a soft light from the ceiling casts the shadows,
  // daylight and sky fill the rest. Without shadows the older balance is kept.
  const G=Render.get(),shady=G.shadows>0;
  if(pipe)pipe.exposure=L.exp*(shady?.94:.88);
  scene.add(new Q.HemisphereLight(L.hemi[0],L.hemi[1],L.hemi[2]*(shady?.72:1)));
  const sun=new Q.DirectionalLight(L.sun,L.sunI*(shady?.55:1));sun.position.set(...L.sunP);scene.add(sun);
  const fill=new Q.DirectionalLight(L.fill,L.fillI);fill.position.set(-5,4,1);scene.add(fill);
  Render.shadows(staticRoot,shady);shadowMat.opacity=shady?.5:1;
  if(shady){
   const key=new Q.DirectionalLight(0xffead4,1.2);scene.add(key,key.target);
   key.castShadow=true;key.shadow.mapSize.set(G.shadows,G.shadows);key.shadow.radius=G.radius;
   key.shadow.bias=-.0006;key.shadow.normalBias=.02;
   bounds.min.y=-.05;key.position.set(0,10,0);key.target.position.set(0,0,0);Render.fit(key,bounds,2.33);pipe.refreshShadows()
  }
  lamp=new Q.PointLight(0xfff2dd,2.7,7,1);scene.add(lamp);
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
  people=[];
  function add(id,female,kind,name,job,x,z,angle,data){
   const o=human(id,female,kind);Object.assign(o,{name,job,data,x,z});
   o.root.position.set(x,0,z);o.root.rotation.y=angle;people.push(o);return o
  }
  const s=S.story,p=S.park;
  const visitors=Object.values(p.people).filter(x=>x.step<3&&x.due<=S.day);
  if(page*4>=visitors.length)page=0;
  if(live()&&s.ph!=='result'&&!careerMode()){
   const q=SIT[s.i],r=goal?.f===level?places.find(o=>o.i===goal.i):null;
   add(s.i,lookOf(s.i).long,'case',q.n,q.b,r?.host?.[0]??-.83,r?.host?.[1]??-.55,r?Math.atan2(-r.dx,-r.dz):.28,s.i).room=r
  }
  if(!careerMode())employees.forEach(([n,j],i)=>{
   const o=add(65+i,i!==1,'employee',who(n),j,i===0?.95:i===1?-2.51:2.51,i===0?.38:-1.55,0,i);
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
    worker.visitPoint=pt(nearest(x,z+1.18,(a,b)=>inside3(office,a,b)&&visible([x,z],[a,b],.08)));
   })
  }
  for(const [i,r] of places.entries()){
   if(!r.host||people.some(o=>o.room===r))continue;
   const w=Crew.who(level,r.i);
   const o=add(w.id,w.female,'desk',who(w.name),r.type==='office'?'Assistant, '+r.name:r.name,...r.host,Math.atan2(-r.dx,-r.dz),r);
   o.room=r
  }
  for(const o of people)Render.shadows(o.root,Render.get().shadows>0);
  roster=stamp()
 }
 function stamp(){return JSON.stringify([goal,S.day,S.story.i,S.story.ph,page,Object.values(S.park.people).map(x=>[x.i,x.step,x.due])])}
 function updatePeople(dt){
  const s=S.story,mood=!live()||['go','plan'].includes(s.ph)?'calm':s.ph==='result'?'happy':s.trail?.length>1||s.miss?.length>1?'cross':'unsure';
  for(const o of people){
   if(o.kind==='case')o.feel(mood);else if(o.kind==='return')o.feel((S.park.people[o.data]?.trust??0)>3?'happy':'calm');
   const v=o.root.position,dist=Math.hypot(px-v.x,pz-v.z);
   let angle=dist<2.84?Math.atan2(px-v.x,pz-v.z):o.room?Math.atan2(-o.room.dx,-o.room.dz):o.kind==='case'?.3:-.54;
   let walking=false;
   if(o.kind==='developer'&&dist>=2.84)angle=pi;
   if(o.track){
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
   if(o.root.visible)gait(o,dt,walking)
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
     people.map((o,i)=>o.kind==='developer'?act('visit',o.name+' · '+o.job,i):'').join(''):'')+
   '<h3>People nearby</h3>'+people.map((o,i)=>o.kind==='desk'||o.kind==='developer'?'':act('visit',o.name+' · '+o.job+(o.kind==='return'?' ↗':''),i)).join('')+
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
   '<h3>'+wt('Colleagues on this floor')+'</h3>'+people.map((o,i)=>o.kind==='desk'||o.kind==='developer'?act('visit',o.name+' · '+o.job,i):'').join('')+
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
   return panel(title,photo+'<p>'+byLang(profile.line)+'</p><h3>IT-Park Tycoon</h3>'+links+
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
  if(careerMode())return panel(o.name+' · '+o.job,'<p>'+(match?match.niz:wt('Welcome to {0}.',r.name))+'</p>'+act('directory',wt('Find a colleague'))+act('back',wt('Back to work')));
  panel(o.name+' · '+o.job,'<p>'+(match?match.niz:'Welcome to '+r.name+'. I can help you find your way around this floor.')+'</p>'+act('directory','Find a colleague')+'<button data-park="map">Campus services</button>')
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
   const [x,z]=o.visitPoint||o.room?.at||(spot>=0?pt(spot):[v.x,v.z]);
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
   const open=near(px,pz)&&(!trip||trip.time>1.68);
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
  if(lesson){keys={};stick=[0,0]}
  if(ui.hidden&&!trip)motion(dt);
  updatePeople(dt);
  cam.rotation.set(pitch,-yaw,0,'YXZ');
  if(seated&&(plan||keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD||stick[0]||stick[1]))seated=false;
  cam.position.set(px,cine.y??((seated?1.18:1.61)+(still.matches?0:.022*Math.sin(bob))),pz);
  if(cine.roll)cam.rotation.z=cine.roll;
  lamp.position.set(px,2.43,pz-.56);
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
    pipe=Render.attach(engine);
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
