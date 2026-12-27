// Reuse a primitive per shape and a draw per finish. All dimensions are in metres.
// Each kit owns its geometries and materials so a whole room or LOD tile can be evicted.
const PI=Math.PI, TAU=PI*2, HALF=PI/2, sides=[-1,1];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
const atlasColor=c=>new THREE.Color(c);
function canvasMap(w,h,draw,repeat=false) {
  const c=document.createElement('canvas');c.width=w;c.height=h;
  draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);
  t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  if(repeat) t.wrapS=t.wrapT=THREE.RepeatWrapping;
  return t;
}
function softMap() {
  return canvasMap(128,128,(g,w)=>{
    const grad=g.createRadialGradient(64,64,0,64,64,64);
    for(const [x,a] of [[0,.94],[.28,.74],[.55,.36],[.82,.09],[1,0]])grad.addColorStop(x,'rgba(255,255,255,'+a+')');
    g.fillStyle=grad;g.fillRect(0,0,w,w);
  });
}
function makeKit(root,options={}) {
  const geos=new Map(), mats=new Map(), batches=new Map(), owned=new Set(), textures=new Set();
  const temp=new THREE.Object3D(),color=atlasColor(0xffffff),up=vec(0,1,0);
  let frame=new THREE.Matrix4(), total=0;
  function geometry(key,newGeo){if(!geos.has(key))geos.set(key,newGeo());return geos.get(key);}
  function define(key,m){
    if(!m.name)m.name=key;
    mats.set(key,m);owned.add(m);
    if(m.map&&!m.map.userData.atlasShared)textures.add(m.map);
    return m;
  }
  function finish(key){
    if(mats.has(key))return mats.get(key);
    const m=key==='lit'||key==='sky'?new THREE.MeshBasicMaterial({toneMapped:false}):
      key==='leaf'?new THREE.MeshLambertMaterial({flatShading:true}):
      key==='metal'?new THREE.MeshStandardMaterial({roughness:.33,metalness:.42}):
      key==='glass'?new THREE.MeshPhongMaterial({color:0xf2fbff,opacity:.31,transparent:true,depthWrite:false,shininess:60}):
      new THREE.MeshStandardMaterial({roughness:key==='wood'?.64:.88});
    if(options.decorate)options.decorate(m,key);
    return define(key,m);
  }
  function at(x,y,z,yaw,draw) {
    const old=frame;
    frame=old.clone().multiply(new THREE.Matrix4().makeRotationY(yaw).setPosition(x,y,z));
    draw();
    frame=old;
  }
  function transform(x,y,z,w,h,d,ry=0,rx=0,rz=0) {
    temp.position.set(x,y,z);
    if(ry?.isQuaternion)temp.quaternion.copy(ry);
    else temp.rotation.set(rx,ry,rz,'YXZ');
    temp.scale.set(w,h,d);temp.updateMatrix();
    return temp.matrix.clone().premultiply(frame);
  }
  function put(key,geo,material,c,matrix) {
    const id=key+'/'+material;
    let batch=batches.get(id);
    if(!batch){batch={geo,mat:finish(material),items:[],key:material};batches.set(id,batch);}
    batch.items.push([matrix,c]);total++;
  }
  function gableFront(x,y,z,w,h,d,c,key){
    const geo=geometry('pediment',()=>{
      const sh=new THREE.Shape();
      sh.moveTo(-.5,0);sh.lineTo(0,1);sh.lineTo(.5,0);sh.closePath();
      return new THREE.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false});
    });
    put('pediment',geo,key,c,transform(x,y,z-d,w,h,d));
  }
  function box(x,y,z,w,h,d,c,k='solid',ry=0,rx=0,rz=0){
    put('box',geometry('box',()=>new THREE.BoxGeometry()),k,c,transform(x,y,z,w,h,d,ry,rx,rz));
  }
  // Smoothed, bevelled corners for seat cushions and solid timber edges.
  function rounded(x,y,z,w,h,d,c,k='fabric',radius=.17,ry=0,rx=0,rz=0){
    const id='round'+radius;
    const geo=geometry(id,()=>{
      const g=new THREE.BoxGeometry(1,1,1,3,3,3),a=g.attributes.position,n=g.attributes.normal;
      const delta=vec(0,0,0),outer=vec(0,0,0);
      for(let i=0;i<a.count;i++){
        outer.fromBufferAttribute(a,i);
        for(const t of ['x','y','z'])if(Math.abs(outer[t])<.45)outer[t]=Math.sign(outer[t])*(.5-radius);
        delta.copy(outer).clampScalar(radius-.5,.5-radius);
        outer.sub(delta).normalize();n.setXYZ(i,outer.x,outer.y,outer.z);
        delta.addScaledVector(outer,radius);a.setXYZ(i,delta.x,delta.y,delta.z);
      }
      return g;
    });
    put(id,geo,k,c,transform(x,y,z,w,h,d,ry,rx,rz));
  }
  function cyl(x,y,z,rt,rb,h,c,k='solid',n=12,ry=0,rx=0,rz=0) {
    const ratio=+(rt/rb).toFixed(3),id='cyl'+n+'/'+ratio;
    put(id,geometry(id,()=>new THREE.CylinderGeometry(ratio,1,1,n)),k,c,transform(x,y,z,rb,h,rb,ry,rx,rz));
  }
  function orb(x,y,z,w,h,d,c,k='solid',ry=0,rx=0,rz=0){
    const id=k==='leaf'?'leaf':'orb';
    put(id,geometry(id,()=>k==='leaf'?new THREE.IcosahedronGeometry(1,0):new THREE.SphereGeometry(1,16,10)),k,c,transform(x,y,z,w,h,d,ry,rx,rz));
  }
  function ring(x,y,z,r,thick,c,k='metal',ry=0,rx=0,rz=0,segments=36) {
    const t=+(thick/r).toFixed(4),id='ring'+segments+'/'+t;
    put(id,geometry(id,()=>new THREE.TorusGeometry(1,t,7,segments)),k,c,transform(x,y,z,r,r,r,ry,rx,rz));
  }
  function beam(a,b,r,c,k='solid',flat=0) {
    const dir=vec(...b).sub(vec(...a)),l=dir.length();if(l<.00001)return;
    const q=new THREE.Quaternion().setFromUnitVectors(up,dir.normalize());
    const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,z=(a[2]+b[2])/2;
    if(flat)box(x,y,z,r*2,l+.002,flat,c,k,q);
    else cyl(x,y,z,r,r,l+.002,c,k,8,q);
  }
  function curve(path,r,c,k='solid',flat=0) {
    for(let j=1;j<path.length;j++)beam(path[j-1],path[j],r,c,k,flat);
  }
  function plane(x,y,z,w,h,c,k,ry=0,rx=0,rz=0){
    put('plane',geometry('plane',()=>new THREE.PlaneGeometry()),k,c,transform(x,y,z,w,h,1,ry,rx,rz));
  }
  function textured(key,create,params={}) {
    if(!mats.has(key)){
      const map=create();
      const {unlit=false,...rest}=params;
      define(key,unlit?new THREE.MeshBasicMaterial({map,toneMapped:false,...rest}):
        new THREE.MeshStandardMaterial({map,roughness:.78,...rest}));
    }
    return key;
  }
  function shadow(x,z,w,d,y=.012,opacity=.46,angle=0) {
    const key='shadow'+opacity;
    textured(key,()=>options.soft||softMap(),{unlit:true,transparent:true,depthWrite:false,opacity});
    plane(x,y,z,w,d,0x281b14,key,angle,-HALF);
  }
  function raw(geo,mat,x=0,y=0,z=0,ry=0,rx=0,rz=0,cast=false) {
    const m=new THREE.Mesh(geo,mat);
    m.applyMatrix4(transform(x,y,z,1,1,1,ry,rx,rz));
    m.castShadow=cast;m.receiveShadow=true;root.add(m);
    owned.add(mat);if(mat.map&&!mat.map.userData.atlasShared)textures.add(mat.map);
    return m;
  }
  function flush() {
    for(const {geo,mat,items,key} of batches.values()){
      const m=new THREE.InstancedMesh(geo,mat,items.length);
      m.name=key;
      for(let i=0;i<items.length;i++){
        m.setMatrixAt(i,items[i][0]);m.setColorAt(i,color.set(items[i][1]));
      }
      m.receiveShadow=!mat.isMeshBasicMaterial;
      m.castShadow=(options.cast??true)&&!mat.transparent&&!mat.isMeshBasicMaterial&&!['shell','floor','lining','roof','wall','terrazzo','parquet','boards','rug','chalk'].includes(key);
      if(mat.transparent)m.renderOrder=key.startsWith('shadow')?1:2;
      m.computeBoundingSphere();root.add(m);
    }
    root.userData.instances=total;
    batches.clear();
  }
  function dispose(){
    const gs=new Set(geos.values());
    root.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.isInstancedMesh)o.dispose();});
    for(const g of gs)g.dispose();
    for(const m of owned)m.dispose();
    for(const t of textures)t.dispose();
    root.removeFromParent();root.clear();
    geos.clear();mats.clear();owned.clear();textures.clear();batches.clear();
  }
  return {root,at,box,gableFront,rounded,cyl,orb,ring,beam,curve,plane,textured,define,finish,raw,shadow,flush,dispose,mats};
}
// Pointed (two-centre) or round arch in the local XY plane.
function archPoints(x,y,z,r,h,pointed=true,n=20){
  const points=[];
  for(let i=0;i<=n;i++){
    const a=PI*i/n;
    points.push([x-r*Math.cos(a),y+h*(pointed?Math.sqrt(Math.max(0,1-((1+Math.abs(Math.cos(a)))/2)**2))*1.15470054:Math.sin(a)),z]);
  }
  return points;
}
function spandrel(k,x,y,z,r,h,top,c,pointed=true,thickness=.18){
  const path=archPoints(0,0,0,r,h,pointed),sh=new THREE.Shape();
  sh.moveTo(-r,top-y);for(const p of path)sh.lineTo(p[0],p[1]);sh.lineTo(r,top-y);sh.closePath();
  const geo=new THREE.ExtrudeGeometry(sh,{depth:thickness,bevelEnabled:false,curveSegments:1});
  k.raw(geo,new THREE.MeshStandardMaterial({color:c,roughness:.92}),x,y,z-thickness/2);
}
