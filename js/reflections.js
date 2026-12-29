// Reflections of the 3D walk, in layers from cheap to costly:
//  1. Environment: the procedural interior (Low) or reflection probes of the floor (Medium and up).
//     Probes are cube captures of each room and corridor; reflections are box-projected into the
//     probe's room, so a floor reflects the lights above it and a window the room in front of it.
//  2. Planar reflection of the floor plane (Ultra) for polished floors: marble lobbies, tiled kitchens.
//  3. Screen-space reflections (High, Ultra) on glossy surfaces only, resolved over frames.
// Glass is shaded as a thin pane: Fresnel reflection, transmission through its thickness with a
// slight green absorption, frosting that scatters. It needs no refraction pass.
const Reflections=(()=>{
 const Q=THREE;
 const black=new Q.DataTexture(new Uint8Array([0,0,0,255]),1,1);black.needsUpdate=true;
 // Shared uniforms: every library material points at the same objects.
 const U={
  rfProbe:{value:new Q.Vector3()},rfBoxMin:{value:new Q.Vector3()},rfBoxMax:{value:new Q.Vector3()},rfBoxOn:{value:0},
  rfPlanar:{value:black},rfPlanarMatrix:{value:new Q.Matrix4()},rfPlanarOn:{value:0}
 };
 const DECL=`uniform vec3 rfProbe,rfBoxMin,rfBoxMax;uniform float rfBoxOn;uniform sampler2D rfPlanar;uniform mat4 rfPlanarMatrix;uniform float rfPlanarOn;
  vec3 rfWorldPos(){return cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;}
  vec3 rfBox(vec3 dir){
   if(rfBoxOn<.5)return dir;
   vec3 wp=rfWorldPos();
   if(any(lessThan(wp,rfBoxMin-.05))||any(greaterThan(wp,rfBoxMax+.05)))return dir;
   vec3 f1=(rfBoxMax-wp)/dir,f2=(rfBoxMin-wp)/dir,fm=max(f1,f2);
   float d=min(min(fm.x,fm.y),fm.z);
   return d>0.?normalize(wp+dir*d-rfProbe):dir;
  }
 `;
 // Box projection inside three's image-based light, for one material's shader.
 function patch(sh,o={}){
  Object.assign(sh.uniforms,U);
  let f=sh.fragmentShader;
  const env=Q.ShaderChunk.envmap_physical_pars_fragment.replace('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );','reflectVec = rfBox( inverseTransformDirection( reflectVec, viewMatrix ) );');
  f=f.replace('#include <envmap_physical_pars_fragment>',DECL+env);
  if(o.ssr>0)f=f.replace('#include <opaque_fragment>','#include <opaque_fragment>\n  #ifdef OPAQUE\n  gl_FragColor.a='+(.98-o.ssr*.9).toFixed(3)+';\n  #endif');
  if(o.planar)f=f.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   if(rfPlanarOn>.5){
    vec4 pc=rfPlanarMatrix*vec4(rfWorldPos(),1.);
    vec2 puv=pc.xy/pc.w+normal.xy*.012;
    vec3 pr=texture2D(rfPlanar,puv).rgb;
    float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.),fr=.04+.96*pow(1.-nv,5.);
    float k=clamp(1.-roughnessFactor*2.2,0.,1.)*${(o.planar).toFixed(2)};
    reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,pr*fr,k);
   }`);
  sh.fragmentShader=f
 }
 // Thin architectural glass: what passes through is (1-F)·absorption over the path in the pane,
 // what comes back is the Fresnel reflection three already computed; frosting adds scattered light.
 function glass(sh,o={}){
  const thick=(o.thickness||.01).toFixed(4),frost=(o.frost||0).toFixed(3);
  sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
   {
    float nv=clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.,1.);
    float fr=.04+.96*pow(1.-nv,5.);
    float path=${thick}/max(sqrt(1.-(1.-nv*nv)/2.31),.2);       // refracted path through the pane (ior 1.52)
    vec3 T=(1.-fr)*exp(-vec3(9.,3.5,5.5)*path)*(1.-${frost});
    vec3 R=reflectedLight.directSpecular+reflectedLight.indirectSpecular;
    vec3 S=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)*${frost};
    float a=clamp(1.-dot(T,vec3(.3333)),.02,1.);
    gl_FragColor=vec4((R+S)/a,a);
   }`)
 }

 // ---- reflection probes: one cube per room and corridor, captured a face per frame
 function Probes(engine){
  const size=256,list=[],cams=[],pm=new Q.PMREMGenerator(engine);
  const dirs=[[1,0,0,0,-1,0],[-1,0,0,0,-1,0],[0,1,0,0,0,1],[0,-1,0,0,0,-1],[0,0,1,0,-1,0],[0,0,-1,0,-1,0]];
  for(const d of dirs){const c=new Q.PerspectiveCamera(90,1,.05,80);c.up.set(d[3],d[4],d[5]);c.userData.dir=new Q.Vector3(d[0],d[1],d[2]);cams.push(c)}
  let rt=null,job=null,active=null,fallback=null;
  function reset(){for(const p of list)p.env?.dispose();list.length=0;job=null;active=null;U.rfBoxOn.value=0}
  function add(x,y,z,min,max){list.push({pos:new Q.Vector3(x,y,z),min:new Q.Vector3(...min),max:new Q.Vector3(...max),env:null})}
  // Pick the probe for the camera: the box it stands in, else the nearest box. Switches only when the zone changes.
  function pick(x,z){
   let best=null,score=Infinity;
   for(const p of list){
    const inside=x>=p.min.x&&x<=p.max.x&&z>=p.min.z&&z<=p.max.z;
    const d=inside?-1/((p.max.x-p.min.x)*(p.max.z-p.min.z)):Math.hypot(x-p.pos.x,z-p.pos.z);
    if(d<score){score=d;best=p}
   }
   return best
  }
  function capture(scene,p,face){
   if(!rt)rt=new Q.WebGLCubeRenderTarget(size,{type:Q.HalfFloatType,generateMipmaps:false});
   const c=cams[face];c.position.copy(p.pos);c.lookAt(p.pos.clone().add(c.userData.dir));
   const tm=engine.toneMapping,pl=U.rfPlanarOn.value;engine.toneMapping=Q.NoToneMapping;U.rfPlanarOn.value=0;
   engine.setRenderTarget(rt,face);engine.clear();engine.render(scene,c);engine.toneMapping=tm;U.rfPlanarOn.value=pl;engine.setRenderTarget(null)
  }
  // Each frame: one face of the most useful probe that is not captured yet; then use the best ready probe.
  function update(scene,x,z,studio){
   fallback=studio;
   if(!job){
    const want=pick(x,z),todo=want&&!want.env?want:list.find(p=>!p.env);
    if(todo)job={p:todo,face:0}
   }
   if(job){
    capture(scene,job.p,job.face++);
    if(job.face===6){job.p.env=pm.fromCubemap(rt.texture).texture;job=null}
   }
   const p=pick(x,z);
   if(p&&p.env){
    if(p!==active){active=p;U.rfProbe.value.copy(p.pos);U.rfBoxMin.value.copy(p.min);U.rfBoxMax.value.copy(p.max)}
    U.rfBoxOn.value=1;scene.environment=p.env
   }else{U.rfBoxOn.value=0;scene.environment=studio}
  }
  return {reset,add,update,get count(){return list.length},get ready(){return list.filter(p=>p.env).length},get active(){return active}}
 }

 // ---- planar reflection of the floor (y = 0), after three's Reflector with an oblique near plane
 function Planar(engine){
  const cam=new Q.PerspectiveCamera(),plane=new Q.Plane(new Q.Vector3(0,1,0),-.012),clip=new Q.Vector4(),q=new Q.Vector4();
  const bias=new Q.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
  let rt=null;
  function render(scene,view,w,h){
   if(!rt||rt.width!==w||rt.height!==h){rt?.dispose();rt=new Q.WebGLRenderTarget(w,h,{type:Q.HalfFloatType})}
   const pos=new Q.Vector3().setFromMatrixPosition(view.matrixWorld);
   if(pos.y<.05)return;
   const rot=new Q.Matrix4().extractRotation(view.matrixWorld);
   const look=new Q.Vector3(0,0,-1).applyMatrix4(rot).add(pos),up=new Q.Vector3(0,1,0).applyMatrix4(rot);
   cam.position.set(pos.x,-pos.y,pos.z);cam.up.set(up.x,-up.y,up.z);cam.lookAt(look.x,-look.y,look.z);
   cam.fov=view.fov;cam.aspect=view.aspect;cam.near=view.near;cam.far=view.far;cam.updateProjectionMatrix();cam.updateMatrixWorld();
   // oblique near plane: nothing below the floor is drawn into the reflection
   const p=plane.clone().applyMatrix4(cam.matrixWorldInverse);clip.set(p.normal.x,p.normal.y,p.normal.z,p.constant);
   const m=cam.projectionMatrix.elements;
   q.x=(Math.sign(clip.x)+m[8])/m[0];q.y=(Math.sign(clip.y)+m[9])/m[5];q.z=-1;q.w=(1+m[10])/m[14];
   clip.multiplyScalar(2/clip.dot(q));m[2]=clip.x;m[6]=clip.y;m[10]=clip.z+1;m[14]=clip.w;
   U.rfPlanarMatrix.value.copy(bias).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
   U.rfPlanarOn.value=0;   // the floor must not sample itself while being drawn
   const tm=engine.toneMapping;engine.toneMapping=Q.NoToneMapping;
   engine.setRenderTarget(rt);engine.clear();engine.render(scene,cam);engine.toneMapping=tm;
   U.rfPlanar.value=rt.texture;U.rfPlanarOn.value=1
  }
  return {render,off(){U.rfPlanarOn.value=0},dispose(){rt?.dispose();rt=null}}
 }

 // ---- screen-space reflections
 // Pre-pass: view normal and reflectivity of every opaque and glass surface (half resolution).
 const pre=new Q.ShaderMaterial({uniforms:{reflectivity:{value:0}},
  vertexShader:`varying vec3 vN;
   #include <common>
   void main(){
    #include <beginnormal_vertex>
    #include <defaultnormal_vertex>
    #include <begin_vertex>
    #include <project_vertex>
    vN=normalize(transformedNormal);
   }`,
  fragmentShader:`uniform float reflectivity;varying vec3 vN;
   void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;gl_FragColor=vec4(n*.5+.5,reflectivity);}`});
 // How much a material takes part in screen-space reflections (0..1): glossy, metal and glass only.
 function reflectivity(m){
  if(!m)return 0;
  if(m.userData.ssr!=null)return m.userData.ssr;
  const r=m.roughness??1;
  return m.metalness>.5?Math.max(0,.7-r):Math.max(0,.45-r)*.8
 }
 function hook(r,s,c,g,material,group){if(material===pre){pre.uniforms.reflectivity.value=reflectivity(this.material);pre.uniformsNeedUpdate=true}}
 function hookScene(scene){scene.traverse(o=>{if(o.isMesh&&o.onBeforeRender!==hook)o.onBeforeRender=hook})}
 const SSR_FS=`varying vec2 vUv;uniform sampler2D tDepth,tColor;uniform mat4 proj;uniform vec2 tanFov,res,texel;uniform float near,far,maxDist,exposure;
  float vz(float d){return (near*far)/((far-near)*d-far);}
  vec3 vpos(vec2 uv,float d){float z=vz(d);return vec3((uv*2.-1.)*tanFov*(-z),z);}
  float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){
   float refl=clamp((.98-texture2D(tColor,vUv).a)/.9,0.,1.);
   if(refl<.02){gl_FragColor=vec4(0.);return;}
   float d=texture2D(tDepth,vUv).x;if(d>=.9999){gl_FragColor=vec4(0.);return;}
   vec3 P=vpos(vUv,d);
   vec3 l=P-vpos(vUv-vec2(texel.x,0.),texture2D(tDepth,vUv-vec2(texel.x,0.)).x),r=vpos(vUv+vec2(texel.x,0.),texture2D(tDepth,vUv+vec2(texel.x,0.)).x)-P;
   vec3 b=P-vpos(vUv-vec2(0.,texel.y),texture2D(tDepth,vUv-vec2(0.,texel.y)).x),t2=vpos(vUv+vec2(0.,texel.y),texture2D(tDepth,vUv+vec2(0.,texel.y)).x)-P;
   vec3 N=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(b.z)<abs(t2.z)?b:t2));if(dot(N,P)>0.)N=-N;
   vec3 V=normalize(P),R=reflect(V,N);
   float nv=clamp(dot(N,-V),0.,1.),F=.04+.96*pow(1.-nv,5.);
   float stepLen=maxDist/float(STEPS),t=stepLen*(.5+ign(gl_FragCoord.xy)),hit=0.;vec2 huv=vec2(0.);
   for(int i=0;i<STEPS;i++){
    vec3 X=P+R*t;
    if(X.z>-near)break;
    vec4 c=proj*vec4(X,1.);vec2 suv=c.xy/c.w*.5+.5;
    if(suv.x<0.||suv.x>1.||suv.y<0.||suv.y>1.)break;
    float sz=vz(texture2D(tDepth,suv).x),dz=sz-X.z;
    if(dz>0.&&dz<.12+t*.06){
     float lo=t-stepLen,hi=t;                   // refine between the last miss and this hit
     for(int k=0;k<5;k++){float m=(lo+hi)*.5;vec3 Y=P+R*m;vec4 cc=proj*vec4(Y,1.);vec2 u=cc.xy/cc.w*.5+.5;
      if(vz(texture2D(tDepth,u).x)-Y.z>0.)hi=m;else lo=m;}
     vec3 Y=P+R*hi;vec4 cc=proj*vec4(Y,1.);huv=cc.xy/cc.w*.5+.5;hit=1.;t=hi;break;
    }
    t+=stepLen*(1.+float(i)*.04);
   }
   if(hit<.5){gl_FragColor=vec4(0.);return;}
   vec2 e=smoothstep(0.,.12,huv)*smoothstep(0.,.12,1.-huv);
   float conf=e.x*e.y*(1.-smoothstep(.6,1.,t/maxDist))*smoothstep(-.2,.15,-R.z)*refl;
   gl_FragColor=vec4(texture2D(tColor,huv).rgb*F,conf);
  }`;
 // Temporal resolve: reproject last frame's result, clamp it to this frame's neighbourhood, blend.
 const RESOLVE_FS=`varying vec2 vUv;uniform sampler2D tCur,tHist,tDepth;uniform mat4 reproject;uniform vec2 texel,tanFov;uniform float near,far,blend;
  float vz(float d){return (near*far)/((far-near)*d-far);}
  void main(){
   vec4 c=texture2D(tCur,vUv),lo=c,hi=c;
   for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec4 s=texture2D(tCur,vUv+vec2(x,y)*texel);lo=min(lo,s);hi=max(hi,s);}
   vec4 avg=vec4(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)avg+=texture2D(tCur,vUv+vec2(x,y)*texel);avg/=9.;
   float d=texture2D(tDepth,vUv).x;float z=vz(d);
   vec4 p=reproject*vec4((vUv*2.-1.)*tanFov*(-z),z,1.);vec2 puv=p.xy/p.w*.5+.5;
   vec4 h=texture2D(tHist,puv);h=clamp(h,lo,hi);
   float ok=step(0.,puv.x)*step(puv.x,1.)*step(0.,puv.y)*step(puv.y,1.)*step(d,.9999);
   gl_FragColor=mix(mix(c,avg,.5),h,blend*ok);
  }`;
 return {U,patch,glass,Probes,Planar,pre,hookScene,reflectivity,SSR_FS,RESOLVE_FS}
})();
