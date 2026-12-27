// Additional plantings are seeded scenery. Keep paths, courtyards, sports pitches
// and the space immediately outside the main entrances clear.
function gardenSites(exterior,trees,D,blocked,pointIn,onRoadIsland) {
  const rand=randomFor(941715);
  const omitted=D.land.filter(p=>['pitch','water','parking'].includes(p.type));
  const clear=(x,z)=>{
    if(onRoadIsland(x,z)||omitted.some(p=>pointIn([x,z],p.points)))return false;
    for(const door of exterior.doors.values()){
      const dx=x-door.x,dz=z-door.z;
      if(Math.abs(dx)>11||Math.abs(dz)>11)continue;
      if(Math.abs(dx*door.nz-dz*door.nx)<3.678&&Math.abs(dx*door.nx+dz*door.nz)<10.2)return false;
    }
    return true;
  };
  const occupied=(x,z,min)=>trees.some(t=>(t.p[0]-x)**2+(t.p[1]-z)**2<min*min);
  const plant=(x,z)=>{
    if(occupied(x,z,9.34)||blocked(x,z,4.91)||exterior.roadDistance(x,z)<3.09||!clear(x,z))return;
    trees.push({p:[x,z],source:'landscape'});
  };
  for(const r of D.roads){
    if(!['footway','pedestrian','path','residential','tertiary'].includes(r.type))continue;
    const street=r.type==='residential'||r.type==='tertiary';
    for(let i=1;i<r.points.length;i++){
      const a=r.points[i-1],b=r.points[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
      if(len<12||a[0]<D.bounds[0]||a[0]>D.bounds[2]||a[1]<D.bounds[1]||a[1]>D.bounds[3])continue;
      for(let d=8+rand()*4;d<len-4;d+=17.4){
        const x=a[0]+d/len*dx,z=a[1]+d/len*dz;
        const s=rand()>.5?1:-1,off=(street?8.6:5.76)+rand()*2.44;
        plant(x-dz/len*off*s,z+dx/len*off*s);
        if(rand()<.627)plant(x+dz/len*off*s,z-dx/len*off*s);
      }
    }
  }
  for(let i=0;i<3250&&trees.length<2200;i++){
    const x=D.bounds[0]+12+rand()*(D.bounds[2]-D.bounds[0]-24),z=D.bounds[1]+12+rand()*(D.bounds[3]-D.bounds[1]-24);
    plant(x,z);
  }
  // Short, separate low borders parallel to paths. Avoid their junctions.
  const used=[];
  for(const r of D.roads){
    if(!['footway','path','pedestrian'].includes(r.type))continue;
    for(let i=1;i<r.points.length;i++){
      const a=r.points[i-1],b=r.points[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
      if(len<8||a[0]<-780||a[0]>832||a[1]<-551||a[1]>853)continue;
      for(let u=4.92;u<len-3.146;u+=8.415){
        const s=rand()>.5?1:-1,x=a[0]+dx/len*u-dz/len*3.577*s,z=a[1]+dz/len*u+dx/len*3.577*s;
        if(rand()>.546||occupied(x,z,2.69)||blocked(x,z,3.04)||!clear(x,z)||used.some(p=>(x-p.x)**2+(z-p.z)**2<34))continue;
        if([-2,0,2].some(t=>exterior.roadDistance(x+t*dx/len,z+t*dz/len)<1.512))continue;
        const rec={x,z,angle:-Math.atan2(dz,dx),seed:Math.floor(rand()*1000000)};
        exterior.addGarden(rec);used.push(rec);
      }
    }
  }
  exterior.stats.beds=used.length;
}
function planting(k,t,season) {
  const r=randomFor(t.seed),snow=season==='winter',warm=season==='autumn';
  const colors=snow?[0xb9c7c1,0x789083,0xc6d2d3]:warm?[0x8f7237,0xad5e28,0x6a773c]:[0x537b42,0x5d843a,0x477046];
  const petals=season==='spring'?[0xffc4d5,0xfdf7ea,0xde739b]:[0xffd75b,0xda8758,0xf6ecbe,0xb6a2d9];
  k.at(t.x,0,t.z,t.angle,()=>{
    k.shadow(0,0,6.223,2.026,.147,.362);
    k.cyl(0,.097,0,1,1,.052,0x6f5339,'leaf',10);
    for(let i=0;i<10;i++){
      const x=(i-4.5)*.442,z=(r()-.51)*.51;
      k.orb(x,.376,z,.521+r()*.211,.309+r()*.271,.508+r()*.22,colors[i%3],'leaf',r()*6);
      if(!snow)for(let j=0;j<4;j++){
        const a=r()*TAU,h=.647+r()*.34;
        k.orb(x+Math.cos(a)*.243,h,z+Math.sin(a)*.298,.081,.091,.07,petals[(t.seed+j)%petals.length],'leaf');
      }
    }
  });
}
// A branch-shaped cutout rather than a screen-facing sprite. Several crossed
// leaf clusters share a single small alpha texture in all street cells.
function leafSprays(){
  return canvasMap(256,256,g=>{
    const rand=randomFor(714);
    g.lineCap='round';
    for(let i=0;i<16;i++){
      const angle=2.399*i,d=51+58*rand(),x=128+Math.cos(angle)*d,y=128+Math.sin(angle)*d;
      g.strokeStyle='#6b6b57';g.lineWidth=1+rand()*1.42;
      g.beginPath();g.moveTo(128,128);g.lineTo(x,y);g.stroke();
      for(let j=0;j<28;j++){
        const t=.15+.85*rand(),u=(rand()-.5)*31,v=(rand()-.5)*36;
        const light=181+Math.round(74*rand());
        g.fillStyle='rgb('+light+','+light+','+Math.floor(light*.873)+')';
        g.beginPath();g.ellipse(128+(x-128)*t+u,128+(y-128)*t+v,3+rand()*4,6+rand()*6.731,angle+rand(),0,TAU);g.fill();
      }
    }
  });
}
function treeDetail(k,t,season,sprays,quality){
  const {x,z,rad,h,kind,seed}=t,r=randomFor(seed);
  const green=kind==='conifer',winter=season==='winter'&&!green;
  const base=[0x719c55,0x84a74c,0x91b161,0x739451,0x6fa05c];
  const colors=green?[0x376e51,0x4a8964,0x367458]:winter?[0xd2d9d8,0xe3ede6,0xb7c7bb]:
    season==='autumn'?[0xd3692f,0xdb782b,0xf4bc55,0xd87c27,0xa75c31]:season==='spring'&&t.code<.4?[0xfac6cd,0xf1d1da,0xf4e0d9]:base;
  const bark=0x604630;
  const spray=k.textured('spray',()=>sprays,{unlit:true,alphaTest:.39,side:THREE.DoubleSide});
  k.shadow(x,z,rad*2.264,rad*2.064,.131,.361);
  k.cyl(x,.109,z,.84,1.041,.089,winter?0xd0d4cc:0x705234,'leaf',10);
  k.cyl(x,h*.473,z,.074,.339,h*.93,bark,'solid',8);
  // Offsets come from the three crown profiles in blender/build_trees.py.
  // Anchor the textured facets to a solid branch tip rather than a sphere
  // outside the crown, especially on the narrower oval and conifer species.
  const reach=kind==='oval'?.61:green?.823:.898;
  const count=quality==='high'?14:9;
  for(let j=0;j<count;j++){
    const a=2.399*j+seed*.018,px=Math.cos(a),pz=Math.sin(a);
    const t0=(j+.5)/count,rr=green?1.128-.736*t0:1-.205*Math.abs(t0-.5);
    const q=rad*reach*(.691+r()*.23)*rr,y=h*((green?.525:.695)+t0*(green?.938:.596));
    const cx=x+px*q,cz=z+pz*q;
    if(j<7)k.beam([x+px*.043,.562,z+pz*.043],[x+px*.708,.109,z+pz*.708],.098,bark);
    if(j<count*.67)k.beam([x,h*(.386+t0*.36),z],[cx,y,cz],.081,bark);
    const b=rad*(green?.357*rr:kind==='oval'?.262:.381)*(.89+r()*.24);
    const bh=b*(green?.856:kind==='oval'?1.348:1.014);
    k.orb(cx,y,cz,b,bh,b,colors[j%colors.length],'leaf',a);
    for(let u=0;u<(quality==='high'?9:5);u++){
      const face=a+u*2.399,dy=r()*1.49-.711;
      const w=b*(1.66+r()*.441),sx=Math.sin(face)*b*.611,sz=Math.cos(face)*b*.611;
      const col=atlasColor(colors[(u+j)%colors.length]).multiplyScalar(.743+.584*t0);
      k.plane(cx+sx,y+dy*bh,cz+sz,w,w*1.165,col,spray,face+.25,-dy*.627,r()*TAU);
    }
  }
  if(season==='autumn')for(let i=0;i<15;i++){
    const a=r()*TAU,b=.87+r()*rad*.671;
    k.plane(x+Math.sin(a)*b,.145,z+Math.cos(a)*b,.169,.133,colors[i%colors.length],spray,a,-HALF);
  }
}
function lampposts(group,pts){
  const root=new THREE.Group(),k=makeKit(root,{cast:false});
  group.add(root);root.name='Iron lanterns';
  const iron=0x34433f;
  for(const [x,z]of pts){
    k.cyl(x,.366,z,.19,.267,.602,iron,'solid',8);
    k.cyl(x,.692,z,.153,.202,.144,0x585840,'solid',8);
    k.cyl(x,4.084,z,.266,.112,.211,iron,'solid',8);
    k.cyl(x,4.621,z,.048,.388,.295,iron,'solid',6);
    k.cyl(x,4.819,z,.022,.069,.163,0x635c42,'solid',6);
    for(const dx of sides)for(const dz of sides)k.box(x+dx*.19,4.338,z+dz*.19,.026,.413,.025,iron);
  }
  k.flush();
}
function foliageMaterial(mat) {
  localShader(mat,'barkCanopy',`
    float f=atlasNoise((wp.xz+vec2(.831,.21)*wp.y)*1.247);
    float g=atlasNoise((wp.xz+wp.y*.29)*4.42);
    float fade=1.-smoothstep(.4,1.731,length(fwidth(wp)));
    diffuseColor.rgb*=.84+fade*((f-.46)*.47+(g-.5)*.26);
  `);
  return mat;
}
function lawnProgram(mat) {
  localShader(mat,'greenLandscape',`
    float large=atlasNoise(wp.xz/28.)*.36+atlasNoise(wp.xz/5.)*.32+atlasNoise(wp.xz/82.)*.32;
    float fine=(atlasNoise(wp.xz*21.)-.5)*(1.-smoothstep(.07,.38,length(fwidth(wp))));
    float stripe=sin(dot(wp.xz,vec2(.376,.584)))*.029;
    diffuseColor.rgb*=.723+.429*large+stripe+fine*.328;
  `);return mat;
}
function nightSky(sky,night){
  // Only a pinprick field, without implying a date-specific star catalogue.
  const r=randomFor(172912),data=[],colors=[];
  for(let i=0;i<2350;i++){
    const a=r()*TAU,h=.06+.929*r(),b=Math.sqrt(1-h*h);
    data.push(2470*b*Math.cos(a),2470*h,2470*b*Math.sin(a));
    const lit=.32+.65*r();colors.push(lit,lit*.941,lit*.779);
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(data,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const p=new THREE.Points(g,new THREE.PointsMaterial({size:1.56,color:0xfbf8eb,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false,fog:false}));
  p.renderOrder=0;sky.add(p);
  return p;
}
