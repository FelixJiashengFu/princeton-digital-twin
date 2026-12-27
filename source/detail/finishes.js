// The same CC0 surface samples serve the whole campus. Decode once, preserve
// instance tints and project the scans in metres. No external fetches on entry.
const surfaceScans=new Map();
let paintedFaces=null;
function prepareFinishes(redraw){
  if(surfaceScans.size||typeof window==='undefined')return;
  if(window.ATLAS_OILS){
    paintedFaces=new Image();
    paintedFaces.src=window.ATLAS_OILS;
    paintedFaces.addEventListener('load',()=>redraw?.(),{once:true});
  }
  for(const [key,[rgb,uri]] of Object.entries(window.ATLAS_FINISHES||{})){
    const scan={mean:rgb[0]*.299+rgb[1]*.587+rgb[2]*.114,ready:{value:0}};
    const tex=new THREE.TextureLoader().load(uri,()=>{
      scan.ready.value=1;redraw?.();
    });
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.anisotropy=6;tex.userData.atlasShared=true;
    surfaceScans.set(key,Object.assign(scan,{tex}));
  }
}
function scannedSurface(mat){
  const layer=mat.userData.scan;
  if(!layer)return;
  const [name,scale,gain,bump]=layer,s=surfaceScans.get(name);
  if(!s)return;
  const prev=mat.onBeforeCompile;
  // localShader already assigns the program key. All surfaces in each
  // family use one program and differ only in their scan uniforms.
  mat.onBeforeCompile=sh=>{
    prev(sh);
    Object.assign(sh.uniforms,{uScan:{value:s.tex},uRatio:{value:new THREE.Vector4(1/scale,s.mean,gain,bump)},uReady:s.ready});
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
      uniform sampler2D uScan;
      uniform vec4 uRatio;
      uniform float uReady;`).replace('#include <roughnessmap_fragment>',`
      vec3 sampleRgb=texture2D(uScan,surf*uRatio.x).rgb;
      float heightSample=dot(sampleRgb,vec3(.299,.587,.114));
      float rel=(heightSample/uRatio.y-1.)*uRatio.z;
      float sampleFade=uReady*(1.-smoothstep(.19,.78,length(fwidth(surf))*uRatio.x));
      diffuseColor.rgb*=max(vec3(.20),1.+sampleFade*(clamp(rel,-.75,1.4)+(sampleRgb-heightSample)*.12));
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor-.125*rel*sampleFade,.14,1.);
    `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      // Derivative of the sampled luminance, faded out at oblique angles.
      vec3 pu=dFdx(-vViewPosition),pv=dFdy(-vViewPosition);
      vec3 aNormal=cross(pv,normal),bNormal=cross(normal,pu);
      float parity=dot(pu,aNormal);
      vec3 gradient=(aNormal*dFdx(heightSample)+bNormal*dFdy(heightSample))*sign(parity);
      normal=normalize(normal-gradient*(sampleFade*uRatio.w/max(abs(parity),.0000001)));
    `);
  };
}
function interiorScan(info,key){
  const sets={
    oak:['veneer',1.83,1.6,.004],wood:['walnut',2.06,.52,.002],lining:['veneer',2.12,1.1,.004],
    stone:['sandstone',3.05,1.24,.029],ashlar:['ashlar',2.62,1.3,.048],chalk:['chalk',2.72,1.5,.023],
    wall:info.type==='chapel'?['chalk',3.3,1.63,.028]:['plaster',1.7,1.37,.007],
    shell:['plaster',2.23,1.08,.006],roof:['plaster',2.58,1.21,.006],
    marble:['marble',2.74,1.26,.004],fabric:['leather',.78,.62,.003],
    parquet:['parquet',2.19,1.09,.003],boards:['maple',3.1,.86,.004],
    paleOak:['veneer',2.02,1.97,.005],walnut:['walnut',1.8,.75,.002],rug:['leather',.49,.39,.002]
  };
  if(key==='floor'){
    if(info.type==='rink')return null;
    if(['chapel','chemistry','science','gallery','lobby','astronomy'].includes(info.type))return sets.marble;
    return sets.boards;
  }
  return sets[key];
}
