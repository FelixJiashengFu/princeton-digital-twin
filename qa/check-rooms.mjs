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
const types={},failures=[],started=Date.now();
let count=0,featured=0,points=0,passed=0,peak=0,decks=0;
for(const b of buildings){
  const lm=landmarks.get(b.id),profile=roomInfo(b);
  const check=(ok,message)=>{if(!ok)failures.push([b.id,b.name,profile?.type,message]);};
  if(lm)check(profile?.featured,'missing landmark scene');
  if(!profile)continue;
  if(process.argv.includes('--quick')&&!lm&&types[profile.type])continue;
  types[profile.type]=(types[profile.type]||0)+1;
  count++;if(lm)featured++;
  let room;
  try{
    room=createInterior(b,lm,'summer');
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
      check(!room.free(0,0),'upper walkway should not extend across an open void');
      for(const p of room.stops) {
        points++;room.visit(0);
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
if(featured!==landmarks.size)failures.push(['landmarks',featured]);
console.log({count,featured,types,decks,points,passed,peak,failures:failures.length,elapsed:Math.round((Date.now()-started)/1000)});
if(failures.length){
  console.log(JSON.stringify(failures.slice(0,30),null,1));
  if(process.env.ROOM_REPORT)fs.writeFileSync(process.env.ROOM_REPORT,JSON.stringify(failures));
  process.exitCode=1;
}
