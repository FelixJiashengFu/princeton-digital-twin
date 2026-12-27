// The simulation keeps its complete arrays (including for time/season switches).
// Submit compact instance ranges to WebGL for this view. Restore the source arrays
// in finally, so simulation, hit tests and all future frames still use stable indices.
function campusRenderer() {
  const records=new WeakMap(),proj=new THREE.Matrix4(),volume=new THREE.Frustum(),sphere=new THREE.Sphere();
  const last=new THREE.Matrix4(),cleanups=[];
  let lastScale='',revision=0,shadowFrame=-1,lastSun='',frame=0;
  function visibility(m,record,camera,far){
    const g=m.geometry,src=m.instanceMatrix.array;
    if(!g.boundingSphere)g.computeBoundingSphere();
    const {radius,center}=g.boundingSphere;
    const list=record.indices;let n=0;
    for(let i=0;i<m.count;i++){
      const j=i*16;
      if(!(src[j]||src[j+1]||src[j+2]))continue;
      const dx=src[j+12]+center.x*src[j]+center.y*src[j+4]+center.z*src[j+8];
      const dy=src[j+13]+center.x*src[j+1]+center.y*src[j+5]+center.z*src[j+9];
      const dz=src[j+14]+center.x*src[j+2]+center.y*src[j+6]+center.z*src[j+10];
      const size=radius*Math.sqrt(Math.max(
        src[j]**2+src[j+1]**2+src[j+2]**2,
        src[j+4]**2+src[j+5]**2+src[j+6]**2,
        src[j+8]**2+src[j+9]**2+src[j+10]**2
      ));
      sphere.center.set(dx,dy,dz).applyMatrix4(m.matrixWorld);
      if(sphere.center.distanceToSquared(camera.position)>(far+size)**2)continue;
      // A halo keeps nearby off-camera shadow casters and moving agents stable.
      sphere.radius=size+(m.castShadow?14:3.2);
      if(volume.intersectsSphere(sphere))list[n++]=i;
    }
    return n;
  }
  function submit(m,camera,far) {
    if(!m.isInstancedMesh||m.instanceMatrix.count<38||!m.count)return;
    let r=records.get(m);
    if(!r){
      // Visibility is already tested per instance. Do not let Three cache a
      // bounding sphere from the first compact subset for the entire campus.
      m.frustumCulled=false;
      const attrs=[m.instanceMatrix,m.instanceColor,m.geometry.attributes.atlasStyle].filter(Boolean);
      r={indices:new Uint32Array(m.instanceMatrix.count),buffers:attrs.map(attr=>({attr,src:attr.array,visible:new attr.array.constructor(attr.array.length),version:-1}))};
      records.set(m,r);
    }
    const rebuild=r.rev!==revision||r.buffers[0].version!==m.instanceMatrix.version||r.n!==m.count||r.geo!==m.geometry;
    if(rebuild){
      r.visible=visibility(m,r,camera,far);r.rev=revision;r.n=m.count;r.geo=m.geometry;
    }
    for(const buffer of r.buffers) {
      const {attr,src,visible}=buffer;
      if(rebuild||buffer.version!==attr.version){
        const stride=attr.itemSize;
        for(let j=0;j<r.visible;j++){
          const from=r.indices[j]*stride,into=j*stride;
          for(let b=0;b<stride;b++)visible[into+b]=src[from+b];
        }
        if(attr.clearUpdateRanges&&attr.addUpdateRange){
          attr.clearUpdateRanges();
          if(r.visible)attr.addUpdateRange(0,r.visible*stride);
        }
        attr.needsUpdate=true;buffer.version=attr.version;
      }
      attr.array=visible;
    }
    cleanups.push([m,r]);m.count=r.visible;
  }
  return function draw(renderer,scene,camera,{trees,lamps,people,traffic,exterior,windows,level,orbit,walking,time,sun,timing,year,season,roofs,groundBatches}){
    exterior.farLayer.updateMatrixWorld(true);
    proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const scale=level+':'+walking+':'+timing;
    if(!last.equals(proj)||scale!==lastScale){
      revision++;last.copy(proj);lastScale=scale;volume.setFromProjectionMatrix(proj);
    }
    const base=walking?0:orbit.r;
    const far=level==='high'?1:level==='balanced'?.808:.626;
    const lampsOn=lamps.visible;
    const stamp=[time,timing,year,season,roofs,level,trees.visible,lampsOn,exterior.farLayer.visible,sun.position.x,sun.position.z,sun.shadow.camera.right].join('|');
    sun.shadow.autoUpdate=false;
    // Seated cameras only need the moving cast shadows periodically. A light,
    // view or layer change updates immediately.
    if(lastSun!==stamp||shadowFrame<0||frame-shadowFrame>=(walking?2:4)||!sun.shadow.map){
      lastSun=stamp;shadowFrame=frame;sun.shadow.needsUpdate=true;
    }
    frame++;
    const gather=(group,limit)=>group?.traverseVisible(m=>submit(m,camera,limit));
    try{
      for(const select of groundBatches)select(camera,volume,base*1.91+495*far);
      gather(trees,base*1.76+440*far);
      gather(lamps,base*.588+274*far);
      gather(people?.group,base*.899+228*far);
      gather(traffic?.group,base*.955+231*far);
      gather(traffic?.benchGroup,base*.835+172*far);
      gather(exterior.nearLayer,base*.68+103*far);
      gather(exterior.farLayer,base*1.488+358*far);
      submit(windows,camera,base*1.741+432*far);
      renderer.render(scene,camera);
    }finally{
      for(const [m,r]of cleanups){
        m.count=r.n;
        for(const b of r.buffers)b.attr.array=b.src;
      }
      cleanups.length=0;
    }
  };
}
