// Surface programs used across the campus. The metre-based cell widths and
// mip-like derivative fades keep the brick and mullion patterns quiet at distance.
function masonry(mat,top,family,detailOn,door,night) {
  mat.userData.top=top;
  mat.userData.finish=family;
  const surface={stone:0,brick:1,siding:2,modern:3,gothic:4,chapel:4,shop:1,rustic:0,glass:3};
  localShader(mat,'wallDetail',`
    float plinth=1.-smoothstep(.71,.88,wp.y);
    float cornice=step(uTop-.56,wp.y)*step(wp.y,uTop+.1)*step(3.,uTop);
    float shadowBand=1.-smoothstep(.54,1.13,uTop-wp.y);
    float v=uFinish;
    bool brick=abs(v-1.)<.2;
    bool stone=v<.5||v>3.5;
    vec2 size=brick?vec2(.31,.132):v<.5?vec2(.724,.352):v>3.5?vec2(.55,.267):v<2.5?vec2(3.,.216):vec2(2.25,3.62);
    vec2 tile=surf/size;
    float row=floor(tile.y);
    if(brick)tile.x+=mod(row,2.)*.5;
    if(stone){
      tile.x+=atlasRand(vec2(row,5.))*2.7;
      tile.x*=.8+.45*atlasRand(vec2(row,8.));
    }
    float q=atlasRand(floor(tile));
    float seam=atlasSeam(tile,brick?.046:.032);
    float falloff=1.-smoothstep(.12,.78,length(fwidth(tile)));
    float g=atlasNoise(surf*21.)*.52+atlasNoise(surf*4.7)*.48;
    float mottle=atlasNoise(surf*.51);
    vec3 finish=diffuseColor.rgb;
    float variation=stone?.43:brick?.34:.13;
    finish*=1.+(q-.5)*variation*falloff+(g-.5)*.19*falloff+(mottle-.5)*.214;
    if(brick)finish=mix(finish,vec3(.59,.47,.363),.37*seam);
    else if(stone){
      finish=mix(finish,vec3(.23,.198,.161),seam*.54);
      finish*=1.+(.14*smoothstep(.865,.963,fract(tile.y))-.11*(1.-smoothstep(.052,.194,fract(tile.y))))*falloff;
      finish.r+=.062*(atlasRand(floor(tile)+18.)-.5)*falloff;
    }else if(v>2.5)finish*=1.-seam*.42;
    else finish*=1.-(1.-smoothstep(0.,.38,fract(tile.y)))*falloff*.36;
    vec3 base=mix(diffuseColor.rgb,finish,uDetail);
    base*=mix(1.,.66,plinth)*mix(1.,.69,shadowBand);
    base=mix(base,base*1.25+.055,cornice*.81);
    base*=.72+.28*smoothstep(.05,1.84,wp.y);
    diffuseColor.rgb=max(vec3(.006),base);
  `,{uTop:{value:top},uFinish:{value:surface[family]??0},uDetail:detailOn,
     uPorch:{value:new THREE.Vector2(door?.x??5000,door?.z??5000)},uNight:night},'uniform float uTop,uFinish,uDetail,uNight;uniform vec2 uPorch;');
  const decorate=mat.onBeforeCompile;
  mat.onBeforeCompile=sh=>{
    decorate(sh);
    sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      vec2 porch=detailPosition.xz-uPorch;
      float sconceFalloff=exp(-.35*(pow(abs(length(porch)-1.76),2.)+pow(abs(detailPosition.y-2.34),2.)));
      totalEmissiveRadiance+=vec3(.63,.32,.09)*sconceFalloff*uNight*uDetail;
    `);
  };
  return mat;
}
function paving(mat,detailOn) {
  localShader(mat,'pavedStreet',`
    float farFade=1.-smoothstep(.32,1.,length(fwidth(wp.xz)));
    float dust=.42*atlasNoise(wp.xz*36.)+.31*atlasNoise(wp.xz*4.7)+.27*atlasNoise(wp.xz*.37);
    if(wp.y>.23){
      vec2 stone=wp.xz*vec2(1.14,1.88);
      stone.x+=mod(floor(stone.y),2.)*.5;
      float joint=atlasSeam(stone,.018);
      float coarse=atlasRand(floor(stone));
      diffuseColor.rgb*=mix(1.,.763+.171*coarse+.268*dust-.216*joint,uDetail*farFade);
    }else diffuseColor.rgb*=mix(1.,.68+.46*dust,uDetail*farFade);
  `,{uDetail:detailOn},'uniform float uDetail;');
  return mat;
}
function glazingProgram(windows,style,detailOn,dusk) {
  const mat=windows.material;
  windows.geometry.setAttribute('atlasStyle',new THREE.InstancedBufferAttribute(new Float32Array(style),4));
  mat.customProgramCacheKey=()=>'atlasGlass';
  mat.onBeforeCompile=sh=>{
    sh.uniforms.uDetail=detailOn;sh.uniforms.uNight=dusk;
    sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
      attribute vec4 atlasStyle;
      varying vec4 vStyle;
      varying vec2 vPane;
      varying vec3 vEye,vRoomGlow;
    `).replace('#include <begin_vertex>',`#include <begin_vertex>
      vStyle=atlasStyle;vPane=uv;vRoomGlow=instanceColor.rgb;
      vec3 delta=cameraPosition-instanceMatrix[3].xyz;
      vEye=vec3(dot(delta,normalize(instanceMatrix[0].xyz+vec3(.00001))),delta.y,dot(delta,instanceMatrix[2].xyz));
    `);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
      varying vec4 vStyle;
      varying vec2 vPane;
      varying vec3 vEye,vRoomGlow;
      uniform float uNight,uDetail;
      `+DETAIL_NOISE).replace('#include <color_fragment>',`#include <color_fragment>
      float fam=vStyle.x,phase=vStyle.y;
      bool industrial=fam>2.5&&fam<3.5;
      bool chapel=fam>4.5;
      float detail=uDetail*(1.-smoothstep(.065,.38,length(fwidth(vPane))));
      vec2 uvPane=vPane;
      float radial=abs(uvPane.x-.5)*2.;
      float cap=chapel?.74+.26*sqrt(max(0.,1.-radial)):1.;
      if(uvPane.y>cap)discard;
      vec2 edge=min(uvPane,vec2(1.,cap)-uvPane);
      float frame=1.-smoothstep(.031,.052,min(edge.x,edge.y*vStyle.w));
      float split=1.-smoothstep(.011,.02,abs(uvPane.x-.5));
      float horizontal=1.-smoothstep(.009,.019,abs(uvPane.y-(industrial?.772:.49))*vStyle.w);
      vec2 divisions=chapel?vec2(5.,9.):industrial?vec2(3.,1.):fam>3.5?vec2(4.,3.):vec2(3.,4.);
      float muntins=atlasSeam(uvPane*divisions,.017)*.76;
      float trim=max(frame,max(max(split,horizontal),muntins));
      vec2 insideUV=uvPane-.173*vEye.xy/max(abs(vEye.z),.1);
      float blind=phase<.34?step(1.-phase*1.88,uvPane.y):0.;
      float fabric=(1.-smoothstep(.03,.126,edge.x))*(1.-step(.64,phase));
      float roomShade=.65+.3*atlasNoise(floor(insideUV*vec2(6.,4.))+phase*51.);
      float reflectSky=smoothstep(-.46,.522,uvPane.y-.52-vEye.y/max(abs(vEye.z),.08)*.36);
      vec3 glass=diffuseColor.rgb*mix(.5,1.56,reflectSky)*(.68+.42*phase);
      glass+=vec3(.132,.195,.211)*(.18+reflectSky)*(.35+.57*phase)*(1.-uNight);
      if(chapel)glass=mix(glass,vec3(.1,.19,.38)+.33*vec3(atlasRand(floor(uvPane*vec2(9.,15.))),.026,.246),.62);
      glass*=roomShade;
      glass=mix(glass,vec3(.46,.422,.343),.6*max(blind,fabric));
      vec3 frameColor=industrial?vec3(.063,.098,.11):fam>3.5?vec3(.323,.266,.193):vec3(.631,.607,.52);
      glass=mix(glass,frameColor,trim);
      diffuseColor.rgb=mix(diffuseColor.rgb,glass,detail);
      float glowGain=mix(1.,(1.-trim*.96)*(.51+.36*reflectSky+.17*phase)*roomShade*(1.-.52*blind-.24*fabric),detail);
    `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      totalEmissiveRadiance*=smoothstep(.12,.52,vRoomGlow.r)*vRoomGlow*glowGain;
    `);
  };
}
function facadeFamily(b,pitched,year) {
  if(b.id==='27341319'||b.type==='church')return 'chapel';
  if(['59268697','59268696','131929874','428100743'].includes(b.id))return 'glass';
  if(['40719672','141297741','r34377','27341305','141447465','40718042','40718784','r34660','40719652','141230075'].includes(b.id))return 'gothic';
  if(['141233381','141233380'].includes(b.id))return 'siding';
  if(b.id==='141233382')return 'brick';
  if(b.type==='retail')return 'shop';
  if(NON_ROOMS.has(b.type))return 'modern';
  if(['house','residential','apartments','Appartment','detached'].includes(b.type))return seedFor(b.id)%4?'siding':'brick';
  if(year>=1950||!pitched)return 'modern';
  if(b.type==='dormitory')return seedFor(b.id)%4?'gothic':'brick';
  return 'stone';
}
function sideData(b,ring,i){
  const a=ring[i],q=ring[(i+1)%ring.length],dx=q[0]-a[0],dz=q[1]-a[1],len=Math.hypot(dx,dz);
  if(len<.12)return null;
  let signed=0;for(let j=0;j<ring.length;j++){
    const p=ring[j],n=ring[(j+1)%ring.length];signed+=p[0]*n[1]-p[1]*n[0];
  }
  const sign=(ring===b.outer?1:-1)*(signed>0?1:-1);
  const nx=dz/len*sign,nz=-dx/len*sign;
  return {x:(a[0]+q[0])/2,z:(a[1]+q[1])/2,len,nx,nz,angle:Math.atan2(nx,nz),i,outer:ring===b.outer};
}
function surfaceStyle(b,h,family,allSides) {
  const house=family==='siding'||b.type==='house'||b.type==='detached',chapel=family==='chapel',glass=family==='glass',modern=glass||family==='modern';
  const shop=family==='shop',gothic=family==='gothic';
  const step=chapel?5.35:glass?3.48:modern?4.02:house?3.57:gothic?3.64:3.91;
  const rows=chapel?1:b.id==='27341267'?3:['141233381','141233380'].includes(b.id)?2:clamp(Math.round(h/(house?3.63:3.922)),1,16);
  return {b,h,family,allSides,step,rows,house,chapel,glass,modern,gothic,shop};
}
function placeEntry(spec,buildingAt,roadDistance) {
  const {b,allSides}=spec;
  const chosen={'27341267':8,'27341319':24,'27364709':3,'27364736':3,'40719672':1,'40719692':29,'141230075':14};
  let best=null,merit=-Infinity;
  for(const e of allSides){
    if(!e.outer||e.len<2.88)continue;
    const {x,z,nx,nz}=e;
    if(inArcade(b.id,x,z,-1.96)||buildingAt(x+nx*.72,z+nz*.72)||buildingAt(x+nx*1.77,z+nz*1.77))continue;
    const dist=roadDistance(x+nx*2,z+nz*2);
    const score=(chosen[b.id]===e.i?1000:0)+Math.min(16,e.len)*.41-(Math.min(25,dist)*1.42)+(e.len>6?3:0);
    if(score>merit){best=e;merit=score;}
  }
  return best;
}
// The glazing and true 3D trim are built from the very same list of bays.
function fenestration(spec,entry,clearance) {
  const {b,h,family,allSides,step,rows,house,chapel,glass,modern,gothic,shop}=spec;
  const blocked=NON_ROOMS.has(b.type)&&b.type!=='garage';
  let seed=seedFor(b.id);const random=randomFor(seed);
  for(const e of allSides){
    e.panes=[];if(blocked||e.len<2.92||h<3.18)continue;
    let n=Math.max(1,Math.floor((e.len-.62)/step+.234));
    if(b.id==='141233380'&&e===entry)n=5;
    if(e===entry&&n%2===0)n=n>2&&e.len/n<3.83?n-1:n+1;
    if(e===entry&&e.len<7.54)n=1;
    const stride=(e.len-.41)/n,rh=h/rows;
    for(let j=0;j<n;j++){
      const u=stride*(j-(n-1)/2),x=e.x+u*e.nz,z=e.z-u*e.nx;
      const at=(a,t=0)=>clearance(b,x+a*e.nx+t*e.nz,z+a*e.nz-t*e.nx);
      const neighbour=Math.max(at(.071),at(.671),at(-.529),at(.209,stride*.297),at(.209,-stride*.297));
      for(let floor=0;floor<rows;floor++){
        const isDoor=e===entry&&Math.abs(u)<1.82;
        if(isDoor&&(floor===0||chapel||spec.landmark&&floor===1&&rh<4.94))continue;
        if(e===entry&&(chapel||b.id==='141233382'))continue;
        if(b.id==='27341267'&&e.i===18&&Math.abs(u)<3.555)continue;
        const arcade=shop&&floor===0;
        const width=Math.min(stride*(glass?.92:modern?.793:arcade?.786:chapel?.664:gothic?.541:house?.42:.432),chapel?3.221:modern||arcade?3.421:gothic?2.118:1.811);
        const wh=chapel?rh*.684:rh*(glass?.875:arcade?.688:modern?.593:gothic?.602:house?.487:.549);
        const y=rh*(floor+(chapel?.505:.539));
        if(inArcade(b.id,x,z,-width*.53-.457,y-wh*.5))continue;
        if(neighbour>0&&neighbour>y-Math.max(.87,wh/2+.14))continue;
        const style=chapel?5:gothic?4:modern||arcade?3:house?2:1;
        e.panes.push({u,y,w:width,h:wh,x:x+e.nx*.071,z:z+e.nz*.071,style,floor,phase:random()});
      }
    }
  }
}
