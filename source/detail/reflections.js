// Reflect the active camera through a polished surface. Only the current
// interior allocates targets, with no recursive rendering or GPU readback.
function studioReflections(ctx){
  const mirrors=[],virtual=new THREE.PerspectiveCamera(),dir=vec(0,0,0),aim=vec(0,0,0);
  function add(x,y,z,width,height,normal,reflectance,blur=1.3){
    const axis=vec(...normal),origin=vec(x,y,z);
    const matrix=new THREE.Matrix4(),buffer={value:null},spread={value:0};
    const m=new THREE.MeshBasicMaterial({transparent:true,opacity:reflectance,depthWrite:false});
    m.customProgramCacheKey=()=>'interior reflection';
    m.onBeforeCompile=sh=>{
      Object.assign(sh.uniforms,{uReflect:{value:matrix},uMirror:buffer,uSoftness:spread,uAxis:{value:axis}});
      sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
        uniform mat4 uReflect;
        varying vec4 reflectionPoint;
        varying vec3 reflectionRay;`).replace('#include <project_vertex>',`#include <project_vertex>
          vec4 samplePosition=modelMatrix*vec4(position,1.);
          reflectionPoint=uReflect*samplePosition;
          reflectionRay=cameraPosition-samplePosition.xyz;`);
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
        varying vec4 reflectionPoint;
        varying vec3 reflectionRay;
        uniform vec3 uAxis;
        uniform sampler2D uMirror;
        uniform float uSoftness;`).replace('#include <color_fragment>',`
          vec2 coord=reflectionPoint.xy/reflectionPoint.w*.5+.5;
          vec2 offset=vec2(uSoftness,0.);
          vec3 ref=texture2D(uMirror,coord).rgb*4.;
          ref+=texture2D(uMirror,coord+offset).rgb+texture2D(uMirror,coord-offset).rgb;
          ref+=texture2D(uMirror,coord+offset.yx).rgb+texture2D(uMirror,coord-offset.yx).rgb;
          float fresnel=1.-clamp(dot(normalize(reflectionRay),uAxis),0.,1.);
          diffuseColor=vec4(ref*.125,opacity*(.42+.76*fresnel*fresnel));`);
    };
    const mesh=ctx.k.raw(new THREE.PlaneGeometry(width,height),m,x,y,z,axis.x?Math.sign(axis.x)*HALF:0,axis.y?-HALF:0);
    mesh.name='reflection';mesh.visible=false;mesh.renderOrder=0;
    mirrors.push({axis,origin,matrix,mesh,buffer,spread,blur,target:null});
  }
  let last='';
  function render(scene,camera,renderer,quality){
    if(!mirrors.length)return;
    const full=quality==='high',active=quality!=='saver';
    const old=renderer.getRenderTarget(),clip=renderer.clippingPlanes;
    const key=camera.matrixWorld.elements.join()+camera.projectionMatrix.elements.join()+quality;
    if(last===key)return;
    for(const m of mirrors)m.mesh.visible=false;
    if(!active){last=key;return;}
    const tasks=mirrors.filter(m=>full||m.axis.y>0);
    try{
      for(const m of tasks){
        const {axis,origin,matrix,buffer,blur,spread}=m;
        const extent=full?640:384;
        if(!m.target)m.target=new THREE.WebGLRenderTarget(extent,extent);
        else m.target.setSize(extent,extent);
        spread.value=blur/extent;buffer.value=m.target.texture;
        const distance=dir.subVectors(camera.position,origin).dot(axis);
        virtual.position.copy(camera.position).addScaledVector(axis,-2*distance);
        camera.getWorldDirection(dir);
        aim.copy(virtual.position).add(dir.reflect(axis));
        virtual.up.set(0,1,0).applyQuaternion(camera.quaternion).reflect(axis);
        virtual.lookAt(aim);virtual.updateMatrixWorld(true);
        virtual.near=camera.near;virtual.far=camera.far;
        virtual.projectionMatrix.copy(camera.projectionMatrix);
        virtual.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
        matrix.multiplyMatrices(virtual.projectionMatrix,virtual.matrixWorldInverse);
        renderer.clippingPlanes=[new THREE.Plane(axis,-origin.dot(axis)-.017)];
        renderer.setRenderTarget(m.target);
        renderer.render(scene,virtual);
      }
      last=key;
    }finally{
      renderer.setRenderTarget(old);renderer.clippingPlanes=clip;
      for(const m of tasks)m.mesh.visible=true;
    }
  }
  return {add,render,invalidate(){last='';},dispose(){for(const m of mirrors)m.target?.dispose();mirrors.length=0;}};
}
