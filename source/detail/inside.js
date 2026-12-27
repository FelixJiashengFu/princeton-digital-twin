// Build only the active scene. A collection of two connected rooms uses one
// floor coordinate system for drawing, route checks, links and the camera.
function createInterior(building,landmark,season) {
  const info=roomInfo(building);
  if(!info)return null;
  const {w,d,h,type,door,aw,ad,seed}=info;
  const scene=new THREE.Scene(),root=new THREE.Group();
  scene.add(root);
  scene.background=atlasColor(0xb9c9d3);
  const camera=new THREE.PerspectiveCamera(65,1,.047,125);
  const light={day:{value:1},slope:{value:.31},contact:{value:null}};
  const study=info.study,profile=study?.room;
  const k=makeKit(root,{decorate:roomFinishes(info,light)});
  const random=randomFor(seed);
  const wood=[0x8f5535,0x895538,0x945929,0x734527][seed%4],dark=[0x462819,0x492c1f,0x55341f,0x482e24][seed%4];
  const accent=({'27364709':0x23444f,'27364736':0x843533,'141297741':0x9e6031})[info.id]||
    [0x33534b,0x365366,0x843533,0x873929,0x79734d][seed%5];
  const glazing=new Set(),lamps=new Set(),solids=[];
  const name=landmark?.zh||(building.name==='未命名建筑'?'校园与街区':building.name);
  const signName=(landmark?.en||(/^[a-z0-9]/i.test(building.name)?building.name:'Princeton Atlas')).toUpperCase();
  const block=(x,z,width,depth,angle=0)=>solids.push({x,z,width,depth,angle,c:Math.cos(angle),s:Math.sin(angle)});
  const ctx={k,info,random,block,wood,dark,accent,season,glazing,lamps,signName,light};
  ctx.f=furniture(ctx);ctx.arch=architecture(ctx);
  const mirrors=studioReflections(ctx);ctx.reflect=mirrors.add;
  const builders={council:councilRoom,debate:councilRoom,library:readingHall,modernLibrary:readingHall,rotunda,
    chapel:vaultedNave,astronomy:astronomyHall,lecture,gallery,dining,gym:sportsHall,rink:sportsHall,
    science:scienceAtrium,chemistry:scienceAtrium,concert:performanceHall,theater:performanceHall};
  let galleries=[],level=0;
  try{
    const custom=profile&&STUDY_BUILDERS[profile];
    if(custom)ctx.a=architecturalKit(ctx);
    ctx.arch.suite(!!custom);
    (custom||builders[type]||lounge)(ctx);
    if(!ctx.customAnnex)sideRoom(ctx);
    galleries=ctx.upper||upperGalleries(ctx);
    k.flush();
    if(typeof window!=='undefined')light.contact.value=contactMap(info,solids);
  }catch(error){k.dispose();throw error;}
  const sun=new THREE.DirectionalLight(0xffe7bf,2),ambient=new THREE.HemisphereLight(0xfff4e9,0xd0b598,1.64);
  sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
  const span=Math.hypot(w*.61,d*.6+ad);
  Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.5,far:145});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00011;sun.shadow.normalBias=.019;sun.shadow.radius=2;
  const fill=new THREE.DirectionalLight(0xc9e4ff,.847);
  fill.position.set(-4,3,-1);
  scene.add(ambient,sun,sun.target,fill);
  const practical=[];
  for(const z of [-d*.281,d*.192,d/2+ad/2]){
    const p=new THREE.PointLight(0xffc689,0,Math.min(19,w*1.11),1.732);
    p.position.set(0,z>d/2?2.72:Math.min(h*.567,4.75),z);
    scene.add(p);practical.push(p);
  }
  function illuminate(time) {
    mirrors.invalidate();
    const daylight=clamp(Math.min((time-6)/1.73,(20.3-time)/2.26),0,1);
    const gold=clamp(Math.max((8.65-time)/2.4,(time-16.5)/2.28),0,1);
    const slope=.17+.026*(time-6);
    light.day.value=daylight;light.slope.value=slope;
    sun.position.set(-40,29+daylight*16,-slope*40);
    sun.color.setHex(0xffefd5).lerp(atlasColor(0xffac69),gold);
    sun.intensity=.186+daylight*(1.77-.47*gold);
    fill.intensity=.33+.48*daylight;
    ambient.color.setHex(0x98a9cd).lerp(atlasColor(0xfff8ef),daylight);
    ambient.intensity=.755+1.096*daylight;
    if(ctx.lightRig){
      const [sky,primary,bounce]=ctx.lightRig;
      ambient.intensity*=sky;sun.intensity*=primary;fill.intensity*=bounce;
    }
    for(const [i,p]of practical.entries())p.intensity=(i===2?12.5:23*(ctx.lightRig?.[3]??1))*(1.54-daylight);
    for(const m of glazing) m.color.setHex(type==='chapel'||type==='rotunda'?0x617db0:0x284066)
      .lerp(atlasColor(0xffffff),daylight).lerp(atlasColor(0xffb881),daylight*gold*.54);
    const sky=k.mats.get('sky');
    if(sky)sky.color.setHex(0x1f4263).lerp(atlasColor(0xf8ffff),daylight).lerp(atlasColor(0xffb488),daylight*gold*.52);
    for(const m of lamps)m.opacity=.19+.311*(1-daylight);
    ctx.onLight?.({time,daylight,gold,ambient,fill,sun,practical});
    sun.shadow.needsUpdate=true;
  }
  const radius=.288,mainEnd=d*.5;
  function free(x,z,padding=radius) {
    if(level)return galleries[level-1].free(x,z,padding);
    if(!Number.isFinite(x)||!Number.isFinite(z)||z< -mainEnd+padding+.311||z>mainEnd+ad-padding-.293)return false;
    if(Math.abs(x)>(z>mainEnd?aw:w)/2-padding-.38)return false;
    if(Math.abs(z-mainEnd)<padding+.207&&Math.abs(x)>door/2-padding-.062)return false;
    if(type==='rotunda'&&z<mainEnd&&Math.abs(x)+Math.abs(z)>w*.648)return false;
    for(const b of solids){
      const a=x-b.x,c=z-b.z;
      const dx=Math.max(0,Math.abs(a*b.c-c*b.s)-b.width/2);
      const dz=Math.max(0,Math.abs(a*b.s+c*b.c)-b.depth/2);
      if(dx*dx+dz*dz<padding*padding)return false;
    }
    return true;
  }
  const pose={x:0,z:0,yaw:0,pitch:0};
  const elevation=(x,z)=>level?galleries[level-1].y:ctx.terrain?.(x,z)||0;
  function move(dx,dz) {
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.115));
    for(let j=0;j<n;j++){
      if(free(pose.x+dx/n,pose.z))pose.x+=dx/n;
      if(free(pose.x,pose.z+dz/n))pose.z+=dz/n;
    }
  }
  function teleport(x,z,yaw,pitch){
    if(!free(x,z)||![yaw,pitch].every(Number.isFinite))return false;
    Object.assign(pose,{x,z,yaw:yaw%TAU,pitch:clamp(pitch,-1.41,1.49)});return true;
  }
  const stops=[];
  function point(label,x,z,tx,ty,tz) {
    let found=false;
    for(let i=0;i<=40&&!found;i++){
      const n=i===0?1:16;
      for(let j=0;j<n;j++){
        const px=x+Math.sin(j*TAU/n)*i*.194,pz=z+Math.cos(j*TAU/n)*i*.194;
        if(!free(px,pz,.401)||((z>mainEnd)!==(pz>mainEnd)))continue;
        const yaw=Math.atan2(tx-px,pz-tz),pitch=Math.atan2(ty-elevation(px,pz)-1.61,Math.max(.12,Math.hypot(tx-px,tz-pz)));
        stops.push({label,x:px,z:pz,yaw,pitch:clamp(pitch,-1.32,1.439)});found=true;break;
      }
    }
  }
  if(ctx.views)for(const entry of ctx.views)point(...entry);
  else {
  const primaryH=({chapel:5.512,council:3.57,library:3.54,chemistry:4.326,science:4.19,rotunda:3.849,astronomy:3.313,concert:3.14,theater:3.16,house:1.523,lecture:2.345})[type]||Math.min(3.6,h*.426);
  const sport=['gym','rink'].includes(type);
  point('全景',sport?-w*.219:0,mainEnd-(sport?d*.165:1.203),0,primaryH,-d*.189);
  switch(type){
    case 'chapel':
      point('彩窗',0,-mainEnd+10,0,h*.491,-mainEnd);point('侧廊',w*.388,d*.263,w*.293,4.752,-d*.241);break;
    case 'rotunda':
      point('穹顶',0,1.2,0,h,0);point('斜角书架',0,-2.718,-w*.31,1.841,-5.59);break;
    case 'library':case 'modernLibrary':
      point('桌灯',.764,d*.32,w*.181,.915,d*.279);point('藏书',w*.226,d*.369,w*.472,1.783,d*.397);break;
    case 'chemistry':case 'science':
      point(type==='chemistry'?'分子':info.id==='428100743'?'太阳能':'晶格',0,3.923,0,h*.476,0);point('展台',w/2-5.014,-d/2+d/info.bays*.51,w/2-2.955,1.283,-d/2+d/info.bays*.5);break;
    case 'concert':case 'theater':
      point('舞台',0,-d*.15,0,1.791,-d*.351);point('观众席',-w*.343,d*.203,0,1.482,-d*.149);break;
    case 'rink':case 'gym':
      point(type==='rink'?'球门':'篮架',1.297,-d*.188,0,type==='rink'?.694:3.08,-d*.377);
      point('中场',w*.227,0,-w*.22,2.229,-d*.22);break;
    case 'astronomy':
      point('望远镜',-2.34,2.393,0,2.231,0);point('星空',0,3.075,0,h+3,0);break;
    case 'gallery':
      point('雕塑',1.11,-d*.073,0,2.242,-d*.256);point('画廊',w*.214,-d*.167,w*.5,2.56,-d*.2);break;
    case 'lecture':
      point('黑板',0,-d*.234,0,2.25,-mainEnd);point('课桌',.39,-d*.185,w*.232,.925,-d*.126);break;
    case 'dining':
      point('长桌',1.046,1.213,w*.225,.946,-.851);point('壁炉',0,-d*.319,0,1.391,-mainEnd);break;
    case 'council':case 'debate':
      point('讲台',0,-d*.209,0,2.427,-mainEnd);point('木席',.183,-d*.113,w*.341,1.251,d*.128);break;
    default:
      point('近看',0,-d*.104,0,1.73,-mainEnd);
      if(info.id==='141233380')point('线圈',0,d*.169,-w*.261,1.089,d*.297);
      else point('窗边',-.091,d*.1,-w*.38,1.356,-d*.169);
  }
  point(info.annex,0,mainEnd+ad-.967,0,Math.min(2.041,info.ah*.521),mainEnd-.831);
  point('回望',0,-d*.156,0,2.057,mainEnd);
  }
  function visit(index){
    const p=(level?galleries[level-1].stops:stops)[index];
    return p?teleport(p.x,p.z,p.yaw,p.pitch):false;
  }
  function changeLevel(n){
    if(!Number.isInteger(n)||n<0||n>galleries.length)return false;
    level=n;return visit(0);
  }
  if(!visit(0)){k.dispose();sun.shadow.dispose();throw new Error('Interior has no free entry: '+info.id);}
  const lens={zoom:1};
  function view(aspect){
    const fov=clamp((ctx.fov||63)+(1.4-aspect)*14,48,84);
    if(camera.aspect!==aspect||camera.fov!==fov||camera.zoom!==lens.zoom){camera.zoom=lens.zoom;camera.aspect=aspect;camera.fov=fov;camera.updateProjectionMatrix();}
    camera.position.set(pose.x,1.61+elevation(pose.x,pose.z),pose.z);
    camera.rotation.set(pose.pitch,-pose.yaw,0,'YXZ');camera.updateMatrixWorld();
  }
  function dispose(){light.contact.value?.dispose();mirrors.dispose();sun.shadow.dispose();k.dispose();scene.clear();}
  return {scene,root,camera,pose,lens,mirrors,solids,info,name,free,visit,teleport,move,view,illuminate,dispose,
    galleries,changeLevel,get level(){return level;},get deck(){return galleries[level-1];},
    get stops(){return level?galleries[level-1].stops:stops;},elevation,get floor(){return elevation(pose.x,pose.z);},
    get annex(){return !level&&pose.z>mainEnd;},get atExit(){return !level&&pose.z>mainEnd+ad-1.71&&Math.abs(pose.x)<1.52;}};
}
