// Footway intersections in this repo's local OSM snapshot. Opening sections,
// stonework and widths are invented. One crossing lies on a shared party wall.
const ARCADES=[
  ['布莱尔拱门',['40719672','40719660'],[-388.51,-65.03],[-382.48,-78.56],2.744,4.627,2.154],
  ['1879 楼拱廊',['40718784'],[87.44,-87.06],[100.28,-94.39],1.916,3.287,1.821],
  ['东派恩西廊',['r34660'],[-193.64,-186.05],[-181.5,-190.18],1.947,3.468,1.879],
  ['东派恩东廊',['r34660'],[-159.87,-197.68],[-147.99,-202.03],1.947,3.468,1.879],
  ['霍尔德楼拱廊',['141297741'],[-408.55,-202.62],[-418.71,-198.45],1.921,3.384,1.724]
].map(([name,ids,a,b,r,wall,rise])=>{
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[0]-a[0])/len,nz=(b[1]-a[1])/len;
  const x=(b[0]+a[0])/2,z=(b[1]+a[1])/2;
  return {name,ids,a,b,x,z,nx,nz,len,angle:Math.atan2(nx,nz),r,wall,rise,
    across:(u,v)=>(u-x)*nz-(v-z)*nx,along:(u,v)=>(u-x)*nx+(v-z)*nz};
});
const byArcade=new Map();
for(const a of ARCADES)for(const id of a.ids){
  if(!byArcade.has(id))byArcade.set(id,[]);
  byArcade.get(id).push(a);
}
function inArcade(id,x,z,margin=0,vertical=0) {
  const list=byArcade.get(id);
  return !!list&&list.some(p=>Math.abs(p.along(x,z))<p.len/2+1.563+Math.max(0,margin)&&
    Math.abs(p.across(x,z))<p.r-margin-.126&&vertical<p.wall+p.rise+.32);
}
// Intersect each wall triangle with the OUTSIDE of an oriented box. For each
// plane emit the outside polygon and pass only the remaining inside polygon
// to the next plane. This works on both plain and unpacked Blender geometry.
function carveArcades(geo,id) {
  const portals=byArcade.get(id);if(!portals)return geo;
  const out=new THREE.BufferGeometry(),coords=[],p=geo.attributes.position;
  for(const section of geo.groups){
    const base=coords.length/3;
    const emit=poly=>{
      for(let j=2;j<poly.length;j++)coords.push(...poly[0],...poly[j-1],...poly[j]);
    };
    for(let i=section.start;i<section.start+section.count;i+=3){
      let polys=[[0,1,2].map(q=>[p.getX(i+q),p.getY(i+q),p.getZ(i+q)])];
      if(section.materialIndex===1)for(const t of portals){
        const planes=[
          v=>t.r-t.across(v[0],v[2]),v=>t.r+t.across(v[0],v[2]),
          v=>t.wall+t.rise+.18-v[1],v=>t.len/2+1.281-t.along(v[0],v[2]),v=>t.len/2+1.281+t.along(v[0],v[2])
        ];
        const kept=[];
        for(let poly of polys)for(const signed of planes){
          if(poly.length<3)break;
          const inside=[],outside=[];
          for(let j=0;j<poly.length;j++){
            const a=poly[j],b=poly[(j+1)%poly.length],da=signed(a),db=signed(b);
            (da>=0?inside:outside).push(a);
            if((da>=0)!==(db>=0)){
              const f=da/(da-db),hit=a.map((v,k)=>v+f*(b[k]-v));inside.push(hit);outside.push(hit);
            }
          }
          if(outside.length>=3)kept.push(outside);
          poly=inside;
        }
        polys=kept;
      }
      for(const poly of polys)emit(poly);
    }
    out.addGroup(base,coords.length/3-base,section.materialIndex);
  }
  out.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
  out.computeVertexNormals();out.computeBoundingSphere();out.computeBoundingBox();
  out.name='Open arcade • '+id;
  return out;
}
function arcadeStructures(scene){
  const g=new THREE.Group(),k=makeKit(g),{at,box,curve,cyl,orb,ring}=k;
  g.name='Campus arcades';scene.add(g);
  const ashlar=k.finish('voussoir');
  localShader(ashlar,'arcadeStone',`
    vec2 p=surf*vec2(1.548,2.933);
    p.x+=.5*mod(floor(p.y),2.);
    diffuseColor.rgb*=.67+.32*atlasRand(floor(p))-.29*atlasSeam(p,.023);
  `);
  for(const t of ARCADES){
    const {x,z,r,wall,rise,len,angle}=t;
    const depth=len+1.146,c=0xb1a089,trim=0xdfcaab;
    at(x,0,z,angle,()=>{
      // The continuous extruded spandrel supplies a real soffit and side faces.
      const sh=new THREE.Shape();sh.moveTo(-r-.127,wall+rise+.713);
      for(const [u,y]of archPoints(0,wall,0,r+.064,rise))sh.lineTo(u,y);
      sh.lineTo(r+.127,wall+rise+.713);sh.closePath();
      const vault=ashlar.clone();vault.color.setHex(0xbca98e);
      vault.onBeforeCompile=ashlar.onBeforeCompile;vault.customProgramCacheKey=ashlar.customProgramCacheKey;
      k.raw(new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:false}),vault,0,0,-depth/2,0,0,0,true);
      box(0,.148,0,2*r+.19,.264,depth+.618,0xa9977d,'voussoir');
      for(const s of sides){
        box(s*(r+.172),wall/2,0,.38,wall+.133,depth,c,'voussoir');
        box(s*(r-.026),wall-.126,0,.404,.243,depth+.37,trim);
        box(s*(r-.017),.524,0,.331,.569,depth+.213,0x716356);
        box(s*(r-.427),.291,0,.087,.027,depth,0xcab496);
        const zz=s*depth/2;
        for(const a of sides){
          box(a*(r+.193),wall/2,zz,.571,wall,.687,c,'voussoir');
          box(a*(r+.203),wall-.101,zz,.824,.361,.878,trim);
          box(a*(r+.193),.49,zz,.777,.817,.851,0x7e7163);
        }
        curve(archPoints(0,wall,zz,r,rise),.27,trim);
        curve(archPoints(0,wall,zz+.156*s,r+.314,rise+.357),.129,c);
        box(0,wall+rise+.118,zz+s*.18,.536,.757,.583,trim);
      }
      for(const z0 of [-len*.3,0,len*.3]){
        curve(archPoints(0,wall,z0,r,rise),.167,0x8b7966);
        for(const a of sides)box(a*(r-.051),wall/2,z0,.336,wall,.357,0x91846e);
        cyl(0,wall+rise-.512,z0,.021,.021,1.012,ink,'metal');
        cyl(0,wall+rise-1.132,z0,.269,.192,.513,0xffdfa0,'lit',8);
        for(const s of sides)ring(0,wall+rise-1.132+s*.271,z0,s>0?.275:.207,.036,brass,'metal',0,HALF);
        orb(0,wall+rise-1.467,z0,.069,.131,.069,brass,'metal');
      }
    });
  }
  k.flush();return g;
}
