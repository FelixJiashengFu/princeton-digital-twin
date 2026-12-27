// Full scene inventory (35 featured plus procedural spaces). This also runs
// without a browser, with a drawing sink in place of runtime canvas textures.
import fs from 'node:fs';
import vm from 'node:vm';
const root=new URL('../',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
const sink=new Proxy({}, {get:(_,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{}});
const sandbox=vm.createContext({console,document:{createElement:()=>({getContext:()=>sink})}});
vm.runInContext(read('dist/vendor/three.min.js'),sandbox);
const detail=fs.readdirSync(new URL('source/detail/',root)).filter(p=>p.endsWith('.js')).sort().map(p=>read('source/detail/'+p)).join('\n');
const {roomInfo,createInterior,walkRoute}=vm.runInContext("(()=>{'use strict';\n"+detail+'\nreturn {roomInfo,createInterior,walkRoute};})()',sandbox);
const landmarks=new Map(JSON.parse(read('source/landmarks.json')).map(l=>[l.id,l]));
const buildings=JSON.parse(read('dist/campus-data.json')).buildings;
const focus=process.argv.find(p=>p.startsWith('--focus='))?.slice(8).split(',');
const types={},failures=[],started=Date.now();
let galleryRooms=0,sightlines=0;
// An unobstructed position may still be facing a pillar. Include the
// centre and four off-axis samples at each featured observation point.
function checkSightlines(room,check){
  const {THREE}=sandbox;
  const probe=new THREE.Raycaster();
  probe.near=.016;probe.far=.65;
  room.root.updateMatrixWorld(true);
  for(let level=0;level<=room.galleries.length;level++){
    room.changeLevel(level);
    for(let n=0;n<room.stops.length;n++){
      room.visit(n);room.view(1.6);
      const label=room.stops[n].label;
      let near=0;
      for(const [x,y] of [[0,0],[-.45,-.35],[.45,.35],[.45,-.35],[-.45,.35]]){
        probe.setFromCamera(new THREE.Vector2(x,y),room.camera);
        const hit=probe.intersectObject(room.root,true).find(t=>t.object.visible&&!t.object.material.transparent);
        if(!hit)continue;
        near++;
        check(x!==0&&hit.distance>=.31,'obstructed '+level+' '+label+' '+hit.object.material.name);
      }
      check(near<=2,'view too close to geometry '+label);
      sightlines++;
    }
  }
  room.changeLevel(0);
}
let count=0,featured=0,points=0,passed=0,peak=0,decks=0;
for(const b of buildings){
  const lm=landmarks.get(b.id),profile=roomInfo(b);
  if(focus&&!focus.includes(profile?.study?.room))continue;
  const check=(ok,message)=>{if(!ok)failures.push([b.id,b.name,profile?.type,message]);};
  if(lm)check(profile?.featured,'missing landmark scene');
  if(!profile)continue;
  if(process.argv.includes('--quick')&&!lm&&types[profile.type])continue;
  types[profile.type]=(types[profile.type]||0)+1;
  count++;if(lm)featured++;
  let room;
  try{
    room=createInterior(b,lm,'summer');
    room.view(1.6);
    check(Number.isFinite(room.floor)&&Math.abs(room.camera.position.y-room.floor-1.61)<.001,'camera eye level');
    if(room.galleries.length)galleryRooms++;
    if(lm)checkSightlines(room,check);
    check(room.stops.length===5,'missing stops');
    check(new Set(room.stops.map(p=>p.label)).size===5,'duplicate stop label');
    const info=room.info;
    peak=Math.max(peak,room.root.userData.instances);
    check(room.root.userData.instances>135,'empty room');
    room.root.traverse(o=>{
      if(o.isInstancedMesh)check(o.instanceMatrix.array.every(Number.isFinite)&&Number.isFinite(o.boundingSphere.radius),'invalid '+o.name+' matrix');
    });
    if(info.type==='chemistry'){
      const c=room.root.userData.fullerene;
      check(c?.atoms===60&&c.bonds===90,'fullerene count');
    }
    check(!room.free(0,info.d/2+info.ad+1)&&!room.free(info.w/2,0),'perimeter collision');
    check(room.free(0,info.d/2),'interior passage');
    for(const p of room.stops){
      points++;room.visit(0);
      check(room.free(p.x,p.z)&&Number.isFinite(p.yaw+p.pitch),'unsafe stop '+p.label);
      if(p===room.stops[0]){passed++;continue;}
      const route=walkRoute(room,p.x,p.z);
      if(!route.length){check(false,'unreachable '+p.label);continue;}
      for(const [x,z]of route)room.move(x-room.pose.x,z-room.pose.z);
      if(Math.hypot(p.x-room.pose.x,p.z-room.pose.z)>.1)check(false,'blocked '+p.label);
      else passed++;
    }
    room.visit(0);
    const entry=walkRoute(room,0,info.d/2-.44);
    check(entry.length>0,'cannot reach the opening');
    for(const [x,z]of entry)room.move(x-room.pose.x,z-room.pose.z);
    room.move(0,info.ad+20);
    check(room.annex&&room.atExit&&room.free(room.pose.x,room.pose.z),'passage or exit blocked');
    for(let j=1;j<=room.galleries.length;j++){
      check(room.changeLevel(j),'failed to switch floors');decks++;
      const voidPoint=room.deck.voidPoint||[0,0];
      check(!room.free(...voidPoint),'upper walkway should not extend across an open void');
      // Check the actual rendered support as well as the walkable-zone model.
      const ray=new sandbox.THREE.Raycaster(undefined,new sandbox.THREE.Vector3(0,-1,0),.001,.274);
      room.root.updateMatrixWorld(true);
      const onDeck=(x,z)=>{
        ray.ray.origin.set(x,room.floor+.137,z);
        return ray.intersectObject(room.root,true).some(hit=>!hit.object.material.transparent);
      };
      check(!onDeck(...voidPoint),'upper well contains stray geometry');
      for(const p of room.stops) {
        points++;room.visit(0);
        check(onDeck(p.x,p.z),'no rendered floor at '+j+' '+p.label);
        const route=walkRoute(room,p.x,p.z);
        if(!route.length){check(false,'unreachable upper stop '+j+' '+p.label);continue;}
        for(const [x,z]of route)room.move(x-room.pose.x,z-room.pose.z);
        if(Math.hypot(p.x-room.pose.x,p.z-room.pose.z)>.1)check(false,'blocked upper stop '+j+' '+p.label);
        else passed++;
      }
    }
    if(count%100===0)console.log('Built',count,'rooms, issues',failures.length);
  }catch(e){check(false,e.stack);}
  finally{room?.dispose();}
}
if(focus&&count!==focus.length)failures.push(['focus, missing study',count,focus.length]);
if(!focus&&featured!==landmarks.size)failures.push(['landmarks',featured]);
console.log({count,featured,types,galleryRooms,decks,points,passed,sightlines,peak,failures:failures.length,elapsed:Math.round((Date.now()-started)/1000)});
if(failures.length){
  console.log(JSON.stringify(failures.slice(0,30),null,1));
  if(process.env.ROOM_REPORT)fs.writeFileSync(process.env.ROOM_REPORT,JSON.stringify(failures));
  process.exitCode=1;
}
