// A single road buffer can stretch for kilometres. Keep the authoring positions
// and colours intact; update just the index list when the view crosses a cell.
function partitionGround(mesh,size=56) {
  const g=mesh.geometry,p=g.attributes.position,grid=new Map();
  if(g.index)throw new Error('Ground batches require nonindexed triangle lists');
  for(let i=0;i<p.count;i+=3) {
    const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3;
    const z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;
    const tx=Math.floor(x/size),tz=Math.floor(z/size),key=tx+','+tz;
    if(!grid.has(key))grid.set(key,{x:(tx+.5)*size,z:(tz+.5)*size,r:0,triangles:[]});
    const c=grid.get(key);
    for(let j=i;j<i+3;j++){
      c.r=Math.max(c.r,Math.hypot(c.x-p.getX(j),c.z-p.getZ(j)));
      c.triangles.push(j);
    }
  }
  const indices=new THREE.Uint32BufferAttribute(new Uint32Array(p.count),1);
  indices.setUsage(THREE.DynamicDrawUsage);g.setIndex(indices);
  const cells=[...grid.values()],sphere=new THREE.Sphere(),groups=[];
  for(const c of cells)c.indices=Uint32Array.from(c.triangles);
  let prev='';
  return (camera,frustum,far)=>{
    groups.length=0;let signature='';
    for(const [i,c]of cells.entries()){
      if((c.x-camera.position.x)**2+(c.z-camera.position.z)**2>(far+c.r)**2)continue;
      sphere.center.set(c.x,.2,c.z);sphere.radius=c.r+7;
      if(!frustum.intersectsSphere(sphere))continue;
      signature+=i+',';groups.push(c.indices);
    }
    if(signature===prev)return;
    prev=signature;let offset=0;
    for(const group of groups){indices.array.set(group,offset);offset+=group.length;}
    g.setDrawRange(0,offset);
    if(indices.clearUpdateRanges&&indices.addUpdateRange){indices.clearUpdateRanges();if(offset)indices.addUpdateRange(0,offset);}
    indices.needsUpdate=true;
  };
}
function campusEntry(spec,blocked,obstacle,roadDistance) {
  if(!spec?.entry)return null;
  const e=spec.entry;
  const preferred=spec.landmark?Math.min(34,Math.max(17,spec.h*1.68)):14;
  let best=null;
  for(const fraction of [1,.81,1.15,.6,.44,.33,.22,.13])for(const offset of [.09,-.14,0,.238,-.254,.37,-.386,.58,-.58]){
    const dist=preferred*fraction;
    const x=e.x+(e.nx+offset*e.nz)*dist,z=e.z+(e.nz-offset*e.nx)*dist;
    if(blocked(x,z,.86)||obstacle(x,z,.96))continue;
    let obstructed=0;
    for(let t=1.41;t<dist;t+=1.053){
      const u=t/dist,a=e.x+(x-e.x)*u,b=e.z+(z-e.z)*u;
      if(blocked(a,b,.3)){obstructed+=125;break;}
      if(obstacle(a,b,.534))obstructed+=4.38;
    }
    const cost=obstructed+Math.abs(fraction-1)*13+Math.abs(offset)*3.4+Math.max(0,roadDistance(x,z,true))*.76;
    if(!best||cost<best.cost)best={x,z,yaw:Math.atan2(e.x-x,z-e.z),
      pitch:Math.max(.031,Math.min(.29,.386-Math.atan2(2.1,dist),Math.atan2(Math.min(9,Math.max(2.31,spec.h*.483))-1.98,Math.hypot(e.x-x,e.z-z)))),cost};
  }
  return best;
}
