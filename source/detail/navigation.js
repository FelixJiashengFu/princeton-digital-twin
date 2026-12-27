// A small in-room grid keeps click-to-walk routes away from desks, walls and columns.
// Keyboard and touch movement use the same circle/rectangle test without snapping.
function walkRoute(room,tx,tz) {
  if(!room.free(tx,tz))return [];
  const {pose,info}=room;
  // A narrow balcony still needs at least one grid point through its
  // thinnest walkable strip after the avatar's safety margin is subtracted.
  const delta=room.deck?.loop ? .154:room.deck?.zones.some(s=>Math.min(s[2],s[3])<.962) ? .119:.287;
  const cols=Math.ceil(info.w/delta),rows=Math.ceil((info.d+info.ad)/delta);
  const x0=-info.w/2,z0=-info.d/2;
  const at=i=>[x0+(i%cols+.5)*delta,z0+(Math.floor(i/cols)+.5)*delta];
  function nearest(x,z) {
    const qx=Math.floor((x-x0)/delta),qz=Math.floor((z-z0)/delta);
    let best=-1,distance=Infinity;
    for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){
      const q=(qz+dz)*cols+qx+dx;
      if(q<0||q>=rows*cols)continue;
      const [a,b]=at(q),d=(a-x)**2+(b-z)**2;
      if(d<distance&&room.free(a,b,.318)&&room.free((a+x)*.5,(b+z)*.5)){
        best=q;distance=d;
      }
    }
    return best;
  }
  const from=nearest(pose.x,pose.z),to=nearest(tx,tz);
  if(from<0||to<0)return [];
  const prev=new Int32Array(cols*rows).fill(-1),queue=[from];prev[from]=from;
  for(let j=0;j<queue.length&&prev[to]<0;j++){
    const here=queue[j];
    for(const step of [1,-1,cols,-cols]){
      const next=here+step;if(next<0||next>=prev.length||prev[next]!==-1)continue;
      if(!room.free(...at(next),.318)){prev[next]=-2;continue;}
      prev[next]=here;queue.push(next);
    }
  }
  if(prev[to]<0)return [];
  const path=[[tx,tz]];
  for(let i=to;i!==from;i=prev[i])path.push(at(i));
  path.push(at(from));path.reverse();
  // Visibility pruning avoids the staircase motion of a raw grid route.
  const waypoints=[];let a=pose.x,b=pose.z;
  for(let i=0;i<path.length;){
    let end=i;
    for(let j=path.length-1;j>i;j--){
      const [x,z]=path[j],n=Math.ceil(Math.hypot(x-a,z-b)/.107);
      let ok=true;
      for(let l=1;l<n&&ok;l++)ok=room.free(a+(x-a)*l/n,b+(z-b)*l/n);
      if(ok){end=j;break;}
    }
    [a,b]=path[end];waypoints.push(path[end]);i=end+1;
  }
  return waypoints;
}
function floorPlan(room,canvas,route) {
  const {info,pose,solids}=room,{w,d,ad,aw,door}=info;
  const g=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
  const scale=Math.min((W-32)/w,(H-32)/(d+ad));
  const ox=W/2,oz=H/2-ad*scale/2;
  g.clearRect(0,0,W,H);g.save();g.translate(ox,oz);g.scale(scale,scale);
  g.beginPath();g.rect(-w/2,-d/2,w,d);g.rect(-aw/2,d/2,aw,ad);
  g.fillStyle='#f9f3dc';g.fill();g.strokeStyle='#98a395';g.lineWidth=3.25/scale;g.stroke();
  g.fillStyle='#f9f3dc';g.fillRect(-door/2,d/2-2.4/scale,door,4.8/scale);
  g.fillStyle='#f88647';g.fillRect(-1.13,d/2+ad-2.5/scale,2.26,5/scale);
  g.fillStyle='#9daea1';
  for(const b of solids){
    g.save();g.translate(b.x,b.z);g.rotate(-b.angle);
    g.fillRect(-b.width/2,-b.depth/2,b.width,b.depth);g.restore();
  }
  if(room.deck){
    g.fillStyle='#263b32db';g.fillRect(-w/2,-d/2,w,d);g.fillRect(-aw/2,d/2,aw,ad);
    g.fillStyle='#ffecca';
    for(const [x,z,width,depth]of room.deck.zones)g.fillRect(x-width/2,z-depth/2,width,depth);
    if(room.deck.loop){
      g.beginPath();
      for(const r of room.deck.loop){
        for(let i=0;i<8;i++){
          const a=i*PI/4+PI/8,t=r/Math.cos(PI/8);
          g[i?'lineTo':'moveTo'](t*Math.cos(a),t*Math.sin(a));
        }
        g.closePath();
      }
      g.fill('evenodd');
    }
  }
  if(route.length){
    g.beginPath();g.moveTo(pose.x,pose.z);for(const p of route)g.lineTo(...p);
    g.lineWidth=3/scale;g.strokeStyle='#d4521a';g.stroke();
  }
  g.translate(pose.x,pose.z);g.rotate(pose.yaw);
  g.beginPath();g.moveTo(0,0);g.arc(0,0,39/scale,-HALF-.551,-HALF+.551);g.closePath();
  g.fillStyle='#cc531e66';g.fill();roundPath(g,0,0,8.8/scale);
  g.fillStyle='#d4521a';g.fill();g.strokeStyle='#ffffff';g.lineWidth=3.6/scale;g.stroke();g.restore();
  return (a,b)=>[(a*W-ox)/scale,(b*H-oz)/scale];
}
function renderRoom(room,renderer,aspect,section,quality) {
  const {camera,info,scene}=room;
  const level=quality==='high'?1536:quality==='balanced'?1024:768;
  const sun=scene.children.find(o=>o.isDirectionalLight&&o.castShadow);
  if(sun.shadow.mapSize.x!==level){
    sun.shadow.map?.dispose();sun.shadow.map=null;
    sun.shadow.mapSize.set(level,level);sun.shadow.needsUpdate=true;
  }
  sun.shadow.autoUpdate=false;
  if(!section){room.view(aspect);room.mirrors.render(scene,camera,renderer,quality);renderer.render(scene,camera);return;}
  room.mirrors.render(scene,camera,renderer,'saver');
  const old=renderer.clippingPlanes,background=scene.background;
  try {
    const {w,d,ad}=info;
    const phi=section.phi,t=section.yaw;
    const width=Math.abs(w*Math.cos(t))+Math.abs((d+ad)*Math.sin(t));
    const depth=Math.abs(w*Math.sin(t))+Math.abs((d+ad)*Math.cos(t));
    const focusY=room.floor+.74;
    const radius=section.scale*(Math.max(width/aspect,depth*Math.cos(phi)+2.41)*1.42+depth*Math.sin(phi)*.59);
    const cx=Math.sin(t)*Math.sin(phi),cz=Math.cos(t)*Math.sin(phi);
    camera.position.set(cx*radius,Math.cos(phi)*radius+focusY,ad/2+cz*radius);
    camera.lookAt(0,focusY,ad/2);
    camera.zoom=1;camera.fov=46;camera.far=Math.max(125,radius*2.3);camera.aspect=aspect;camera.updateProjectionMatrix();camera.updateMatrixWorld();
    renderer.clippingPlanes=[new THREE.Plane(vec(0,-1,0),room.floor+2.288)];
    scene.background=atlasColor(0x303d39);
    renderer.render(scene,camera);
  }finally{renderer.clippingPlanes=old;scene.background=background;}
}
function floorHit(room,canvas,x,y){
  const rect=canvas.getBoundingClientRect(),ray=new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2((x-rect.left)/rect.width*2-1,1-(y-rect.top)/rect.height*2),room.camera);
  const target=new THREE.Plane(vec(0,1,0),-room.floor),v=vec(0,0,0);
  for(let i=0;i<6;i++){
    if(!ray.ray.intersectPlane(target,v))return null;
    const y=room.elevation(v.x,v.z);
    if(Math.abs(y-v.y)<.006)break;
    target.constant=-y;
  }
  return [v.x,v.z];
}
