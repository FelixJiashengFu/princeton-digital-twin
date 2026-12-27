// Bake a soft floor attenuation field when the room changes. One texture
// lookup covers all the furniture; moving the camera does not rebake it.
function contactMap(info,solids){
  const {w,d,ad}=info;
  const density=Math.min(28,1024/(d+ad),768/w);
  const sx=Math.ceil(w*density),sy=Math.ceil((d+ad)*density);
  const mask=document.createElement('canvas');mask.width=sx;mask.height=sy;
  const pen=mask.getContext('2d');
  pen.scale(sx/w,sy/(d+ad));pen.translate(w*.5,d*.5);
  pen.fillStyle='black';
  for(const b of solids){
    pen.save();pen.translate(b.x,b.z);pen.rotate(-b.angle);
    pen.fillRect(-b.width*.452,-b.depth*.442,.904*b.width,.884*b.depth);
    pen.restore();
  }
  const texture=canvasMap(sx,sy,(g)=>{
    g.fillStyle='white';g.fillRect(0,0,sx,sy);
    for(const [radius,alpha] of [[.371,.31],[.124,.21],[.044,.16]]){
      g.filter='blur('+Math.max(.6,radius*density)+'px)';
      g.globalAlpha=alpha;g.drawImage(mask,0,0);
    }
  });
  texture.colorSpace=THREE.NoColorSpace;texture.anisotropy=1;
  return texture;
}
