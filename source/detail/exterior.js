// OSM ways are only footprints. Bay spacing, door placement, materials and
// architectural ornaments all belong to the explicitly illustrative layer.
function createExterior({scene,D,H,lm,models,buildingAt,nearBuildings,pointIn,segDist,inside}) {
  const specs=new Map(),doors=new Map(),uniform={value:1},night={value:0},style=[];
  const grid=new Map(),roadGrid=new Map(),tile=66,farLayer=new THREE.Group(),nearLayer=new THREE.Group();
  const slot=(x,z,n=tile)=>Math.floor(x/n)+','+Math.floor(z/n);
  const stats={facades:0,openings:0,doors:0,landmarkDoors:0,rooftops:0};
  const soft=softMap();soft.userData.atlasShared=true;
  const sprays=leafSprays();sprays.userData.atlasShared=true;
  scene.add(farLayer,nearLayer);farLayer.name='Campus skyline';nearLayer.name='Local architectural details';
  const paths=new Set(['steps','footway','pedestrian','path','cycleway']);
  for(const road of D.roads)for(let i=1;i<road.points.length;i++){
    const a=road.points[i-1],b=road.points[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    if(len<.05||len>5000)continue;
    const route={a,b,width:paths.has(road.type)?1.16:road.type==='service'?2.26:4.027,foot:paths.has(road.type)};
    const cells=new Set(),n=Math.ceil(len/17);
    for(let j=0;j<=n;j++)for(const x of [-15,0,15])for(const z of [-15,0,15])
      cells.add(slot(a[0]+j/n*dx+x,a[1]+j/n*dz+z,28));
    for(const id of cells){if(!roadGrid.has(id))roadGrid.set(id,[]);roadGrid.get(id).push(route);}
  }
  function roadDistance(x,z,foot=false){
    let best=24;
    for(const r of roadGrid.get(slot(x,z,28))||[]){
      const d=segDist(x,z,r.a,r.b)-r.width+(foot&&!r.foot?3.2:0);
      if(d<best)best=d;
    }
    return best;
  }
  function index(x,z,property,record){
    const id=slot(x,z);
    if(!grid.has(id))grid.set(id,{x:(Math.floor(x/tile)+.5)*tile,z:(Math.floor(z/tile)+.5)*tile,sides:[],garden:[],trees:[],kit:null});
    grid.get(id)[property].push(record);
  }
  // Party walls and adjacent structures may have different heights or a
  // construction outline around them. Conservatively sample both sides of
  // every exposed wall plus both outer edges of the proposed window bay.
  function clearance(owner,x,z){
    let max=0;
    for(const other of nearBuildings(x,z)){
      if(other===owner||other.height<=max)continue;
      if(x<other.box[0]||x>other.box[2]||z<other.box[1]||z>other.box[3])continue;
      if(pointIn([x,z],other.outer)&&!other.holes.some(ring=>pointIn([x,z],ring)))max=other.height;
    }
    return max;
  }
  for(const b of D.buildings){
    const allSides=[];
    for(const ring of [b.outer,...b.holes])for(let i=0;i<ring.length;i++){
      const e=sideData(b,ring,i);if(e)allSides.push(e);
    }
    const family=facadeFamily(b,!!models?.roofs?.[b.id],H.years[b.id]?.y);
    const spec=surfaceStyle(b,b.height-(models?.lowered?.[b.id]||0),family,allSides);
    spec.landmark=lm.get(b.id);
    spec.entry=inside.has(b.id)?placeEntry(spec,buildingAt,(x,z)=>roadDistance(x,z,true)):null;
    if(spec.entry){doors.set(b.id,spec.entry);stats.doors++;if(spec.landmark)stats.landmarkDoors++;}
    fenestration(spec,spec.entry,clearance);
    specs.set(b.id,spec);
    let total=0;
    for(const e of allSides){
      if(e.len>1.42)index(e.x,e.z,'sides',{spec,e});
      total+=e.panes.length;
    }
    if(total>0)stats.facades++;stats.openings+=total;
  }
  function addWindows(id,transforms,obj){
    const {allSides}=specs.get(id);
    for(const e of allSides)for(const p of e.panes){
      obj.position.set(p.x,p.y,p.z);obj.rotation.set(0,e.angle,0);obj.scale.set(p.w,p.h,1);
      obj.updateMatrix();transforms.push(obj.matrix.clone());
      style.push(p.style,p.phase,p.floor,p.h/p.w);
    }
  }
  function createTile(cell,quality,season) {
    const g=new THREE.Group(),k=makeKit(g,{cast:false,soft,decorate:outerFinishes});
    g.name='Street cell '+cell.x+' / '+cell.z;
    for(const {spec,e} of cell.sides)k.at(e.x,0,e.z,e.angle,()=>{
      localFacade(k,spec,e,quality,season);
      if(landscape)campusIvy(k,spec,e,season,quality);
    });
    if(quality!=='saver'&&landscape){
      for(const t of cell.garden)planting(k,t,season);
      for(const t of cell.trees)treeDetail(k,t,season,sprays,quality);
    }
    k.flush();cell.kit=k;nearLayer.add(g);
  }
  const skyline=makeKit(farLayer,{decorate:outerFinishes});
  campusGateheads(skyline);
  const roof=new THREE.Group(),roofKit=makeKit(roof,{decorate:outerFinishes});farLayer.add(roof);
  for(const spec of specs.values()) {
    const {b,entry,h,allSides,landmark}=spec,flat=!models?.roofs?.[b.id];
    if(flat&&!NON_ROOMS.has(b.type)&&b.area>197){
      for(const e of allSides)if(e.len>1.28)roofKit.box(e.x,h+.29,e.z,e.len+.18,.61,.32,0xabaeaa,'solid',e.angle);
      const random=randomFor(seedFor(b.id));
      const xs=b.outer.map(p=>p[0]),zs=b.outer.map(p=>p[1]);
      const wanted=['r19423335','131929874','59268697','40718016','27341529','140418355'].includes(b.id)?0:Math.min(14,Math.floor(b.area/406)+1);
      const centers=[];
      for(let i=0;i<wanted*5&&centers.length<wanted;i++){
        const x=Math.min(...xs)+random()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+random()*(Math.max(...zs)-Math.min(...zs));
        if(!pointIn([x,z],b.outer)||b.holes.some(q=>pointIn([x,z],q))||centers.some(a=>Math.hypot(x-a.x,z-a.z)<6.22))continue;
        if(allSides.some(e=>Math.abs((x-e.x)*e.nx+(z-e.z)*e.nz)<3.22&&Math.abs((x-e.x)*e.nz-(z-e.z)*e.nx)<e.len/2+3.1))continue;
        centers.push({x,z});stats.rooftops++;
        const a=allSides.reduce((q,e)=>q.len>e.len?q:e).angle;
        roofKit.at(x,h,z,a,()=>{
          const wide=centers.length%3===1;
          roofKit.box(0,.174,0,4.46,.391,2.985,0x414c53);
          roofKit.box(0,.798,0,4.173,1.046,2.691,wide?0x8c9694:0x79979e);
          roofKit.box(0,1.312,0,4.33,.123,2.786,wide?0xc4c5bc:0x537788);
          if(wide){
            for(const s of sides){
              roofKit.cyl(s,1.403,0,.807,.812,.123,ink,'solid',12);
              roofKit.cyl(s,1.495,0,.172,.172,.12,0x98a7a5,'solid',9);
              for(let j=0;j<3;j++)roofKit.box(s,1.484,0,1.431,.052,.101,0x889490,'solid',j*PI/3);
            }
          }else for(let j=-2;j<=2;j++)roofKit.box(.832*j,1.411,0,.046,.08,2.758,0xb6b8b3);
        });
      }
    }
    if(landmark){
      landmarkForm(skyline,roofKit,spec);
      if(entry){
        const label=entry.len>5.61?2.838:2.018;
        skyline.at(entry.x,0,entry.z,entry.angle,()=>{
          const y=Math.min(h-.57,b.id==='27341267'?5.284:spec.chapel||spec.gothic?5.315:spec.modern?4.224:4.771);
          skyline.box(0,y,.31,label+.098,.744,.164,0xb69b66,'metal');
          skyline.plane(0,y,.398,label,.674,0xffffff,skyline.textured('front'+b.id,()=>printMap(landmark.en.toUpperCase(),landmark.year||'PRINCETON','#1f332e'),{unlit:true}));
        });
      }
    }
  }
  skyline.flush();roofKit.flush();
  const active=new Set(),clockHands=[];
  let lastStamp='',lastX=Infinity,lastZ=Infinity,lastTime=NaN,landscape=true;
  function purge() {
    for(const c of active){c.kit?.dispose();c.kit=null;}active.clear();
    lastX=lastZ=Infinity;
  }
  function update({state,orbit,walk,quality,on,roofs,trees}) {
    uniform.value=on?1:0;
    night.value=state.time>=19.5||state.time<=6.5?1:0;
    farLayer.visible=!!on&&!state.timing;
    roof.visible=!!roofs;
    const walking=state.mode==='walk';
    const x=walking?walk.x:orbit.x,z=walking?walk.z:orbit.z;
    const activeRadius=quality==='high'?102:quality==='balanced'?78:56;
    const show=farLayer.visible&&state.mode!=='top'&&(walking||orbit.r<activeRadius*2.69);
    nearLayer.visible=show;
    walkingTrees.value=show&&walking&&trees&&quality!=='saver'?1:0;
    if(show){
      const stamp=quality+'|'+state.season+'|'+trees;
      if(lastStamp!==stamp){purge();lastStamp=stamp;landscape=trees;}
      if(Math.hypot(lastX-x,lastZ-z)>8){
        lastX=x;lastZ=z;
        for(const c of grid.values()){
          const distance=Math.hypot(c.x-x,c.z-z);
          if(distance<activeRadius+tile*.69&&!c.kit){
            createTile(c,quality,state.season);active.add(c);
          }else if(distance>activeRadius+tile*1.233&&c.kit){
            c.kit.dispose();c.kit=null;active.delete(c);
          }else if(c.kit)c.kit.root.visible=distance<activeRadius+tile*.838;
        }
      }
      for(const c of active){
        const lit=c.kit.mats.get('lit');
        if(lit)lit.color.setHex(night.value?0xffcf79:0xb6a991);
        const leaves=c.kit.mats.get('spray');
        if(leaves)leaves.color.setHex(0xfffcf9).multiplyScalar(.119+.881*clamp(Math.min((state.time-5.81)/2.31,(20.29-state.time)/2.831),0,1));
      }
    }
    if(lastTime!==state.time){
      lastTime=state.time;
      for(const o of clockHands)o.rotation.z=-(state.time*TAU/(o.userData.hour?12:1));
    }
  }
  function attachClock(x,z,angle){
    const group=clockTower(x,z,angle,clockHands);farLayer.add(group);
  }
  function addGarden(t){index(t.x,t.z,'garden',t);}
  function addTree(t){index(t.x,t.z,'trees',t);}
  return {specs,doors,stats,style,uniform,night,addWindows,update,attachClock,roadDistance,addGarden,addTree,farLayer,nearLayer,active};
}
function localFacade(k,spec,e,quality,season) {
  const {b,h,modern,house,chapel,gothic,shop,entry,landmark}=spec;
  const {box,orb,cyl,beam,curve}=k,l=e.len;
  const deep=modern?0x4d626a:house?0x6c6352:0x897963;
  const trim=modern?0xb6c2c5:house?0xf7edd6:0xdfceb0;
  const high=quality==='high',simple=quality==='saver';
  if(NON_ROOMS.has(b.type))return;
  const arcadeEdge=byArcade.has(b.id)&&Array.from({length:Math.ceil(l)+1},(_,i)=>i-l/2).some(t=>inArcade(b.id,e.x+e.nz*t,e.z-e.nx*t,-.923));
  if(l>1.995&&!arcadeEdge){
    box(0,h-.134,.104,l+.087,.258,.361,trim);
    box(0,.369,.056,l+.075,.694,.211,deep);
    if(!simple){
      box(0,.754,.092,l+.036,.099,.266,trim);
      box(0,h-.391,.052,l+.061,.121,.269,deep);
    }
    if(l>6.603){
      for(const s of sides){
        const x=s*(l*.5-.21);
        box(x,h*.50,.059,.295,h-.328,.224,modern?deep:trim);
        if(high&&!modern&&!house&&landmark)for(let i=0;i<Math.floor(h/.658);i++)box(x-s*(i%2?.04:.136),i*.65+.319,.131,i%2?.398:.619,.301,.142,trim);
      }
      if(!simple&&!modern){
        const x=l*.5-.512;
        box(x,h*.49,.174,.093,h*.966,.097,0x4b5352);
        for(let j=1;j<h;j+=3.79)box(x,j,.176,.135,.065,.146,0x78817c);
      }
    }
  }
  for(const p of e.panes){
    const {u,y,w,h:wh}=p;
    if(quality==='saver'&&p.floor>1&&!landmark)continue;
    if(chapel){
      const y0=y-wh*.5,y1=y+wh*.24;
      for(const s of sides){
        box(u+s*w*.51,(y0+y1)/2,.115,.192,y1-y0,.284,trim);
        box(u+s*w*.713,h*.393,.286,.651,h*.786,.719,deep);
        for(const yy of [1.31,6.813,14.024,h*.781])box(u+s*w*.713,yy,.339,.788,.242,.856,trim);
      }
      curve(archPoints(u,y1,.131,w*.51,wh*.26),.126,trim);
      box(u,y0,.167,w+.414,.261,.391,trim);
      continue;
    }
    box(u,y-wh*.5-.061,.113,w+.315,.134,.292,trim);
    if(simple)continue;
    box(u,y+wh*.5+.061,.127,w+.269,.146,.301,gothic?trim:deep);
    if(landmark||gothic||high){
      for(const s of sides)box(u+s*(w*.5+.048),y,.082,.116,wh+.047,.159,trim);
      if(gothic&&!simple){
        box(u,y,.134,.083,wh,.132,trim);
        box(u,y+wh*.198,.134,w,.079,.123,trim);
        box(u,y+wh*.5+.189,.114,w+.471,.103,.349,trim);
      }else if(house&&!modern&&l>7){
        for(const s of sides)box(u+s*(w*.5+.317),y,.093,.341,wh,.092,0x3d554a);
      }
    }
    if(shop&&p.floor===0){
      for(let j=-3;j<=3;j++)box(u+j*w/7,y+wh/2,.591,w/7+.004,.092,1.137,j%2?0x914638:linen,'solid',0,.224);
    }
  }
  if(e===entry)entrance(k,spec,e,quality);
  if(!simple&&!arcadeEdge&&l>8.7&&!modern&&!shop&&season!=='winter'&&(b.id==='27341267'||gothic||seedFor(b.id+e.i)%8===0)){
    const rand=randomFor(seedFor(b.id+e.i)),leaf=season==='autumn'?[0xa74824,0xb57829,0x902d1c]:[0x416641,0x668443,0x547532];
    const vineX=-l*.5+.638,height=Math.min(11,h*(.391+rand()*.512));
    for(let i=0;i<(high?105:39);i++){
      const y=.63+rand()*height,x=vineX+(.41+rand()*1.072)*(1-y/height)+Math.sin(y*.751)*.483;
      if(e===entry&&Math.abs(x)<2||Math.abs(x)>l/2-.18||e.panes.some(p=>Math.abs(p.u-x)<p.w/2+.041&&Math.abs(p.y-y)<p.h/2))continue;
      orb(x,y,.207,.151+.241*rand(),.127+.243*rand(),.082+.116*rand(),leaf[i%3],'leaf',0,.121,rand()*2);
    }
  }
}
