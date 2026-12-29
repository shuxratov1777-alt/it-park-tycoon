// Material library of the 3D walk: physically based materials from the CC0 maps in assets/materials.js.
// Materials.get(name, colour, options) gives one shared material per name and colour.
// Names: oak, walnut, concrete, marble, tiles, paint, leather, carpet, fabric, steel, aluminium, plastic, rubber;
// Materials.glass({frosted}) for glazing.
//
// The 3D floors are built from stretched boxes, so the boxes' own UVs would smear any texture.
// All maps are therefore projected in world metres along the face's main axis (one tile = `size`
// metres of the real material). Normal maps use three's screen-space tangent frame, which works for
// any such mapping. Imperfections (smudges, scratches) change the roughness of glossy materials and
// a large, slow variation breaks the repeat of every map.
const Materials=(()=>{
 const Q=THREE,M=window.MATERIAL_MAPS||null,loader=new Q.TextureLoader(),texCache=new Map(),matCache=new Map();
 function tex(url,srgb){
  if(!url)return null;
  if(!texCache.has(url)){
   const t=loader.load(url);t.wrapS=t.wrapT=Q.RepeatWrapping;t.anisotropy=8;
   t.colorSpace=srgb?Q.SRGBColorSpace:Q.NoColorSpace;texCache.set(url,t)
  }
  return texCache.get(url)
 }
 const imperfect=()=>M?tex(M.imperfections,false):null;
 // Physical parameters per material. rough/metal multiply the maps; smudge and scratch add roughness
 // where the imperfection map says so; vary is the large-scale colour variation (0.1 = ±10 %).
 const SPEC={
  oak:{normal:.55,rough:1.05,env:.55,smudge:.06,scratch:.12,vary:.08,ssr:.08},
  walnut:{normal:.55,rough:1.0,env:.6,smudge:.07,scratch:.12,vary:.08},
  concrete:{normal:.7,rough:1.0,env:.35,vary:.12},
  marble:{normal:.35,rough:.9,env:.85,smudge:.10,scratch:.06,vary:.06,ssr:.45,planar:.9},
  tiles:{normal:.6,rough:.95,env:.7,smudge:.05,vary:.07,ssr:.3,planar:.6},
  paint:{normal:.35,rough:1.0,env:.35,vary:.05},
  leather:{normal:.8,rough:.95,env:.55,smudge:.08,vary:.05},
  carpet:{normal:1.0,rough:1.0,env:.15,vary:.10},
  fabric:{normal:.9,rough:1.0,env:.25,sheen:.45,vary:.06},
  steel:{normal:.45,rough:1.0,env:1.0,metal:.8,smudge:.18,scratch:.10,vary:.03,color:'#eef0f1',roughBase:.44,ssr:.4},
  aluminium:{normal:.3,rough:1.0,env:.9,metal:1,smudge:.12,scratch:.06,vary:.03,color:'#d7dadc',roughBase:.32,ssr:.25},
  plastic:{normal:.25,rough:1.0,env:.45,smudge:.08,scratch:.05,vary:.04,ssr:0},
  rubber:{normal:.7,rough:1.0,env:.2,vary:.04}
 };
 // World-metre projection, applied to every map the material uses.
 function project(m,size,s){
  const key='lib:'+(s.moving?'m':'')+(s.grey||'')+size+':'+(s.smudge||0)+':'+(s.scratch||0)+':'+(s.vary||0)+':'+(s.roughBase||0);
  m.onBeforeCompile=sh=>{
   sh.uniforms.impMap={value:imperfect()};
   sh.vertexShader='varying vec3 matP;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    vec4 mp=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     mp=instanceMatrix*mp;
    #endif
    matP=(modelMatrix*mp).xyz${s.moving?'-modelMatrix[3].xyz':''};`);
   const uvs=c=>Q.ShaderChunk[c].replace(/v(Map|NormalMap|RoughnessMap|MetalnessMap|AoMap)Uv/g,'wuv');
   let f=sh.fragmentShader;
   f='varying vec3 matP;\nuniform sampler2D impMap;\nvec2 wuv;float impVary=0.,impSmudge=0.,impScratch=0.;\n'+f;
   f=f.replace('#include <map_fragment>',`
    vec3 face=abs(cross(dFdx(matP),dFdy(matP)));
    vec2 metres=face.y>max(face.x,face.z)?matP.xz:face.x>face.z?matP.zy:matP.xy;
    wuv=metres/${size.toFixed(3)};
    vec3 imp=texture2D(impMap,metres/.9).rgb;
    impSmudge=imp.r;impScratch=imp.g;impVary=texture2D(impMap,metres/7.3).b-.5;
    `+uvs('map_fragment')+`
    diffuseColor.rgb*=1.+impVary*${(2*(s.vary||0)).toFixed(3)};
    ${s.grey?`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.2126,.7152,.0722))),${s.grey.toFixed(3)});`:''}`);
   f=f.replace('#include <roughnessmap_fragment>',uvs('roughnessmap_fragment')+`
    roughnessFactor=clamp(roughnessFactor${s.roughBase?'*0.+'+s.roughBase.toFixed(3)+'+roughnessFactor*.35':''}+impSmudge*${(s.smudge||0).toFixed(3)}+impScratch*${(s.scratch||0).toFixed(3)},.04,1.);`);
   f=f.replace('#include <metalnessmap_fragment>',uvs('metalnessmap_fragment'));
   f=f.replace('#include <normal_fragment_begin>',uvs('normal_fragment_begin'));
   f=f.replace('#include <normal_fragment_maps>',uvs('normal_fragment_maps'));
   f=f.replace('#include <aomap_fragment>',uvs('aomap_fragment'));
   sh.fragmentShader=f;
   if(typeof Reflections!=='undefined')Reflections.patch(sh,{planar:s.planar,ssr:m.userData.ssr||0});
   if(m.userData.extraCompile)m.userData.extraCompile(sh)
  };
  m.customProgramCacheKey=()=>key+(s.planar||'')+':'+(m.userData.ssr||0)+(m.userData.extraKey||'')
 }
 function get(name,colour,o={}){
  const key=name+'|'+(colour||'')+'|'+JSON.stringify(o);
  if(matCache.has(key))return matCache.get(key);
  const s={...SPEC[name],...o},maps=M&&M[name];
  const useColour=!maps||maps.tint||s.metal>0||o.colour;
  const base=new Q.Color((useColour&&colour)||s.color||'#ffffff');
  const params={color:base,roughness:s.rough??1,metalness:s.metal??0,envMapIntensity:s.env??.5};
  let m;
  if(s.sheen){m=new Q.MeshPhysicalMaterial({...params,sheen:s.sheen,sheenRoughness:.8,sheenColor:base.clone().lerp(new Q.Color(1,1,1),.35)})}
  else m=new Q.MeshStandardMaterial(params);
  if(maps){
   m.map=tex(maps.color,true);m.normalMap=tex(maps.normal,false);m.normalScale.setScalar(s.normal??1);
   m.roughnessMap=m.metalnessMap=m.aoMap=tex(maps.orm,false);m.aoMapIntensity=.8;
   if(maps.tint)m.color.multiplyScalar(2);     // tinted detail maps have a mean of 0.5 in linear light
   project(m,maps.size*(o.scale||1),s)
  }else{                                       // maps missing: a plain material that still looks right
   m.roughness=s.roughBase??({steel:.35,aluminium:.4,marble:.3,tiles:.35,plastic:.45}[name]??.7)
  }
  // screen-space reflections: glossy plastic (screens, cups, counters) takes part, matte plastic not
  m.userData.ssr=name==='plastic'?Math.max(0,.4-(o.rough??1)*.5):(s.ssr||0);
  m.name='lib:'+name;matCache.set(key,m);return m
 }
 // Architectural glass: thin, clear, slightly green at grazing angles, with faint smudges.
 // Architectural glass: 10 mm panes; Fresnel reflection, transmission with a slight green, frosted bands scatter.
 function glass(o={}){
  const key='glass|'+JSON.stringify(o);
  if(matCache.has(key))return matCache.get(key);
  const m=new Q.MeshPhysicalMaterial({color:o.frosted?0xe4ebea:0xffffff,transparent:true,opacity:1,depthWrite:false,side:o.window?Q.DoubleSide:Q.FrontSide,
   roughness:o.frosted?.5:.02,metalness:0,ior:1.52,specularIntensity:1,envMapIntensity:1});
  m.userData.ssr=o.frosted?.15:.85;
  if(M){
   if(!o.frosted)m.roughnessMap=imperfect();
   project(m,.9,{smudge:0,scratch:0,vary:0});
   m.userData.extraCompile=sh=>{
    if(!o.frosted)sh.fragmentShader=sh.fragmentShader.replace('roughnessFactor=clamp(','roughnessFactor=clamp(.02+impSmudge*.2+0.*');
    if(typeof Reflections!=='undefined')Reflections.glass(sh,{frost:o.frosted?.62:0,thickness:o.window?.024:.01})
   };
   m.userData.extraKey='glass'+(o.frosted?'f':'')+(o.window?'w':'')
  }
  m.name='lib:glass';matCache.set(key,m);return m
 }
 return {get,glass,SPEC,ready:!!M,names:Object.keys(SPEC)}
})();
