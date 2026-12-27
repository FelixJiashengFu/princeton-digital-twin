// Self-contained glTF 2.0 for ordinary DCC importers. Expand instancing per
// batch, not per object: thousands of book spines still import as a few meshes.
// Runtime shadows, custom shaders, collisions and UI are intentionally omitted.
function roomGLB(room) {
  const json={
    asset:{version:'2.0',generator:'Princeton Atlas · interior study',
      copyright:'Illustrative scene. Building references © OpenStreetMap contributors (ODbL). Not a survey.'},
    scene:0,scenes:[{name:room.name+' · '+room.info.main,nodes:[]}],
    extras:{building:room.info.id,illustrative:true,unit:'m',areas:[room.info.main,room.info.annex]},
    nodes:[],meshes:[],materials:[],bufferViews:[],accessors:[],buffers:[{}],textures:[],images:[],
    samplers:[{magFilter:9729,minFilter:9987,wrapS:10497,wrapT:10497}]
  };
  const chunks=[],mats=new Map(),maps=new Map();
  let size=0;
  function buffer(data,target){
    const view={buffer:0,byteOffset:size,byteLength:data.byteLength};
    if(target)view.target=target;
    chunks.push(new Uint8Array(data.buffer,data.byteOffset,data.byteLength));
    size+=data.byteLength;
    if(size%4){chunks.push(new Uint8Array(4-size%4));size+=4-size%4;}
    return json.bufferViews.push(view)-1;
  }
  function accessor(data,count,type,componentType,target,props={}){
    return json.accessors.push({bufferView:buffer(data,target),componentType,count,type,...props})-1;
  }
  function texture(map){
    if(maps.has(map))return maps.get(map);
    const image=map.image;
    if(!image?.toDataURL)throw Error('Expected a locally drawn texture');
    const bytes=Uint8Array.from(atob(image.toDataURL('image/jpeg',.941).split(',')[1]),s=>s.charCodeAt(0));
    const source=json.images.push({bufferView:buffer(bytes),mimeType:'image/jpeg'})-1;
    const index=json.textures.push({sampler:0,source})-1;
    maps.set(map,index);return index;
  }
  function materialFor(m){
    if(mats.has(m))return mats.get(m);
    const surface={baseColorFactor:[m.color.r,m.color.g,m.color.b,m.opacity],metallicFactor:m.metalness??0,roughnessFactor:m.roughness??.64};
    const mat={name:m.name||'Architectural finish',pbrMetallicRoughness:surface,doubleSided:m.side===THREE.DoubleSide};
    if(m.transparent)mat.alphaMode='BLEND';
    if(m.map)surface.baseColorTexture={index:texture(m.map)};
    if(m.isMeshBasicMaterial){
      json.extensionsUsed=['KHR_materials_unlit'];mat.extensions={KHR_materials_unlit:{}};
    }
    const index=json.materials.push(mat)-1;
    mats.set(m,index);return index;
  }
  const position=vec(0,0,0),normal=vec(0,0,0),matrix=new THREE.Matrix4(),nm=new THREE.Matrix3(),color=atlasColor(0xffffff);
  room.root.updateMatrixWorld(true);
  room.root.traverse(o=>{
    if(!o.isMesh||!o.visible||o.name.startsWith('shadow')||o.name==='downlight')return;
    const g=o.geometry,attr=g.attributes,mat=o.material,index=g.index;
    const n=o.isInstancedMesh?o.count:1;
    if(n===0)return;
    const v=attr.position.count,ic=index?index.count:v,vc=v*n;
    const points=new Float32Array(vc*3),normals=new Float32Array(vc*3);
    const colors=new Uint16Array(vc*4),uv=mat.map&&attr.uv?new Float32Array(vc*2):null;
    const ix=vc<65535?new Uint16Array(ic*n):new Uint32Array(ic*n);
    const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
    for(let i=0;i<n;i++){
      if(o.isInstancedMesh){
        o.getMatrixAt(i,matrix);matrix.premultiply(o.matrixWorld);
        if(o.instanceColor)o.getColorAt(i,color);else color.setHex(0xffffff);
      }else{matrix.copy(o.matrixWorld);color.setHex(0xffffff);}
      nm.getNormalMatrix(matrix);
      for(let j=0;j<v;j++){
        const base=v*i+j;
        position.fromBufferAttribute(attr.position,j).applyMatrix4(matrix);
        if(attr.normal)normal.fromBufferAttribute(attr.normal,j).applyNormalMatrix(nm);else normal.set(0,1,0);
        position.toArray(points,base*3);normal.toArray(normals,base*3);
        for(let c=0;c<3;c++){
          const u=points[base*3+c];lo[c]=Math.min(lo[c],u);hi[c]=Math.max(hi[c],u);
        }
        colors[base*4]=Math.round(clamp(color.r,0,1)*65535);
        colors[base*4+1]=Math.round(clamp(color.g,0,1)*65535);
        colors[base*4+2]=Math.round(clamp(color.b,0,1)*65535);
        colors[base*4+3]=65535;
        if(uv){
          uv[base*2]=attr.uv.getX(j)*mat.map.repeat.x;
          uv[base*2+1]=1-attr.uv.getY(j)*mat.map.repeat.y;
        }
      }
      for(let j=0;j<ic;j++)ix[i*ic+j]=i*v+(index?index.getX(j):j);
    }
    const attributes={
      POSITION:accessor(points,vc,'VEC3',5126,34962,{min:lo,max:hi}),
      NORMAL:accessor(normals,vc,'VEC3',5126,34962),
      COLOR_0:accessor(colors,vc,'VEC4',5123,34962,{normalized:true})
    };
    if(uv)attributes.TEXCOORD_0=accessor(uv,vc,'VEC2',5126,34962);
    const primitive={attributes,indices:accessor(ix,ix.length,'SCALAR',ix.BYTES_PER_ELEMENT===2?5123:5125,34963),material:materialFor(mat)};
    const name=(mat.name||o.name||'Assembly')+' · '+(json.meshes.length+1);
    const mesh=json.meshes.push({name,primitives:[primitive]})-1;
    json.scenes[0].nodes.push(json.nodes.push({mesh,name})-1);
  });
  if(!json.images.length){delete json.textures;delete json.samplers;delete json.images;}
  const perspective={yfov:room.camera.fov*PI/180,znear:.047,zfar:160};
  json.cameras=[{name:'Visitor',type:'perspective',perspective}];
  const {x,z,yaw,pitch}=room.pose;
  const rotation=new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch,-yaw,0,'YXZ')).toArray();
  json.scenes[0].nodes.push(json.nodes.push({camera:0,name:'Visitor',translation:[x,1.61+room.floor,z],rotation})-1);
  json.buffers[0].byteLength=size;
  const text=new TextEncoder().encode(JSON.stringify(json)),pad=(4-text.length%4)%4;
  const binary=new Uint8Array(28+text.length+pad+size),view=new DataView(binary.buffer);
  const put=(i,n)=>view.setUint32(i,n,true);
  put(0,0x46546c67);put(4,2);put(8,binary.byteLength);put(12,text.length+pad);put(16,0x4e4f534a);
  binary.set(text,20);let offset=20+text.length;
  binary.fill(32,offset,offset+pad);offset+=pad;
  put(offset,size);put(offset+4,0x004e4942);offset+=8;
  for(const data of chunks){binary.set(data,offset);offset+=data.length;}
  if(offset!==binary.byteLength)throw new Error('Inconsistent GLB length');
  return new Blob([binary],{type:'model/gltf-binary'});
}
