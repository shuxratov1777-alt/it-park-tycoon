// Rendering of the 3D walk: graphics presets, shadows, HDR light and post-processing.
// Plain script for the global THREE build (r160). Used by js/walk.js through `Render`.
//
// Colour: textures with colour are sRGB, everything else is linear. Low draws straight to the
// screen with ACES in the renderer. Medium and up draw the scene into a half-float target in
// linear light; the final pass applies exposure, ACES filmic and the sRGB curve once.
// Passes run in this order and each can be switched off: scene > ao > aoBlur > bloom > adapt > final > fxaa.
const Render=(()=>{
 const Q=THREE,KEY='itpark-graphics';
 const PRESETS={
  low:{label:'Low',scale:.75,maxMP:1.0,post:false,msaa:0,fxaa:false,shadows:0,ao:0,bloom:false,adapt:false,probes:false,ssr:0,planar:false},
  medium:{label:'Medium',scale:1,maxMP:1.6,post:true,msaa:0,fxaa:true,shadows:1024,live:false,radius:2,ao:8,aoHalf:true,bloom:false,adapt:false,probes:true,ssr:0,planar:false},
  high:{label:'High',scale:1,maxMP:2.4,post:true,msaa:4,fxaa:false,shadows:2048,live:false,radius:3,ao:12,aoHalf:true,bloom:true,adapt:true,probes:true,ssr:24,planar:false},
  ultra:{label:'Ultra',scale:1.25,maxMP:4.2,post:true,msaa:4,fxaa:false,shadows:4096,live:true,every:2,radius:4,ao:16,aoHalf:false,bloom:true,adapt:true,probes:true,ssr:40,planar:true}
 };
 const SCALES=[0,.5,.75,1,1.25,1.5];   // 0 = the preset's own scale
 const listeners=[];let last=null,lastP=null;
 // First visit: phones and small machines start on Low, integrated graphics on Medium, others on High.
 function guess(){
  const touch=matchMedia('(pointer:coarse)').matches,cores=navigator.hardwareConcurrency||4;
  if(touch||cores<=4)return 'low';
  let gpu='';
  try{const gl=document.createElement('canvas').getContext('webgl'),d=gl&&gl.getExtension('WEBGL_debug_renderer_info');gpu=d?gl.getParameter(d.UNMASKED_RENDERER_WEBGL):'';gl&&gl.getExtension('WEBGL_lose_context')?.loseContext()}catch(e){}
  return /intel|uhd|iris|mali|adreno|powervr|apple|swiftshader|llvmpipe|microsoft basic/i.test(gpu)?'medium':'high'
 }
 let settings={preset:guess(),scale:0};
 try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&PRESETS[s.preset])settings={...settings,...s}}catch(e){}
 const get=()=>({...settings,...PRESETS[settings.preset],key:settings.preset,chosen:settings.scale||0,scale:settings.scale||PRESETS[settings.preset].scale});
 function set(change){
  settings={...settings,...change};
  try{localStorage.setItem(KEY,JSON.stringify(settings))}catch(e){}
  listeners.forEach(f=>f(get()))
 }

 // ---------- full-screen passes
 const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const tri=new Q.BufferGeometry();
 tri.setAttribute('position',new Q.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
 tri.setAttribute('uv',new Q.Float32BufferAttribute([0,0,2,0,0,2],2));
 const quadCam=new Q.OrthographicCamera(-1,1,1,-1,0,1);
 function pass(name,frag,uniforms,defines={},extra={}){
  const m=new Q.ShaderMaterial({name,uniforms,defines,vertexShader:VS,fragmentShader:frag,depthTest:false,depthWrite:false,...extra});
  const mesh=new Q.Mesh(tri,m);mesh.frustumCulled=false;const sc=new Q.Scene();sc.add(mesh);
  return {name,enabled:true,m,u:m.uniforms,draw(r,target){r.setRenderTarget(target);r.render(sc,quadCam)}}
 }
 const GLSL_DEPTH=`
  uniform sampler2D tDepth;uniform float near,far;uniform vec2 tanFov;
  float viewZ(vec2 uv){float d=texture2D(tDepth,uv).x;return (near*far)/((far-near)*d-far);}
  vec3 viewPos(vec2 uv){float z=viewZ(uv);return vec3((uv*2.-1.)*tanFov*(-z),z);}`;
 // Ambient occlusion (Alchemy / McGuire): depth only, normals from neighbouring depth.
 const AO_FS=`varying vec2 vUv;uniform vec2 texel;uniform float radius,strength;${GLSL_DEPTH}
  float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){
   float d=texture2D(tDepth,vUv).x;if(d>=.9999){gl_FragColor=vec4(1.);return;}
   vec3 p=viewPos(vUv);
   vec3 l=p-viewPos(vUv-vec2(texel.x,0.)),r=viewPos(vUv+vec2(texel.x,0.))-p;
   vec3 b=p-viewPos(vUv-vec2(0.,texel.y)),t=viewPos(vUv+vec2(0.,texel.y))-p;
   vec3 dx=abs(l.z)<abs(r.z)?l:r,dy=abs(b.z)<abs(t.z)?b:t;
   vec3 n=normalize(cross(dx,dy));if(dot(n,p)>0.)n=-n;
   float rs=radius/(-p.z)/(2.*tanFov.y);
   rs=min(rs,.12);
   float a0=ign(gl_FragCoord.xy)*6.2831853,occ=0.;
   for(int i=0;i<SAMPLES;i++){
    float s=(float(i)+.5)/float(SAMPLES);
    float a=a0+s*float(SAMPLES)*2.399963;
    vec2 off=vec2(cos(a)*texel.x/texel.y,sin(a))*rs*s;
    vec3 v=viewPos(vUv+off)-p;
    float vv=dot(v,v),vn=dot(v,n);
    float f=max(0.,1.-vv/(radius*radius));occ+=max(0.,vn-.002*(-p.z))/(vv+.0025)*f*f;
   }
   float ao=clamp(1.-strength*radius*occ/float(SAMPLES),.4,1.);
   gl_FragColor=vec4(ao,ao,ao,1.);
  }`;
 const BLUR_FS=`varying vec2 vUv;uniform sampler2D tAO;uniform vec2 texel;${GLSL_DEPTH}
  void main(){
   float z=viewZ(vUv),sum=0.,w=0.;
   for(int x=-2;x<2;x++)for(int y=-2;y<2;y++){
    vec2 uv=vUv+(vec2(x,y)+.5)*texel;
    float k=exp(-abs(viewZ(uv)-z)*8./max(.5,-z));
    sum+=texture2D(tAO,uv).r*k;w+=k;
   }
   gl_FragColor=vec4(vec3(sum/max(w,1e-4)),1.);
  }`;
 // Bloom: soft-knee threshold, then a dual-filter blur down and up a chain of targets.
 const PRE_FS=`varying vec2 vUv;uniform sampler2D tSrc;uniform float threshold,exposure;
  void main(){vec3 c=texture2D(tSrc,vUv).rgb*exposure;float l=max(c.r,max(c.g,c.b));
   float k=threshold*.5,s=clamp(l-threshold+k,0.,2.*k);s=s*s/(4.*k+1e-4);
   gl_FragColor=vec4(c*max(s,l-threshold)/max(l,1e-4),1.);}`;
 const DOWN_FS=`varying vec2 vUv;uniform sampler2D tSrc;uniform vec2 texel;
  void main(){vec3 c=texture2D(tSrc,vUv).rgb*4.;
   c+=texture2D(tSrc,vUv+texel*vec2(-1,-1)).rgb+texture2D(tSrc,vUv+texel*vec2(1,-1)).rgb+texture2D(tSrc,vUv+texel*vec2(-1,1)).rgb+texture2D(tSrc,vUv+texel*vec2(1,1)).rgb;
   gl_FragColor=vec4(c/8.,1.);}`;
 const UP_FS=`varying vec2 vUv;uniform sampler2D tSrc,tBase;uniform vec2 texel;
  void main(){vec3 c=vec3(0.);
   c+=texture2D(tSrc,vUv+texel*vec2(-2,0)).rgb+texture2D(tSrc,vUv+texel*vec2(2,0)).rgb+texture2D(tSrc,vUv+texel*vec2(0,-2)).rgb+texture2D(tSrc,vUv+texel*vec2(0,2)).rgb;
   c+=(texture2D(tSrc,vUv+texel*vec2(-1,-1)).rgb+texture2D(tSrc,vUv+texel*vec2(1,-1)).rgb+texture2D(tSrc,vUv+texel*vec2(-1,1)).rgb+texture2D(tSrc,vUv+texel*vec2(1,1)).rgb)*2.;
   gl_FragColor=vec4(c/12.+texture2D(tBase,vUv).rgb,1.);}`;
 // Eye adaptation: average log luminance of the frame, blended into a 1 x 1 target over time.
 const LUM_FS=`varying vec2 vUv;uniform sampler2D tSrc;uniform float rate;
  void main(){float s=0.,w=0.;
   for(int x=0;x<8;x++)for(int y=0;y<8;y++){vec2 uv=(vec2(x,y)+.5)/8.;float k=1.-.6*length(uv-.5);
    vec3 c=texture2D(tSrc,uv).rgb;s+=log(max(dot(c,vec3(.2126,.7152,.0722)),1e-4))*k;w+=k;}
   gl_FragColor=vec4(s/w,0.,0.,rate);}`;
 const FINAL_FS=`varying vec2 vUv;uniform sampler2D tScene,tAO,tBloom,tLum;
  uniform float exposure,aoAmount,bloomAmount,adapt,target,vignette,saturation,contrast;
  uniform sampler2D tSSR;
  vec3 RRTAndODTFit(vec3 v){vec3 a=v*(v+.0245786)-.000090537;vec3 b=v*(.983729*v+.4329510)+.238081;return a/b;}
  vec3 aces(vec3 c){
   const mat3 I=mat3(vec3(.59719,.07600,.02840),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777));
   const mat3 O=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602));
   c=I*(c/.6);c=RRTAndODTFit(c);return clamp(O*c,0.,1.);}
  vec3 srgb(vec3 c){return mix(pow(c,vec3(1./2.4))*1.055-.055,c*12.92,vec3(lessThanEqual(c,vec3(.0031308))));}
  void main(){
   vec3 c=texture2D(tScene,vUv).rgb;
   c*=mix(1.,texture2D(tAO,vUv).r,aoAmount);
   vec4 sr=texture2D(tSSR,vUv);c+=sr.rgb*sr.a;
   float e=exposure;
   if(adapt>.5){float avg=exp(texture2D(tLum,vec2(.5)).r);e*=clamp(target/max(avg,1e-3),.8,1.2);}
   c=c*e+texture2D(tBloom,vUv).rgb*bloomAmount;
   float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,saturation),0.);
   c=aces(c);
   c=clamp((c-.5)*contrast+.5,0.,1.);
   vec2 q=vUv-.5;c*=1.-vignette*dot(q,q)*1.6;
   gl_FragColor=vec4(srgb(c),1.);
  }`;
 // FXAA 3.11 console variant, on the final sRGB picture.
 const FXAA_FS=`varying vec2 vUv;uniform sampler2D tSrc;uniform vec2 texel;
  float lu(vec3 c){return dot(c,vec3(.299,.587,.114));}
  void main(){
   vec3 nw=texture2D(tSrc,vUv+vec2(-1,-1)*texel).rgb,ne=texture2D(tSrc,vUv+vec2(1,-1)*texel).rgb,
        sw=texture2D(tSrc,vUv+vec2(-1,1)*texel).rgb,se=texture2D(tSrc,vUv+vec2(1,1)*texel).rgb,m=texture2D(tSrc,vUv).rgb;
   float lnw=lu(nw),lne=lu(ne),lsw=lu(sw),lse=lu(se),lm=lu(m);
   float mn=min(lm,min(min(lnw,lne),min(lsw,lse))),mx=max(lm,max(max(lnw,lne),max(lsw,lse)));
   vec2 dir=vec2(-((lnw+lne)-(lsw+lse)),((lnw+lsw)-(lne+lse)));
   float red=max((lnw+lne+lsw+lse)*.03125,.0078125);
   dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+red),-8.,8.)*texel;
   vec3 a=.5*(texture2D(tSrc,vUv-dir/6.).rgb+texture2D(tSrc,vUv+dir/6.).rgb);
   vec3 b=a*.5+.25*(texture2D(tSrc,vUv-dir*.5).rgb+texture2D(tSrc,vUv+dir*.5).rgb);
   float lb=lu(b);gl_FragColor=vec4((lb<mn||lb>mx)?a:b,1.);
  }`;

 // ---------- HDR environment
 // A procedural interior in HDR values, like the IT-Park floors: a dark slatted ceiling with
 // bright light strips, daylight windows on the sides, a warm floor. Reflections on glossy
 // floors then show the dark ceiling and the windows instead of a white haze.
 function studio(engine){
  const room=new Q.Scene(),geo=new Q.BoxGeometry(1,1,1);
  room.add(new Q.Mesh(new Q.SphereGeometry(30,32,16),new Q.ShaderMaterial({side:Q.BackSide,depthWrite:false,
   vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec3 d;void main(){float y=d.y;vec3 floorC=vec3(.30,.25,.20),wall=vec3(.62,.58,.52),ceil=vec3(.05,.05,.055);'+
    'vec3 c=mix(floorC,wall,smoothstep(-.35,-.02,y));c=mix(c,ceil,smoothstep(.28,.5,y));gl_FragColor=vec4(c,1.);}'})));
  const panel=(x,y,z,w,h,d,k,t=[1,1,1])=>{const m=new Q.Mesh(geo,new Q.MeshBasicMaterial({color:new Q.Color(k*t[0],k*t[1],k*t[2])}));m.position.set(x,y,z);m.scale.set(w,h,d);room.add(m)};
  const sky=[.92,1,1.12];
  for(const z of [-12,-4,4,12]){panel(14,1.2,z,.2,4.4,6.5,2.6,sky);panel(-14,1.2,z,.2,4.4,6.5,1.8,sky)}
  for(const x of [-12,-4,4,12])panel(x,1.2,-14,6.5,4.4,.2,1.5,sky);
  for(const x of [-6,-2,2,6])panel(x,7,0,.35,.08,24,5,[1,.97,.92]);
  const pm=new Q.PMREMGenerator(engine),tex=pm.fromScene(room,.03).texture;pm.dispose();return tex
 }
 // Radiance .hdr (RGBE) files: Render.hdr(engine, arrayBuffer) gives a prefiltered environment.
 // A page opened by double-click cannot fetch files, so an HDRI can also come as base64 in
 // window.ITPARK_HDR (a script file next to the game). Without it the studio above is used.
 function parseRGBE(buf){
  const b=new Uint8Array(buf);let p=0;
  const line=()=>{let s='';while(p<b.length&&b[p]!==10)s+=String.fromCharCode(b[p++]);p++;return s};
  let l=line();if(!/^#\?/.test(l))throw Error('not an .hdr file');
  while((l=line())!=='');
  const m=line().match(/-Y (\d+) \+X (\d+)/);if(!m)throw Error('unsupported .hdr orientation');
  const h=+m[1],w=+m[2],out=new Float32Array(w*h*4),row=new Uint8Array(w*4);
  for(let y=0;y<h;y++){
   if(b[p]===2&&b[p+1]===2&&!(b[p+2]&128)){
    p+=4;
    for(let c=0;c<4;c++){let x=0;while(x<w){let n=b[p++];if(n>128){n-=128;const v=b[p++];while(n--)row[(x++)*4+c]=v}else while(n--)row[(x++)*4+c]=b[p++]}}
   }else for(let x=0;x<w*4;x++)row[x]=b[p++];
   for(let x=0;x<w;x++){const e=row[x*4+3],f=e?Math.pow(2,e-136):0,o=((h-1-y)*w+x)*4;out[o]=row[x*4]*f;out[o+1]=row[x*4+1]*f;out[o+2]=row[x*4+2]*f;out[o+3]=1}
  }
  return {w,h,data:out}
 }
 function hdr(engine,buf){
  const {w,h,data}=parseRGBE(buf),t=new Q.DataTexture(data,w,h,Q.RGBAFormat,Q.FloatType);
  t.mapping=Q.EquirectangularReflectionMapping;t.colorSpace=Q.LinearSRGBColorSpace;t.needsUpdate=true;
  const pm=new Q.PMREMGenerator(engine),env=pm.fromEquirectangular(t).texture;pm.dispose();t.dispose();return env
 }
 const envs=new WeakMap();
 function environment(engine){
  if(envs.has(engine))return envs.get(engine);
  let env=null;
  if(window.ITPARK_HDR){try{const s=atob(window.ITPARK_HDR),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);env=hdr(engine,a.buffer)}catch(e){console.warn('HDR environment',e)}}
  env=env||studio(engine);envs.set(engine,env);return env
 }

 // ---------- shadows
 // Which meshes cast and receive: opaque lit materials only (no glass, labels, sky or decals).
 function shadows(root,on,cast=on){
  root.traverse(o=>{
   if(!o.isMesh)return;const m=o.material;if(Array.isArray(m))return;
   const lit=m.isMeshStandardMaterial||m.isMeshPhongMaterial||m.isMeshLambertMaterial;
   o.castShadow=!!cast&&lit&&!m.transparent;o.receiveShadow=!!on&&lit
  })
 }
 // Fit a directional light's shadow camera to a box (world), looking along the light.
 // ceiling: casters above this height are left out, so the ceiling does not shade the room.
 function fit(light,box,ceiling){
  const d=light.position.clone().sub(light.target.position).normalize();
  const c=box.getCenter(new Q.Vector3()),size=box.getSize(new Q.Vector3()).length();
  const top=ceiling??box.max.y;
  // the camera sits where the light ray through the centre meets the ceiling height
  const k=(top-c.y)/Math.max(.2,d.y);
  light.target.position.copy(c);light.position.copy(c).addScaledVector(d,k+.01);
  light.target.updateMatrixWorld();light.updateMatrixWorld();
  const cam=light.shadow.camera;cam.up.set(0,0,-1);cam.position.copy(light.position);cam.lookAt(c);cam.updateMatrixWorld();
  const inv=cam.matrixWorldInverse,p=new Q.Vector3(),lo=new Q.Vector3(1e9,1e9,1e9),hi=new Q.Vector3(-1e9,-1e9,-1e9);
  for(let i=0;i<8;i++){p.set(i&1?box.max.x:box.min.x,i&2?Math.min(box.max.y,top):box.min.y,i&4?box.max.z:box.min.z).applyMatrix4(inv);lo.min(p);hi.max(p)}
  cam.left=lo.x;cam.right=hi.x;cam.bottom=lo.y;cam.top=hi.y;cam.near=.01;cam.far=-lo.z+.5+size*0;
  cam.updateProjectionMatrix()
 }

 // ---------- the pipeline for one renderer
 function attach(engine){
  engine.outputColorSpace=Q.SRGBColorSpace;
  const T=(w,h,o={})=>new Q.WebGLRenderTarget(w,h,{type:Q.HalfFloatType,minFilter:Q.LinearFilter,magFilter:Q.LinearFilter,depthBuffer:false,...o});
  const P={exposure:.84,pr:1,size:[1,1],cfg:get(),targets:[],mips:[],white:null};
  const white=new Q.DataTexture(new Uint8Array([255,255,255,255]),1,1);white.needsUpdate=true;
  const black=new Q.DataTexture(new Uint8Array([0,0,0,255]),1,1);black.needsUpdate=true;
  const lum=new Q.WebGLRenderTarget(1,1,{type:Q.HalfFloatType,depthBuffer:false});let lumFresh=true;
  const passes=[
   pass('ao',AO_FS,{tDepth:{value:null},near:{value:.05},far:{value:75},tanFov:{value:new Q.Vector2()},texel:{value:new Q.Vector2()},radius:{value:.28},strength:{value:1.5}},{SAMPLES:12}),
   pass('aoBlur',BLUR_FS,{tAO:{value:null},tDepth:{value:null},near:{value:.05},far:{value:75},tanFov:{value:new Q.Vector2()},texel:{value:new Q.Vector2()}}),
   pass('bloomPre',PRE_FS,{tSrc:{value:null},threshold:{value:1.1},exposure:{value:1}}),
   pass('bloomDown',DOWN_FS,{tSrc:{value:null},texel:{value:new Q.Vector2()}}),
   pass('bloomUp',UP_FS,{tSrc:{value:null},tBase:{value:null},texel:{value:new Q.Vector2()}}),
   pass('adapt',LUM_FS,{tSrc:{value:null},rate:{value:1}},{},{transparent:true,blending:Q.CustomBlending,blendSrc:Q.SrcAlphaFactor,blendDst:Q.OneMinusSrcAlphaFactor,blendEquation:Q.AddEquation}),
   pass('final',FINAL_FS,{tScene:{value:null},tAO:{value:white},tBloom:{value:black},tSSR:{value:black},tLum:{value:lum.texture},exposure:{value:1},aoAmount:{value:.75},bloomAmount:{value:.05},adapt:{value:0},target:{value:.24},vignette:{value:.16},saturation:{value:1.1},contrast:{value:1.0}}),
   pass('fxaa',FXAA_FS,{tSrc:{value:null},texel:{value:new Q.Vector2()}}),
   pass('ssr',Reflections.SSR_FS,{tDepth:{value:null},tColor:{value:null},proj:{value:new Q.Matrix4()},tanFov:{value:new Q.Vector2()},res:{value:new Q.Vector2()},texel:{value:new Q.Vector2()},near:{value:.05},far:{value:75},maxDist:{value:6},exposure:{value:1}},{STEPS:24}),
   pass('ssrResolve',Reflections.RESOLVE_FS,{tCur:{value:null},tHist:{value:null},tDepth:{value:null},reproject:{value:new Q.Matrix4()},texel:{value:new Q.Vector2()},tanFov:{value:new Q.Vector2()},near:{value:.05},far:{value:75},blend:{value:.85}})
  ];
  const planar=Reflections.Planar(engine);let prevVP=null,hist=0,flip=0;
  const by=n=>passes.find(p=>p.name===n);
  function free(){P.targets.forEach(t=>t.dispose());P.mips.forEach(t=>t.dispose());P.targets=[];P.mips=[];P.scene=null;P.ssr=P.hist=null}
  function build(){
   free();const c=P.cfg;if(!c.post)return;
   const [w,h]=P.size.map(v=>Math.max(1,Math.round(v*P.pr)));
   P.scene=T(w,h,{depthBuffer:true,samples:c.msaa,depthTexture:new Q.DepthTexture(w,h)});
   P.ldr=new Q.WebGLRenderTarget(w,h,{depthBuffer:false});
   const aw=c.aoHalf?Math.ceil(w/2):w,ah=c.aoHalf?Math.ceil(h/2):h;
   P.ao=T(aw,ah,{type:Q.UnsignedByteType});P.ao2=T(aw,ah,{type:Q.UnsignedByteType});
   P.targets.push(P.scene,P.ldr,P.ao,P.ao2);
   if(c.ssr){const sw=Math.ceil(w/2),sh=Math.ceil(h/2);
    P.ssr=T(sw,sh);P.hist=[T(sw,sh),T(sw,sh)];P.targets.push(P.ssr,...P.hist);
    by('ssr').m.defines.STEPS=c.ssr;by('ssr').m.needsUpdate=true;prevVP=null}
   let mw=w,mh=h;for(let i=0;i<5;i++){mw=Math.max(1,mw>>1);mh=Math.max(1,mh>>1);P.mips.push(T(mw,mh),T(mw,mh))}
   by('ao').m.defines.SAMPLES=c.ao||8;by('ao').m.needsUpdate=true;
   lumFresh=true
  }
  function configure(cfg){
   const was=P.cfg;P.cfg=cfg||get();
   engine.shadowMap.enabled=P.cfg.shadows>0;engine.shadowMap.type=Q.PCFShadowMap;engine.shadowMap.autoUpdate=false;engine.shadowMap.needsUpdate=true;
   engine.toneMapping=P.cfg.post?Q.NoToneMapping:Q.ACESFilmicToneMapping;
   if(was.shadows!==P.cfg.shadows||was.post!==P.cfg.post)P.dirty=true;   // materials need new programs
   build()
  }
  function setSize(w,h,forcePr){
   const c=P.cfg,dpr=Math.min(devicePixelRatio||1,2);
   P.pr=forcePr||Math.min(dpr*c.scale,Math.sqrt(c.maxMP*1e6/(w*h)));
   P.size=[w,h];engine.setPixelRatio(P.pr);engine.setSize(w,h,false);build()
  }
  let frame=0;
  function render(scene,cam,dt=1/60){
   const c=P.cfg,t0=performance.now();engine.info.autoReset=false;engine.info.reset();last=engine;P.last=[scene,cam];
   // Static shadows are drawn once per floor; Ultra also redraws them while people move.
   if(c.shadows&&((c.live&&frame++%(c.every||1)===0)||P.shadowNow)){engine.shadowMap.needsUpdate=true;P.shadowNow=false}
   if(P.dirty){scene.traverse(o=>{if(o.material&&!Array.isArray(o.material))o.material.needsUpdate=true});P.dirty=false}
   if(!c.post||!P.scene){engine.toneMapping=Q.ACESFilmicToneMapping;engine.toneMappingExposure=P.exposure;engine.setRenderTarget(null);engine.render(scene,cam);P.ms=performance.now()-t0;return}
   engine.toneMapping=Q.NoToneMapping;
   if(c.planar&&P.api.planarHint!==false){if(flip++%2===0)planar.render(scene,cam,Math.ceil(P.scene.width/2),Math.ceil(P.scene.height/2))}else planar.off();
   engine.setRenderTarget(P.scene);engine.clear();engine.render(scene,cam);
   const tan=Math.tan(Q.MathUtils.degToRad(cam.fov)/2),fin=by('final').u;
   fin.tScene.value=P.scene.texture;fin.exposure.value=P.exposure;
   if(c.ao&&by('ao').enabled){
    for(const n of ['ao','aoBlur']){const u=by(n).u;u.tDepth.value=P.scene.depthTexture;u.near.value=cam.near;u.far.value=cam.far;u.tanFov.value.set(tan*cam.aspect,tan)}
    const a=by('ao');a.u.texel.value.set(1/P.ao.width,1/P.ao.height);a.draw(engine,P.ao);
    const b=by('aoBlur');b.u.tAO.value=P.ao.texture;b.u.texel.value.set(1/P.ao.width,1/P.ao.height);b.draw(engine,P.ao2);
    fin.tAO.value=P.ao2.texture
   }else fin.tAO.value=white;
   if(c.ssr&&P.ssr&&by('ssr').enabled){
    // reflectivity is in the alpha of the scene (opaque glossy surfaces), normals come from depth
    const s=by('ssr').u;s.tDepth.value=P.scene.depthTexture;s.tColor.value=P.scene.texture;s.texel.value.set(1/P.scene.width,1/P.scene.height);
    s.proj.value.copy(cam.projectionMatrix);s.tanFov.value.set(tan*cam.aspect,tan);s.near.value=cam.near;s.far.value=cam.far;s.res.value.set(P.ssr.width,P.ssr.height);
    by('ssr').draw(engine,P.ssr);
    const r=by('ssrResolve').u,src=P.hist[hist],dst=P.hist[1-hist];
    r.tCur.value=P.ssr.texture;r.tHist.value=src.texture;r.tDepth.value=P.scene.depthTexture;r.texel.value.set(1/P.ssr.width,1/P.ssr.height);
    r.tanFov.value.set(tan*cam.aspect,tan);r.near.value=cam.near;r.far.value=cam.far;r.blend.value=prevVP?.85:0;
    r.reproject.value.copy(prevVP||new Q.Matrix4()).multiply(cam.matrixWorld);
    by('ssrResolve').draw(engine,dst);hist=1-hist;fin.tSSR.value=dst.texture;
    prevVP=new Q.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
   }else{fin.tSSR.value=black;prevVP=null}
   if(c.bloom&&by('bloomPre').enabled){
    const pre=by('bloomPre'),dn=by('bloomDown'),up=by('bloomUp'),M=P.mips;
    pre.u.tSrc.value=P.scene.texture;pre.u.exposure.value=P.exposure;pre.draw(engine,M[0]);
    for(let i=1;i<5;i++){dn.u.tSrc.value=M[(i-1)*2].texture;dn.u.texel.value.set(1/M[(i-1)*2].width,1/M[(i-1)*2].height);dn.draw(engine,M[i*2])}
    let src=M[8];
    for(let i=3;i>=0;i--){up.u.tSrc.value=src.texture;up.u.tBase.value=M[i*2].texture;up.u.texel.value.set(.5/M[i*2].width,.5/M[i*2].height);up.draw(engine,M[i*2+1]);src=M[i*2+1]}
    fin.tBloom.value=src.texture
   }else fin.tBloom.value=black;
   if(c.adapt&&by('adapt').enabled){
    const a=by('adapt');a.u.tSrc.value=P.scene.texture;a.u.rate.value=lumFresh?1:1-Math.exp(-dt*1.6);lumFresh=false;
    const auto=engine.autoClear;engine.autoClear=false;a.draw(engine,lum);engine.autoClear=auto;fin.adapt.value=1
   }else fin.adapt.value=0;
   if(c.fxaa&&by('fxaa').enabled){
    by('final').draw(engine,P.ldr);const f=by('fxaa');f.u.tSrc.value=P.ldr.texture;f.u.texel.value.set(1/P.ldr.width,1/P.ldr.height);f.draw(engine,null)
   }else by('final').draw(engine,null);
   P.ms=performance.now()-t0
  }
  P.render=render;lastP=P;P.cfg={...get(),post:false,shadows:0};configure(get());
  listeners.push(cfg=>configure(cfg));
  return P.api={configure,setSize,render,passes,refreshShadows(){P.shadowNow=true},get exposure(){return P.exposure},set exposure(v){P.exposure=v},get pixelRatio(){return P.pr},settings:()=>P.cfg}
 }
 // Numbers for tests and the graphics panel: shader programs, draw calls and triangles of the last frame.
 const stats=()=>last?{programs:last.info.programs.length,calls:last.info.render.calls,triangles:last.info.render.triangles,cpuMs:+(lastP.ms||0).toFixed(2),pixelRatio:lastP.pr,preset:lastP.cfg.key}:null;
 // Frame time with the GPU waited for (one pixel read back after each frame): median and 95th percentile in ms.
 function bench(n=60){
  if(!last||!lastP.last)return null;
  const gl=last.getContext(),px=new Uint8Array(4),times=[];
  for(let i=0;i<n;i++){const t=performance.now();lastP.render(lastP.last[0],lastP.last[1],1/60);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);times.push(performance.now()-t)}
  times.sort((a,b)=>a-b);
  return {median:+times[n>>1].toFixed(2),p95:+times[Math.floor(n*.95)].toFixed(2),fps:Math.round(1000/times[n>>1])}
 }
 return {PRESETS,SCALES,get,set,attach,stats,bench,current:()=>lastP&&lastP.api,shadows,fit,environment,hdr,parseRGBE,on:f=>listeners.push(f)}
})();
