// 3D people. Every head, hairstyle and outfit is modelled here; no photographs are used.
// LOOKS follows the portraits of the story, so a founder keeps the same hair, glasses and beard in 3D.
// Units are metres, Y up, a person faces +Z. Used by walk.js: Folk(THREE).human(...)
const Folk=Q=>{
 const PI=Math.PI,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
 const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
 const bump=(x,y,c,d,w,h)=>Math.exp(-(((x-c)/w)**2+((y-d)/h)**2));
 const rgb=c=>new Q.Color(c),memo=new Map();
 const once=(k,f)=>{if(!memo.has(k))memo.set(k,f());return memo.get(k)};

 // One letter per feature.
 // Hair: s short, c curls, | women: l long, w long and wavy, k long curls, b bob, u tied up, r headscarf.
 // Then: g glasses (x sunglasses, a tinted), t stubble, d beard, y grey hair, f fair hair, h fringe, o doppi.
 const LOOKS=('u s l cg s b lg|s b lgh l st l bh|cg s s u l cg l|c l bg u st cg l|'+
  'u s b l s w s u|s l ct l l sgt l sy|wf sfgt k cd l uo s k|s u s w sy ug st l|s b sgd w s u|syd|sdg r').split(/[ |]/);
 // The last three are the player's own team: Saida, Otabek and Rano.
 LOOKS.length=65;LOOKS.push('u','syd','r');
 const WOMEN='lwkbur';
 const SKINS=['#f0c8aa','#e6b897','#ebc0a0','#deae8a','#f2cfb4'];
 const HAIR=['#2a1f1b','#33251f','#1f1917','#3d2b22'];

 // A growing mesh with a colour on every corner. Smooth normals are worked out part by part.
 function Sculpt(){
  const pos=[],col=[],nor=[],ix=[];
  const api={
   add(p,faces,c,m){
    const g=new Q.BufferGeometry();g.setAttribute('position',new Q.Float32BufferAttribute(p,3));g.setIndex(faces);
    if(m)g.applyMatrix4(m);
    g.computeVertexNormals();
    return api.geo(g,c)
   },
   geo(g,c,m){
    if(m)g.applyMatrix4(m);
    const P=g.attributes.position,N=g.attributes.normal,b=pos.length/3,flat=typeof c==='function'?null:rgb(c);
    for(let i=0;i<P.count;i++){
     const x=P.getX(i),y=P.getY(i),z=P.getZ(i);
     pos.push(x,y,z);nor.push(N.getX(i),N.getY(i),N.getZ(i));
     const k=flat||c(x,y,z,i);col.push(k.r,k.g,k.b)
    }
    if(g.index)for(const i of g.index.array)ix.push(b+i);else for(let i=0;i<P.count;i++)ix.push(b+i);
    return api
   },
   ball(c,x,y,z,w,h,d,rz=0,rx=0){
    const g=new Q.SphereGeometry(1,18,14);g.scale(w,h,d);if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);g.translate(x,y,z);return api.geo(g,c)
   },
   tube(c,points,r,n=10,seg=0){
    const line=new Q.CatmullRomCurve3(points.map(p=>new Q.Vector3(...p)));
    return api.geo(new Q.TubeGeometry(line,seg||points.length*5,r,n,false),c)
   },
   // Closed rings from bottom to top: [y, half width, half depth, z, x]
   loft(c,rows,n=28){
    const p=[],f=[];
    rows.forEach(([y,w,d,z=0,x=0],j)=>{
     for(let i=0;i<n;i++){
      const t=2*PI*i/n;p.push(x+w*Math.sin(t),y,z+d*Math.cos(t));
      if(j){const b=j*n+i,k=j*n+(i+1)%n;f.push(b-n,k-n,k,b-n,k,b)}
     }
    });
    return api.add(p,f,c)
   },
   // Quilt a four-cornered piece of cloth on to a surface z=f(x,y).
   patch(c,[a,b,d,e],f,lift=.004,n=8){
    const p=[],t=[];
    for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
     const u=i/n,v=j/n,x=mix(mix(a[0],b[0],u),mix(e[0],d[0],u),v),y=mix(mix(a[1],b[1],u),mix(e[1],d[1],u),v);
     p.push(x,y,f(x,y)+lift);
     if(i&&j){const k=j*(n+1)+i;t.push(k-n-2,k,k-n-1,k-n-2,k-1,k)}
    }
    // Face the viewer whichever way round the corners were listed.
    const area=(b[0]-a[0])*(e[1]-a[1])-(b[1]-a[1])*(e[0]-a[0]);
    if(area<0)for(let i=0;i<t.length;i+=3)[t[i],t[i+1]]=[t[i+1],t[i]];
    return api.add(p,t,c)
   },
   done(){
    const g=new Q.BufferGeometry(),at=(a)=>new Q.Float32BufferAttribute(a,3);
    g.setAttribute('position',at(pos));g.setAttribute('normal',at(nor));g.setAttribute('color',at(col));g.setIndex(ix);return g
   }
  };
  return api
 }
 // Physically based: skin with a soft sheen, matte fabric, wet eyes, clear or tinted lenses.
 const skinMat=new Q.MeshStandardMaterial({vertexColors:true,roughness:.58,metalness:0,envMapIntensity:.45});
 const lipMat=new Q.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:0,side:Q.DoubleSide,envMapIntensity:.5});
 const clothMat=new Q.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:0,side:Q.DoubleSide,envMapIntensity:.4});
 const eyeMat=new Q.MeshStandardMaterial({vertexColors:true,roughness:.12,metalness:0,envMapIntensity:.8});
 const lensMat=new Q.MeshStandardMaterial({color:0xdfeaf0,transparent:true,opacity:.13,roughness:.03,metalness:0,depthWrite:false,envMapIntensity:1.4});
 const darkLens=new Q.MeshStandardMaterial({color:0x14161a,transparent:true,opacity:.93,roughness:.08,metalness:.2});
 const tintLens=new Q.MeshStandardMaterial({color:0x5a4a48,transparent:true,opacity:.45,roughness:.05,metalness:0,depthWrite:false});
 // Skin with a scattering approximation, wet eyes, woven cloth (js/characters.js).
 if(typeof Characters!=='undefined')Characters.shade({skin:skinMat,lip:lipMat,cloth:clothMat,eye:eyeMat});

 // ---- HEAD. Chin at 0, crown at .228. Rows: [y, half width, front depth, back depth].
 const RAW=[[.021,0,0,0],[.009,.028,.034,.018],[.003,.040,.064,.028],[.012,.050,.078,.036],[.032,.0605,.0845,.052],[.058,.0685,.086,.069],[.088,.0745,.0865,.083],[.115,.0765,.086,.093],[.142,.0775,.0885,.098],[.168,.0755,.0855,.097],[.193,.067,.075,.086],[.211,.053,.057,.066],[.223,.031,.033,.037],[.2275,0,0,0]];
 function row(t,k){
  const n=RAW.length-1,i=Math.min(n-1,Math.floor(t*n)),u=t*n-i,p=j=>RAW[clamp(j,0,n)][k];
  const a=p(i-1),b=p(i),c=p(i+1),d=p(i+2);
  return Math.max(k?0:-1,.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u))
 }
 const N=88,M=78;
 function headPoint(female,i,j){
  const t=j/M,a=(i/N-.5)*2*PI,y=row(t,0),front=Math.cos(a)>0,co=Math.cos(a),si=Math.sin(a);
  const jaw=1-ease(.085,.02,y)*(female?.115:-.01);
  const x=row(t,1)*jaw*(female?.975:1.02)*Math.sign(si)*Math.abs(si)**.94,q=Math.abs(x);
  let z=row(t,front?2:3)*Math.sign(co)*Math.abs(co)**(front?.86:.95);
  const f=ease(.05,.5,co);
  z+=f*((female?.0185:.0215)*bump(x,y,0,.0765,.0105,.0115)
   +(female?.0085:.0115)*bump(x,y,0,.099,.0088,.0215)
   +.0068*bump(q,y,.0118,.0725,.0062,.0062)
   -.0068*bump(q,y,.032,.108,.0185,.0105)
   +(female?.0012:.0036)*bump(q,y,.026,.1275,.024,.0085)
   +.0045*bump(q,y,.043,.079,.017,.017)
   +.0042*bump(x,y,0,.0475,.027,.017)
   -.0022*bump(x,y,0,.0315,.02,.0055)
   +(female?.004:.006)*bump(x,y,0,.0135,.021,.0125));
  return [x,y,z]
 }
 // Depth of the face at a given spot, so that lips and brows lie on the skin.
 const faceDepth=female=>once('depth'+female,()=>{
  const S=[];for(let j=4;j<M-4;j++)for(let i=N*.25|0;i<=N*.75;i++)S.push(headPoint(female,i,j));
  return (x,y)=>{
   let sum=0,w=0;
   for(const p of S){const d=(p[0]-x)**2+(p[1]-y)**2;if(d>.00012)continue;const k=1/(d+1e-7);sum+=k*p[2];w+=k}
   return w?sum/w:.08
  }
 });
 const EYE=[.0325,.1055,.0712];
 // A second skin over the head, thick where rule() says hair grows and hidden below the skin elsewhere.
 function shell(S,female,color,rule){
  const p=[],f=[],c=new Q.Vector3(0,.118,-.006),v=new Q.Vector3();
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
   const [x,y,z]=headPoint(female,i,j),a=(i/N-.5)*2*PI,h=rule(a,y,x,z);
   v.set(x,y,z).sub(c).normalize();
   p.push(x+v.x*h,y+v.y*h,z+v.z*h);
   if(i&&j){const k=j*(N+1)+i;f.push(k-N-2,k-N-1,k,k-N-2,k,k-1)}
  }
  S.add(p,f,color)
 }
 const grown=(y,line,thick,soft=.011)=>-.005+(thick+.005)*ease(line-soft*.35,line+soft,y);
 // Loose hair: a closed curtain that wraps the back of the head from temple to temple.
 function curtain(S,color,{end,wide=1,wave=0,curl=0,inward=0,from=.196}){
  const n=64,m=34,p=[],f=[],open=1.02;
  for(let j=0;j<=m;j++){
   const t=j/m,y=mix(from,end,t),fall=ease(.11,.0,y),tip=ease(.9,1,t);
   for(let i=0;i<n;i++){
    // Half of the ring runs along the outside, the other half returns underneath.
    const out=i<n/2,u=out?i/(n/2-1):1-(i-n/2)/(n/2-1),a=PI-(u-.5)*2*(PI-open);
    const lock=Math.sin(a*17+t*2.2)*.0011+Math.sin(a*31)*.0007+wave*Math.sin(t*15+a*3)*.0048+curl*(Math.sin(t*31+a*9)*Math.sin(a*13+t*7))*.0082;
    const edge=Math.sin(u*PI)**.35,cap=ease(0,.18,t),thick=.017*edge*(1-tip*.75);
    const W=(.0815+cap*.0115+fall*.004-inward*ease(.045,-.02,y)*.016)*wide,D=.1045+cap*.011-fall*.016-inward*ease(.045,-.02,y)*.013;
    const r=out?1:1-thick/.09;
    p.push((W*r+(out?lock:0))*Math.sin(a),y+(out?0:.004)*tip+Math.sin(a*9)*.0045*tip,(D*r+(out?lock:0))*Math.cos(a)*(Math.cos(a)>0?.62:1)-.006);
    if(j){const b=j*n+i,k=j*n+(i+1)%n;f.push(b-n,k,k-n,b-n,b,k)}
   }
  }
  const b=p.length/3-n;p.push(0,0,0);let sx=0,sy=0,sz=0;
  for(let i=0;i<n/2;i++){const k=b+i,l=b+n-1-i;if(i){f.push(k-1,l,k,k-1,l+1,l)}}
  p.length-=3;
  S.add(p,f,color)
 }
 const strands=(base,amount=.16)=>{
  const b=rgb(base),hi=b.clone().lerp(rgb('#a98362'),amount),lo=b.clone().multiplyScalar(.72);
  return (x,y,z)=>{const k=.5+.5*Math.sin(Math.atan2(x,z)*43+Math.sin(y*31)*1.4);return b.clone().lerp(k>.5?hi:lo,Math.abs(k-.5)*.95)}
 };
 function makeHead(look,female,tone,shadeOfHair){
  const S=Sculpt(),has=c=>look.slice(1).includes(c),type=look[0],skin=rgb(tone);
  const hair=has('y')?'#8b8782':has('f')?(female?'#a9764c':'#a87c50'):shadeOfHair,ink=strands(hair,has('y')?.3:.16);
  const blush=skin.clone().lerp(rgb('#d8685a'),female?.33:.2),warm=skin.clone().lerp(rgb('#c9705c'),.23),under=skin.clone().lerp(rgb('#9a6a54'),.35);
  const stubble=skin.clone().lerp(rgb(has('y')?'#77716c':'#3d332e'),.42);
  const beardZone=(x,y,z)=>{
   const q=Math.abs(x),cheek=.036+.052*ease(.028,.068,q)+.012*bump(q,0,.0,0,.022,1);
   const mouth=1-clamp(bump(x,y,0,.0465,.0235,.0078)*1.6);
   return ease(cheek+.009,cheek-.004,y)*mouth*ease(-.028,-.004,z)
  };
  // Skin
  {
   const p=[],f=[];
   for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){p.push(...headPoint(female,i,j));if(i&&j){const k=j*(N+1)+i;f.push(k-N-2,k-N-1,k,k-N-2,k,k-1)}}
   S.add(p,f,(x,y,z)=>{
    const q=Math.abs(x),c=skin.clone();
    if(z<.02&&type!=='r')c.lerp(rgb(hair),ease(.0,-.03,z)*ease(.05,.07,y));
    if(z<0)return c;
    c.lerp(blush,.62*bump(q,y,.043,.074,.017,.013)).lerp(warm,.5*bump(x,y,0,.075,.014,.009));
    c.lerp(under,.42*bump(q,y,.032,.0945,.014,.0045)+.32*bump(q,y,.0125,.0675,.006,.0035)+.3*bump(x,y,0,.034,.016,.004));
    if(has('t')||has('d'))c.lerp(stubble,(has('d')?1:.72)*beardZone(x,y,z));
    else if(!female)c.lerp(stubble,.12*beardZone(x,y,z));
    return c
   })
  }
  const covered=type==='r',long='lwk'.includes(type);
  // Ears
  if(!covered)for(const s of [-1,1]){
   S.ball(skin.clone().lerp(rgb('#d67f68'),.16),s*.0805,.0985,-.008,.0085,.0265,.0165,-s*.16,-.12);
   S.ball(under,s*.0868,.1005,-.0055,.0036,.0165,.0088,-s*.16,-.12);
   if(female&&!long)S.ball('#e2b84f',s*.0855,.071,-.002,.0042,.0042,.0042)
  }
  // Hair
  const line=(a,y,peak=.178)=>{ // height of the hairline around the head
   const d=Math.abs(a);
   return d<.62?peak-.010*(d/.62)**2:d<1.32?mix(peak-.010,female?.118:.108,ease(.62,1.25,d)):d<1.72?(female?.112:.128):mix(.128,female?.04:.047,ease(1.72,2.25,d))
  };
  if(covered){
   // A loose ikat scarf over parted hair, with the ends hanging to the shoulders.
   const red=rgb('#8c2f43'),ivory=rgb('#ead9c4'),deepRed=rgb('#5f1f33');
   const print=(x,y,z)=>{const u=Math.atan2(x,z)*7+Math.sin(y*70)*.35,k=Math.sin(u);return red.clone().lerp(k>0?ivory:deepRed,.8*ease(.45,.8,Math.abs(k))*(k>0?1:.7))};
   shell(S,true,ink,(a,y,x,z)=>{
    const d=Math.abs(a),L=line(a,y,.186)-.03*ease(.16,.62,d)*ease(1.3,.6,d);
    return grown(y,L,.013,.012)-.005*Math.exp(-((x/.0045)**2))*ease(.17,.2,y)*ease(-.03,.02,z)
   });
   shell(S,true,print,(a,y,x,z)=>-.006+.0275*ease(.030,.012,z+Math.max(0,.2-y)*.12)*ease(.02,.05,y));
   curtain(S,print,{end:-.10,wide:1.14,from:.12});
   for(const s of [-1,1]){S.ball(skin,s*.0805,.0985,-.008,.0085,.0265,.0165,-s*.16,-.12);S.ball('#e2b84f',s*.0865,.066,-.002,.0045,.0075,.0045)}
  }else if(!female){
   const curly=type==='c',top=curly?.026:.0215,side=curly?.013:.0068;
   shell(S,false,ink,(a,y,x,z)=>{
    const L=line(a,y),up=ease(.135,.192,y),part=.0035*Math.sin(a*1.3+.9)*up;
    let h=grown(y,L+(curly?.004*Math.sin(a*13):.0018*Math.sin(a*23)),mix(side,top,up),up>.4?.013:.02);
    if(h>0){
     h+=part+(curly?.0062*Math.sin(x*190+y*60)*Math.sin(z*175-y*90)*ease(0,.01,h):.0016*Math.sin(a*37+y*70)*ease(0,.008,h));
     if(!curly)h+=.0068*bump(a,y,-.25,.193,.75,.022)
    }
    return h
   });
   if(has('d'))shell(S,false,ink,(a,y,x,z)=>-.005+.0118*beardZone(x,y,z)+.0007*Math.sin(x*400)*Math.sin(y*300));
   if(has('d'))for(const s of [-1,1])S.tube(ink,[[s*.0015,.0605,.0965],[s*.013,.0585,.0945],[s*.0265,.049,.0845]],.0042,8,12)
  }else{
   const fringe=has('h'),bun=type==='u',curl=type==='k';
   shell(S,true,ink,(a,y,x,z)=>{
    const d=Math.abs(a),centre=fringe?.137+.006*Math.sin(a*19):line(a,y,bun?.183:.186)-(bun?0:.03*ease(.16,.62,d)*ease(1.3,.6,d));
    const L=fringe&&d<.72?centre:line(a,y,.182)<centre?Math.max(centre,0):Math.min(centre,line(a,y,.186));
    const up=ease(.12,.2,y);
    let h=grown(y,L,mix(bun?.0085:.0125,bun?.0145:.0195,up),.012);
    if(h>0){
     h-=.0055*Math.exp(-(((x-.012)/.0045)**2))*ease(.17,.2,y)*ease(-.03,.02,z)*(fringe?0:1);
     h+=.0011*Math.sin(a*41+y*40)*ease(0,.008,h)+(curl?.004*Math.sin(a*17+y*110)*Math.sin(y*150)*ease(0,.01,h):0)
    }
    return h
   });
   if(long)curtain(S,ink,{end:type==='l'?-.135:-.12,wave:type==='w'?1:0,curl:curl?1:0,wide:curl?1.13:type==='w'?1.06:1});
   if(type==='b')curtain(S,ink,{end:-.012,inward:1,wide:1.05});
   if(bun){
    if(has('o')){S.ball(ink,0,.150,-.128,.040,.040,.032)}
    else{S.ball(ink,0,.243,-.052,.041,.034,.039,.1);S.ball(ink,.012,.255,-.056,.026,.024,.026,.5);S.tube('#7b9d2f',[[-.030,.222,-.040],[0,.219,-.022],[.030,.222,-.040],[0,.226,-.078],[-.030,.222,-.040]],.0045,8,24)}
   }
   if(has('o')){ // the doppi, a square embroidered cap
    const night=rgb('#1e2430'),pearl=rgb('#f3eee2');
    S.loft((x,y,z)=>{const u=Math.atan2(x,z)*8,k=Math.abs(Math.sin(u));return y<.196?(Math.sin(u*3)>.2?pearl:night):k>.8&&y<.232?pearl:night},[[.18,.0925,.108,-.008],[.186,.0945,.110,-.008],[.198,.0935,.109,-.008],[.215,.0915,.106,-.008],[.222,.090,.104,-.008],[.229,.0885,.102,-.008],[.236,.087,.1,-.008],[.243,.078,.089,-.008],[.247,.03,.03,-.008],[.2475,0,0,-.008]],200)
   }
  }
  // Glasses
  const D=faceDepth(female);
  if(has('g')){
   for(const s of [-1,1]){
    const ring=[];for(let i=0;i<=20;i++){const t=i/20*2*PI;ring.push([s*.0325+.0232*Math.sign(Math.cos(t))*Math.abs(Math.cos(t))**.85,.1045+.0188*Math.sign(Math.sin(t))*Math.abs(Math.sin(t))**.85,.0945-.10*Math.max(0,Math.abs(.0325+s*s*.0232*Math.cos(t)*1)-.03)])}
    S.tube('#23252a',ring,.0016,8,46);
    S.tube('#23252a',[[s*.0555,.110,.0915],[s*.0745,.111,.068],[s*.0815,.110,.012],[s*.083,.104,-.012]],.0016,8,16)
   }
   S.tube('#23252a',[[-.0105,.1075,.0955],[0,.1105,.0985],[.0105,.1075,.0955]],.0015,8,10)
  }
  return S.done()
 }
 // Eyes. Whites, iris, pupil and a small light for life.
 const eyeball=kind=>once('eye'+kind,()=>{
  const S=Sculpt(),iris=['#4a2f1e','#5a3a22','#38261b','#5b6b52'][kind];
  for(const s of [-1,1]){
   const [x,y,z]=[EYE[0]*s,EYE[1],EYE[2]];
   S.ball('#f7f3ee',x,y,z,.0174,.0164,.0143);
   const disc=(r,c,lift,dx=0,dy=0)=>{
    const p=[],f=[],n=26;p.push(x+dx,y+dy,z+.0143+lift);
    for(let i=0;i<n;i++){const t=i/n*2*PI,u=dx+r*Math.cos(t),v=dy+r*Math.sin(t);p.push(x+u,y+v,z+.0143*Math.sqrt(Math.max(0,1-(u/.0174)**2-(v/.0164)**2))+lift);f.push(0,1+i,1+(i+1)%n)}
    S.add(p,f,c)
   };
   disc(.0088,'#22170f',.0003);disc(.0079,iris,.0005);disc(.0043,'#0c0908',.0007);disc(.0021,'#ffffff',.0009,.0028,.0032)
  }
  return S.done()
 });
 // Both lids turn about the line through the two eyes. Angle 0 is the open eye.
 function lids(female,tone,upper){
  return once('lid'+female+tone+upper,()=>{
   const S=Sculpt(),skin=rgb(tone).lerp(rgb('#a8705c'),upper?.16:.06);
   for(const s of [-1,1]){
    const p=[],f=[],n=22,m=8,a0=upper?-.45:.58,a1=upper?-1.75:1.6;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
     // Rotation j about X, lune i from corner to corner; the corners pull in to an almond.
     const u=i/n*PI,x=-Math.cos(u),tilt=(upper?.10:.05)*x*s,b=mix(a0-(upper?.13*Math.sin(u):-.02*Math.sin(u))-tilt,a1,j/m),r=Math.sin(u);
     p.push(s*EYE[0]+x*.0192,-Math.sin(b)*r*.0177,Math.cos(b)*r*.0159);
     if(i&&j){const k=j*(n+1)+i;upper?f.push(k-n-2,k-n-1,k,k-n-2,k,k-1):f.push(k-n-2,k,k-n-1,k-n-2,k-1,k)}
    }
    S.add(p,f,skin);
    if(upper){
     const lash=[];for(let i=1;i<n;i++)lash.push([p[i*3],p[i*3+1],p[i*3+2]+.0004]);
     if(female)lash[s>0?'push':'unshift']([s*(EYE[0]+.0218),.0052,.0015]);
     S.tube('#1d1512',lash,female?.00125:.0008,6,40)
    }
   }
   return S.done()
  })
 }
 // Brows and mouth. Moods: calm, happy, unsure, cross.
 function expression(female,mood,ink,tone,talk){
  return once(['mood',female,mood,ink,tone,talk].join(),()=>{
   const S=Sculpt(),D=faceDepth(female),M={calm:[.0052,.0008,-.02],happy:[.0095,.0032,-.05],unsure:[-.0028,.0022,.20],cross:[-.0045,-.0028,-.26]}[mood];
   const [smile,lift,tilt]=M,dark=rgb(ink).lerp(rgb('#17100d'),.25);
   for(const s of [-1,1]){
    const n=16,p=[],f=[],tall=female?.0021:.0034;
    for(let i=0;i<=n;i++){
     const t=i/n,x=.0135+t*.036,arch=(female?.0058:.0042)*Math.sin(t*PI*.86),y=.1268+lift+arch-(t-.45)*tilt*.036-(t>.7?(t-.7)*.012:0),h=tall*(.55+.75*Math.sin(Math.min(1,t*1.9)*PI*.5))*(1-t*.78);
     const z=D(x,y)+.0011;
     p.push(s*x,y+h,z-.0008,s*x,y,z+.0014,s*x,y-h,z-.0004);
     if(i){const b=i*3;for(const k of [0,1])s>0?f.push(b-3+k,b-2+k,b+1+k,b-3+k,b+1+k,b+k):f.push(b-3+k,b+1+k,b-2+k,b-3+k,b+k,b+1+k)}
    }
    S.add(p,f,dark)
   }
   const lip=rgb(tone).lerp(rgb(female?'#b8434c':'#a85a50'),female?.62:.42),inner=rgb('#4d211f');
   const wide=(female?.0225:.0245)+Math.max(0,smile)*.35,y0=.0465,curve=x=>smile*((x/wide)**2)-.0005;
   const top=x=>{const t=Math.abs(x)/wide;return (female?.0052:.0042)*(1-t**2.2)-.0013*Math.exp(-((x/.004)**2))};
   const low=x=>(female?.0068:.0056)*(1-(Math.abs(x)/wide)**2.4);
   const gap=talk?x=>.0052*(1-(x/wide)**2):()=>0;
   const band=(from,to,c,puff,n=26)=>{
    const p=[],f=[];
    for(let i=0;i<=n;i++){
     const x=(i/n*2-1)*wide,a=from(x),b=to(x);
     for(let j=0;j<=5;j++){const y=mix(a,b,j/5);p.push(x,y,D(x,y0)+.0007+puff*Math.sin(j/5*PI)*(1-(x/wide)**2)-.012*(x*x)/.02)}
     if(i)for(let j=0;j<5;j++){const b=i*6+j;f.push(b-6,b-5,b,b,b-5,b+1)}
    }
    // the bands run downwards, so the winding above faces the viewer when a>b
    if(from(0)>to(0))for(let i=0;i<f.length;i+=3)[f[i],f[i+1]]=[f[i+1],f[i]];
    S.add(p,f,c)
   };
   const seam=x=>y0+curve(x);
   band(x=>seam(x)+top(x)+gap(x)*.25,x=>seam(x)+gap(x)*.25,lip,.0021);
   band(x=>seam(x)-gap(x),x=>seam(x)-gap(x)-low(x),lip.clone().lerp(rgb('#ffffff'),.07),.0032);
   if(talk){band(x=>seam(x)+gap(x)*.25,x=>seam(x)-gap(x),inner,-.0004);band(x=>seam(x)+gap(x)*.25,x=>seam(x)-gap(x)*.12,'#f4efe8',.0002)}
   else{const s=[];for(let i=0;i<=14;i++){const x=(i/7-1)*wide*1.03,y=seam(x);s.push([x,y,D(x,y0)+.0011-.012*(x*x)/.02])}S.tube(inner,s,.00072,6,34)}
   return S.done()
  })
 }

 // ---- CLOTHES. The jacket is one closed form from hip to neck with sloping shoulders.
 const TORSO={
  m:[[-.125,.177,.121,0],[-.06,.176,.121],[0,.166,.115],[.06,.158,.108],[.13,.163,.110],[.21,.176,.117,.003],[.28,.186,.117,.004],[.335,.187,.108,.002],[.372,.171,.094,-.002],[.398,.137,.081,-.006],[.418,.098,.070,-.008],[.436,.069,.063,-.008],[.447,.063,.060,-.008]],
  f:[[-.125,.172,.121,0],[-.06,.168,.118],[0,.150,.107],[.06,.137,.098],[.13,.142,.102,.003],[.20,.153,.116,.011],[.25,.159,.121,.013],[.30,.163,.110,.008],[.345,.160,.096,.002],[.375,.143,.083,-.003],[.4,.112,.071,-.007],[.419,.078,.062,-.008],[.436,.058,.055,-.008],[.447,.053,.052,-.008]]
 };
 const smooth=rows=>{ // extra rings, so that light rolls over the cloth
  const out=[],at=(i,k)=>rows[clamp(i,0,rows.length-1)][k]||0;
  for(let i=0;i<rows.length-1;i++)for(let s=0;s<4;s++){
   const u=s/4;out.push([0,1,2,3].map(k=>{const a=at(i-1,k),b=at(i,k),c=at(i+1,k),d=at(i+2,k);return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u)}))
  }
  out.push([0,1,2,3].map(k=>at(rows.length-1,k)));return out
 };
 const chest=rows=>(x,y)=>{
  let i=rows.findIndex(r=>r[0]>=y);i=clamp(i<0?rows.length-1:i,1,rows.length-1);
  const a=rows[i-1],b=rows[i],t=clamp((y-a[0])/(b[0]-a[0])),w=mix(a[1],b[1],t),d=mix(a[2],b[2],t),z=mix(a[3]||0,b[3]||0,t);
  return z+d*Math.sqrt(Math.max(.02,1-(x/w)**2))
 };
 // Outfits: jacket, hoodie, shirt, knit. Colours stay quiet, with IT-Park green on the staff badge.
 const COATS=['#2d3f56','#4a4f57','#5b4a42','#33524c','#3f4a63','#6a5247','#2b3138','#57606b'];
 const COATSF=['#2f4058','#7a3b47','#3d5a50','#8b7460','#4b4660','#5c6f83','#2d3036','#a08a72'];
 const KNITS=['#7f8fa0','#8f9a78','#a3705a','#58606e','#b39a72','#6e5a72','#4f7a78','#c0a99a'];
 const TROUSERS=['#23272f','#2f343c','#3a3632','#262d3c'];
 function outfit(id,female,kind){
  if(kind!=='case'&&kind!=='return')return 'jacket';
  if(id>27)return id%5===3?'knit':'jacket';
  return female?['jacket','knit','shirt','knit'][id%4]:['hoodie','shirt','jacket','knit'][id%4]
 }
 function torso(id,female,kind,style){
  const wear=style.wear||outfit(id,female,kind);
  return once(['torso',style.cloth,style.pin,id%8,female,wear,kind==='employee'||kind==='desk'||kind==='developer',wear==='jacket'&&!female&&!style.cloth&&id%3===0].join(),()=>{
   const S=Sculpt(),rows=smooth(TORSO[female?'f':'m']),Z=chest(rows);
   const base=style.cloth||(wear==='jacket'?(female?COATSF:COATS)[id%8]:wear==='shirt'?['#dfe6ec','#c9d6e3','#e9e3d8','#d5dcd0'][id%4]:KNITS[id%8]);
   const c=rgb(base),lite=c.clone().lerp(rgb('#ffffff'),.035),deep=c.clone().multiplyScalar(.72);
   const knit=wear==='knit';
   S.loft((x,y,z)=>{const k=wear==='jacket'&&y>.417&&z>.028?rgb('#eceef0'):c.clone();if(knit)k.lerp(deep,.16*(.5+.5*Math.sin(Math.atan2(x,z)*60)));if(y<-.095&&(knit||wear==='hoodie'))k.lerp(deep,.4);return k},rows,44);
   const n=female?.053:.063;
   if(wear==='jacket'){
    const blouse=female?['#f4eee6','#efe6ea','#e8eef2','#f6f1e4'][id%4]:'#f3f5f7',v=female?.235:.215;
    // The opening, the shirt and the collar. Points run from the neck down.
    S.patch(blouse,[[-n*1.02,.436],[n*1.02,.436],[.003,v-.02],[-.003,v-.02]],Z,.003,18);
    for(const s of [-1,1]){
     S.patch(lite,[[s*n*.92,.442],[s*(n+.036),.405],[s*(n+.030),.335],[s*n*.62,.345]],Z,.0085,12);
     S.patch(lite,[[s*n*.62,.350],[s*(n+.034),.326],[s*.034,v+.01],[s*.002,v-.026]],Z,.0085,12);
     if(!female||id%2)S.patch('#ffffff',[[s*.004,.424],[s*n*.93,.45],[s*n*.98,.418],[s*.027,.386]],Z,.0125,10);
     S.patch(deep,[[s*.066,.022],[s*.122,.028],[s*.122,.016],[s*.066,.010]],Z,.0035,8)
    }
    S.patch(deep,[[-.0015,v-.03],[.0015,v-.03],[.004,-.122],[.001,-.122]],Z,.003,16);
    for(const y of [v-.058,v-.135])S.ball('#1a1c20',.013,y,Z(.013,y)+.004,.0062,.0062,.003);
    if(style.pin==='badge')S.ball('#d9a94e',.098,.335,Z(.098,.335)+.011,.0085,.0085,.004);
    if(style.pin==='square')S.patch('#c9d3ec',[[.082,.262],[.112,.284],[.122,.250],[.088,.246]],Z,.006,6);
    if(!female&&!style.cloth&&id%3===0){
     const tie=['#7a2434','#27466b','#3e6a3d','#57406b'][id%4];
     S.patch(tie,[[-.013,.424],[.013,.424],[.009,.398],[-.009,.398]],Z,.0135,6);
     S.patch(tie,[[-.009,.399],[.009,.399],[.017,v+.012],[-.017,v+.012]],Z,.0125,10);
     S.patch(tie,[[-.017,v+.013],[.017,v+.013],[.001,v-.012],[-.001,v-.012]],Z,.0125,6)
    }
    if(female&&!(id%2))S.tube('#d9b65a',[[-.047,.424,Z(-.047,.424)+.006],[0,.374,Z(0,.374)+.007],[.047,.424,Z(.047,.424)+.006]],.0016,7,24)
   }else if(wear==='shirt'){
    for(const s of [-1,1]){
     S.patch(lite,[[s*.003,.418],[s*n*.95,.452],[s*(n+.012),.408],[s*.036,.372]],Z,.011,10);
    }
    S.patch(lite,[[-.012,.41],[.012,.41],[.012,-.12],[-.012,-.12]],Z,.0035,26);
    for(let i=0;i<6;i++)S.ball('#f7f7f5',0,.35-i*.072,Z(0,.35-i*.072)+.005,.0046,.0046,.0022);
    S.patch(c.clone().multiplyScalar(.9),[[.045,.255],[.105,.255],[.105,.18],[.045,.18]],Z,.0035,8)
   }else if(wear==='hoodie'){
    S.loft(deep,[[.392,.088,.078,-.012],[.415,.096,.092,-.016],[.44,.092,.092,-.022],[.456,.078,.077,-.022],[.45,.064,.062,-.016]],40);
    S.ball(c,0,.385,-.083,.092,.072,.042);
    for(const s of [-1,1])S.tube('#e9ebec',[[s*.026,.413,Z(.026,.413)+.012],[s*.029,.35,Z(.029,.35)+.007],[s*.027,.275,Z(.027,.275)+.006]],.0028,7,16);
    S.patch(deep,[[-.082,.075],[.082,.075],[.108,-.03],[-.108,-.03]],Z,.004,14)
   }else{
    S.loft(deep,[[.425,n+.012,n+.004,-.008],[.445,n+.008,n+.002,-.008],[.463,n+.002,n-.004,-.008],[.46,n-.006,n-.01,-.008]],40)
   }
   if(kind==='employee'||kind==='desk'||kind==='developer'){
    const x=-.098,y=.232;
    for(const sx of [-.058,.05])S.tube('#6fa52c',[[sx,.445,Z(sx,.445)+.004],[(sx+x)/2+.006,.36,Z((sx+x)/2+.006,.36)+.009],[x+(sx<0?-.012:.012),y+.03,Z(x,y+.03)+.0125]],.0034,6,14);
    S.ball('#9aa1a6',x,y+.03,Z(x,y+.03)+.014,.006,.006,.004);
    S.patch('#ffffff',[[x-.034,y+.024],[x+.034,y+.024],[x+.034,y-.024],[x-.034,y-.024]],Z,.012,6);
    S.patch('#7bb52f',[[x-.034,y+.024],[x+.034,y+.024],[x+.034,y+.010],[x-.034,y+.010]],Z,.0128,6);
    S.patch('#c9b19a',[[x-.029,y+.006],[x-.012,y+.006],[x-.012,y-.016],[x-.029,y-.016]],Z,.0129,4);
    S.patch('#59636a',[[x-.008,y-.001],[x+.026,y-.001],[x+.026,y-.005],[x-.008,y-.005]],Z,.0128,4);
    S.patch('#a6aeb3',[[x-.026,y-.010],[x+.022,y-.010],[x+.022,y-.013],[x-.026,y-.013]],Z,.0128,4)
   }
   return S.done()
  })
 }
 function sleeve(id,female,kind,part,tone,s,style){
  const wear=style.wear||outfit(id,female,kind);
  return once(['arm',style.cloth,id%8,female,wear,kind==='case'||kind==='return',part,tone,s].join(),()=>{
   const S=Sculpt(),base=style.cloth||(wear==='jacket'?(female?COATSF:COATS)[id%8]:wear==='shirt'?['#dfe6ec','#c9d6e3','#e9e3d8','#d5dcd0'][id%4]:KNITS[id%8]);
   const k=female?.88:1,cuff=wear==='jacket'?'#f3f5f7':rgb(base).multiplyScalar(.74);
   if(part==='up'){
    S.loft(base,smooth([[-.300,.038*k,.042*k],[-.24,.042*k,.046*k],[-.15,.047*k,.051*k],[-.07,.050*k,.055*k],[-.01,.050*k,.057*k,0,-s*.003],[.022,.043*k,.051*k,0,-s*.009],[.043,.029*k,.036*k,0,-s*.017],[.053,.001,.001,0,-s*.024]].map(r=>[...r])).map((r,i,a)=>r),26);
    S.ball(base,0,-.295,0,.0385*k,.038,.0425*k);
    return S.done()
   }
   S.loft(base,smooth([[-.238,.030*k,.033*k],[-.2,.0335*k,.0365*k],[-.1,.0385*k,.042*k],[0,.0385*k,.0425*k]]),26);
   S.loft(cuff,[[-.249,.0285*k,.0315*k],[-.247,.0305*k,.0335*k],[-.231,.0310*k,.034*k]],26);
   // Hand: palm, four fingers that curl a little, and a thumb towards the front.
   const skin=rgb(tone),f=female?.88:1,m=new Q.Matrix4();
   S.loft(skin,[[-.262,.017*f,.024*f],[-.245,.019*f,.024*f],[-.235,.018*f,.022*f]],18);
   S.ball(skin,-s*.001,-.288,.001,.0135*f,.037*f,.0305*f);
   for(let j=0;j<4;j++){
    const z=(.0215-j*.0142)*f,l=[.056,.062,.058,.047][j]*f;
    S.tube(skin,[[0,-.308,z],[-s*.003,-.308-l*.5,z],[-s*.012,-.308-l*.97,z*.96]],.0068*f,9,10);
    S.ball(skin,-s*.012,-.308-l*.97,z*.96,.0068*f,.0072*f,.0068*f)
   }
   S.tube(skin,[[-s*.004,-.270,.022*f],[-s*.010,-.291,.037*f],[-s*.014,-.316,.041*f]],.0076*f,9,10);
   S.ball(skin,-s*.014,-.316,.041*f,.0076*f,.008*f,.0076*f);
   return S.done()
  })
 }
 const legs=(id,female,part)=>once(['leg',id%4,female,part].join(),()=>{
  const S=Sculpt(),c=TROUSERS[id%4],k=female?.94:1;
  if(part==='hip')S.loft(c,smooth([[.822,.075,.07],[.845,.142*k+.006,.095],[.885,.163*k+.006,.110],[.93,.163*k+.003,.109],[.965,.155*k,.102]]),36);
  if(part==='thigh'){S.loft(c,smooth([[-.424,.054*k,.060*k],[-.33,.060*k,.067*k],[-.18,.071*k,.080*k],[-.06,.075*k,.086*k],[-.01,.064*k,.078*k],[.025,.035*k,.05*k]]),28);S.ball(c,0,-.424,0,.0555*k,.05,.061*k)}
  if(part==='shin')S.loft(c,smooth([[-.392,.048*k,.056*k,.004],[-.3,.047*k,.054*k,.0],[-.17,.053*k,.061*k,-.006],[-.05,.054*k,.060*k,-.001],[0,.054*k,.060*k]]),28);
  if(part==='foot'){
   const shoe=female?'#2a2325':id%2?'#2b1f19':'#1b1c20';
   S.loft(shoe,smooth([[-.080,.045*k,.128*k,.052],[-.062,.046*k,.130*k,.052],[-.040,.043*k,.112*k,.042],[-.015,.040*k,.074*k,.018],[.012,.038*k,.050*k,.004],[.03,.036*k,.046*k,.002]]),30);
   S.loft('#111214',[[-.088,.046*k,.130*k,.052],[-.086,.048*k,.133*k,.052],[-.077,.048*k,.133*k,.052],[-.075,.045*k,.129*k,.052]],30)
  }
  return S.done()
 });

 const group=(p,x=0,y=0,z=0)=>{const o=new Q.Group();o.position.set(x,y,z);p.add(o);return o};
 const put=(p,g,m)=>{const o=new Q.Mesh(g,m);p.add(o);return o};
 function lookFor(id,female){
  const own=LOOKS[id];
  if(own&&WOMEN.includes(own[0])===female)return own;
  const fit=LOOKS.filter(l=>WOMEN.includes(l[0])===female&&l[0]!=='r');
  return fit[(id*7+3)%fit.length]
 }
 // style is only for named characters and the player: {look, cloth, wear, pin, hair, tone}
 function human(id,female,kind,style={}){
  const look=style.look||lookFor(id,female),tone=style.tone||(look[0]==='k'?'#d6a079':SKINS[(id*3)%5]),shade=style.hair||HAIR[id%4];
  const root=new Q.Group(),body=group(root),upper=group(body,0,.96,0);
  const size=(female?.965:1.03)+((id%7)-3)*.0065;root.scale.setScalar(size);
  put(body,legs(id,female,'hip'),clothMat);
  put(upper,torso(id,female,kind,style),clothMat);
  put(upper,once('neck'+female+tone,()=>Sculpt().loft(rgb(tone).lerp(rgb('#b0755a'),.12),[[.395,female?.058:.068,.058,-.006],[.43,female?.046:.055,female?.049:.056,-.008],[.47,female?.0425:.052,female?.046:.054,-.008],[.52,female?.043:.053,female?.047:.055,-.010]],28).done()),skinMat);
  const head=group(upper,0,.487,.004);head.scale.setScalar(female?1.0:1.01);
  put(head,once(['head',look,female,tone,shade].join(),()=>makeHead(look,female,tone,shade)),skinMat);
  const eyes=put(head,eyeball(look.includes('f')?3:id%3),eyeMat),lenses=[];
  const lid=put(head,lids(female,tone,true),skinMat),low=put(head,lids(female,tone,false),skinMat);
  for(const o of [lid,low])o.position.set(0,EYE[1],EYE[2]);
  if(look.slice(1).includes('g'))for(const s of [-1,1]){const l=put(head,once('lens',()=>new Q.CircleGeometry(.0205,24)),look.includes('x')?darkLens:look.includes('a')?tintLens:lensMat);l.position.set(s*.0325,.1045,.0935);l.scale.y=.86;lenses.push(l)}
  const brow=look.slice(1).includes('y')?'#6d6863':look.includes('f')?'#8a6240':shade,face=put(head,expression(female,'calm',brow,tone,false),lipMat);
  const arms=[],leg2=[];
  for(const s of [-1,1]){
   const a=group(upper,s*(female?.149:.171),.327,-.002);a.rotation.z=a.userData.z=s*(female?.085:.10);
   put(a,sleeve(id,female,kind,'up',tone,s,style),clothMat);
   const elbow=group(a,0,-.295,0);put(elbow,sleeve(id,female,kind,'low',tone,s,style),clothMat);
   arms.push({a,elbow,s});
   const leg=group(body,s*(female?.080:.086),.914,0);put(leg,legs(id,female,'thigh'),clothMat);
   const knee=group(leg,0,-.424,0);put(knee,legs(id,female,'shin'),clothMat);
   const foot=group(knee,0,-.402,0);put(foot,legs(id,female,'foot'),clothMat);
   leg2.push({leg,knee,foot,s})
  }
  let mood='calm',open=false;
  const set=()=>{face.geometry=expression(female,mood,brow,tone,open)};
  return {root,body,head,legs:leg2,arms,upper,kind,phase:id*1.38,stride:0,weight:0,act:0,pose:'',details:[eyes,lid,low,face,...lenses],
   blink(k){lid.rotation.x=k*1.02;low.rotation.x=-k*.12},
   speak(on){if(on!==open){open=on;set()}},
   feel(m){if(m!==mood){mood=m;set()}}}
 }
 // Solve the two leg segments from ankle targets. During stance the foot
 // travels backwards in body space by the amount the walker advances.
 // pose: 'cheer' arms up, 'cross' arms folded, 'low' head down, 'phone', 'watch', 'hands' (hands together),
 // 'sit', 'sitphone', 'sitwatch' (the chair is part of the figure).
 function chair(o){
  if(o.chair)return o.chair;
  const c=o.chair=group(o.root),box=(w,h,d,x,y,z,k)=>{const m=put(c,new Q.BoxGeometry(w,h,d),new Q.MeshStandardMaterial({color:k,roughness:.85}));m.position.set(x,y,z)};
  box(.62,.17,.56,0,.36,-.06,'#86a83a');box(.62,.42,.13,0,.62,-.36,'#7d9e34');
  for(const s of [-1,1]){box(.1,.36,.6,s*.33,.42,-.08,'#769631');box(.05,.2,.05,s*.27,.13,.16,'#8a6a45');box(.05,.2,.05,s*.27,.13,-.33,'#8a6a45')}
  return c
 }
 function phone(o){
  if(o.phone)return o.phone;
  const m=o.phone=put(o.arms[1].elbow,new Q.BoxGeometry(.068,.135,.012),new Q.MeshStandardMaterial({color:'#20262b',roughness:.35}));
  m.position.set(0,-.30,.045);m.rotation.x=-.35;return m
 }
 function gait(o,dt,walking,talk=false,pose=''){
  const k=o.phase+=dt*1.49,scale=o.root.scale.x,pace=(o.speed||0)/scale;
  o.weight+=clamp((walking?1:0)-o.weight,-dt*4.2,dt*4.2);
  const strideLength=1.06,w=o.weight,cycle=o.stride=(o.stride+pace*dt/strideLength)%1;
  const angle=cycle*PI*2,swing=Math.sin(angle);
  const hip=.906-w*(.036+.015*Math.cos(2*angle));
  o.body.position.set(w*.022*swing,hip-.914,0);
  o.body.rotation.y=.055*w*Math.cos(angle);
  o.upper.rotation.y=-.135*w*Math.cos(angle)+.021*Math.sin(k);
  o.upper.rotation.z=-w*.041*swing+.009*Math.sin(k*.61);
  o.upper.rotation.x=w*.055;
  o.upper.position.y=.96+.003*Math.sin(k);
  o.head.rotation.x=-.035*w+.021*Math.sin(.68*k)+(talk?.036*Math.sin(3*k):0);
  o.head.rotation.y=-o.upper.rotation.y*.7+.056*Math.sin(.65*k);
  o.speak(talk&&Math.sin(k*6)>.1);
  o.blink(clamp(1-Math.abs((k%5.7)-3)*9,0,1));
  for(const {leg,knee,foot,s} of o.legs){
   const u=(cycle+(s<0?.5:0))%1,stance=.55,p=clamp((u-stance)/(1-stance),0,1);
   const reach=strideLength*stance*.5;
   const forward=w*(u<stance?reach-strideLength*u:reach*(2*p*p*(3-2*p)-1));
   const lift=.124*Math.sin(PI*p)*w;
   const height=hip-.088-lift,dist=clamp(Math.hypot(height,forward),.1,.82595);
   const thigh=.424,shin=.402;
   const bend=PI-Math.acos(clamp((thigh*thigh+shin*shin-dist*dist)/(2*thigh*shin),-1,1));
   leg.rotation.x=-Math.atan2(forward,height)-Math.asin(shin*Math.sin(bend)/dist);
   knee.rotation.x=bend;
   foot.rotation.x=-leg.rotation.x-bend+w*(.37*Math.sin(2*PI*p)-.09*Math.cos(angle)*s);
  }
  for(const {a,elbow,s} of o.arms){
   a.rotation.x=.095+s*w*.32*Math.cos(angle)+.026*Math.sin(k+s);
   elbow.rotation.x=-.195-w*(.18-.14*s*Math.cos(angle))-(talk&&s===1?.66+.34*Math.sin(k*1.7):0)
  }
  o.act+=clamp((pose&&!walking?1:0)-o.act,-dt*4,dt*4);if(pose)o.pose=pose;
  const sit=/^sit/.test(o.pose)&&o.act>0,call=/phone$/.test(o.pose)&&o.act>.35;
  if(sit||o.chair)chair(o).visible=sit&&o.act>.25;
  if(call||o.phone)phone(o).visible=call;
  if(o.act>0){
   const q=o.act*o.act*(3-2*o.act),to=(p,x,y,z)=>{p.rotation.x=mix(p.rotation.x,x,q);p.rotation.y=mix(0,y,q);p.rotation.z=mix(p.userData.z||0,z,q)};
   for(const {a,elbow,s} of o.arms){
    if(o.pose==='cheer'){to(a,-2.62+.16*Math.sin(k*7),0,s*.34);to(elbow,-.42,0,0)}
    else if(o.pose==='cross'){to(a,-.62,-s*.52,s*.12);to(elbow,-1.62,0,-s*.62)}
    else if(o.pose==='low'){to(a,.06,0,s*.05);to(elbow,-.12,0,0)}
    else if(/phone$/.test(o.pose)&&s===1){to(a,-.62+.02*Math.sin(k*2),-.32,.03);to(elbow,-1.5,0,-.18)}
    else if(/watch$/.test(o.pose)&&s===-1){to(a,-.78,.5,-.1);to(elbow,-1.42,0,.35)}
    else if(o.pose==='hands'){to(a,-.36,-s*.42,s*.05);to(elbow,-.92,0,-s*.42)}
    else if(sit){to(a,-.42,0,s*.1);to(elbow,-.72,0,-s*.16)}
   }
   if(/phone$/.test(o.pose)){o.head.rotation.x+=q*.34;o.head.rotation.y-=q*.12}
   if(/watch$/.test(o.pose)){const look=.5+.5*Math.sin(k*.9);o.head.rotation.x+=q*.36*look;o.head.rotation.y+=q*.28*look}
   if(sit){
    o.body.position.y=mix(o.body.position.y,-.43,q);o.body.position.z=-.1*q;
    for(const {leg,knee,foot,s} of o.legs){leg.rotation.x=mix(leg.rotation.x,-1.46+(s>0?.05*Math.sin(k*2.6):0),q);knee.rotation.x=mix(knee.rotation.x,1.42,q);foot.rotation.x=mix(foot.rotation.x,.04,q)}
   }
   if(o.pose==='cheer')o.body.position.y+=q*.055*Math.abs(Math.sin(k*4.4));
   if(o.pose==='cross')o.head.rotation.y+=q*.2*Math.sin(k*5.2);
   if(o.pose==='low')o.head.rotation.x+=q*.34
  }else for(const {a,elbow} of o.arms){a.rotation.y=elbow.rotation.y=elbow.rotation.z=0;a.rotation.z=a.userData.z}
 }
 return {human,gait,LOOKS}
};

// ---- The colleagues at the doors. The map, the story card and the 3D walk all show the same person.
const Crew=(()=>{
 const NAMES=['Umida','Aziz','Gulnoza','Boris','Nargiza','Sherzod','Maya','Amir','Nila','Farrukh','Zarina','Sanjar','Nilufar','Anvar','Zebo','Ali'];
 const SW=240,SH=400,shots={},cast=new Map();
 let folk,studio,broken=typeof THREE==='undefined',cost=0,frames=0;
 const people=()=>folk??=Folk(THREE);
 function who(f,room){
  const open=PLAN[f].map((r,i)=>r[1]||S.built[f]?.[i]?i:-1).filter(i=>i>=0),i=Math.max(0,open.indexOf(room));
  return {id:84+i,female:i%2===0,name:NAMES[i%16]}
 }
 function stage(){
  if(studio)return studio;
  const Q=THREE,engine=new Q.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}),scene=new Q.Scene();
  engine.setSize(SW,SH,false);
  const sky=new Q.HemisphereLight(0xfff9ee,0xcabfb6,1.7);scene.add(sky);
  const sun=new Q.DirectionalLight(0xffedd2,1.7);scene.add(sun);
  // on the map the light comes from the left like in the floor pictures, for a portrait from the front
  const light=(onMap)=>{sky.intensity=onMap?1.05:1.7;sun.intensity=onMap?2.7:1.7;onMap?sun.position.set(-4,4.2,2.6):sun.position.set(2,3,4)};light(false);
  // The map is drawn from 30 degrees above; 2.52 m of height fill the picture, the feet stand at 80.7 percent.
  const map=new Q.OrthographicCamera(-.756,.756,2.034,-.486,.1,20);map.position.set(0,5,8.66);map.lookAt(0,0,0);
  return studio={engine,scene,map,light,face:new Q.PerspectiveCamera(19,1,.1,9)}
 }
 // A portrait picture, made once. Returns '' where WebGL is not available.
 function photo(f,room){
  if(broken)return '';
  const w=who(f,room);return shot(w.id,w.female,'desk')
 }
 function shot(id,female,kind,style){
  if(broken)return '';
  const key=id+kind+(style?.key||''); // the player's avatar changes, so its picture has its own key
  if(shots[key]===undefined)try{
   const {engine,scene,face,light}=stage(),o=people().human(id,female,kind,style),top=1.6*o.root.scale.x;
   light(false);o.feel('happy');o.root.rotation.y=-.22;scene.add(o.root);
   face.position.set(0,top+.03,1.5);face.lookAt(0,top-.01,0);
   engine.setViewport(0,0,SW,SW);engine.clear();engine.render(scene,face);engine.setViewport(0,0,SW,SH);scene.remove(o.root);
   const c=document.createElement('canvas');c.width=c.height=SW;c.getContext('2d').drawImage(engine.domElement,0,SH-SW,SW,SW,0,0,SW,SW);
   shots[key]=c.toDataURL('image/png')
  }catch{broken=true;shots[key]=''}
  return shots[key]?`<img class="crew" alt="" src="${shots[key]}">`:''
 }
 // One person of the story on the map, drawn live so that the look and the feelings match the 3D walk.
 // Returns a picture to copy at once, or null: then the map uses the prepared figures of commute.webp.
 function figure({id,female,kind,yaw,walking,talk,mood,pose}){
  if(broken||frames>12&&cost/frames>22)return null;
  const t0=performance.now();
  try{
   const {engine,scene,map,light}=stage(),key=id+kind;
   if(!cast.has(key)){
    if(cast.size>18){const old=cast.keys().next().value;cast.delete(old)}
    cast.set(key,{o:people().human(id,female,kind),t:t0,yaw})
   }
   const c=cast.get(key),o=c.o,dt=Math.min(.1,(t0-c.t)/1000);c.t=t0;
   c.yaw+=Math.atan2(Math.sin(yaw-c.yaw),Math.cos(yaw-c.yaw))*Math.min(1,dt*9);
   o.speed=1.8;o.feel(mood);people().gait(o,dt,walking,talk,pose);o.root.rotation.y=c.yaw;
   light(true);scene.add(o.root);engine.render(scene,map);scene.remove(o.root);
   if(frames++>2)cost+=performance.now()-t0;else cost=0;
   return engine.domElement
  }catch{broken=true;return null}
 }
 return {people,who,photo,shot,figure}
})();
