// v2: test the shipped single file or a live Pages URL in an isolated browser.
// ATLAS_URL=https://... ATLAS_SHOTS=... node qa/verify-v11.mjs
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const url=process.env.ATLAS_URL||new URL('../index.html',import.meta.url).href;
const launch=process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:(process.env.CHROMIUM_ARGS||'').split(' ').filter(Boolean)}:{};
const shots=process.env.ATLAS_SHOTS;
if(shots)mkdirSync(shots,{recursive:true});
const browser=await chromium.launch(launch);
const errors=[],offsite=[],failures=[];
const wait=page=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
const read=(page,fn)=>page.evaluate(fn);
const verify=(ok,name)=>{console.log((ok?'PASS ':'FAIL ')+name);if(!ok)failures.push(name);};
const next=async(page,key)=>{await page.keyboard.press(key);await wait(page);};
const click=async(page,selector)=>{await page.locator(selector).first().click();await wait(page);};
const screen=async(page,key)=>{
  if(shots)await page.screenshot({path:join(shots,key+'.jpg'),quality:94,timeout:60000});
};
const current=p=>read(p,()=>{const a=__atlas,r=a.indoor.room;return {mode:a.state.mode,season:a.state.season,time:a.state.time,
  id:r?.info.id,pose:r&&{...r.pose},room:r?.info.main,zone:document.querySelector('#roomArea').textContent,
  active:document.querySelector('#roomStops [aria-pressed=true]')?.textContent,cut:!!a.indoor.section,
  annex:r?.annex,hash:location.hash,photo:a.state.photo};});
async function open(fragment='',size=[1280,800],touch=false){
  const page=await browser.newPage({viewport:{width:size[0],height:size[1]},hasTouch:touch,reducedMotion:'reduce',acceptDownloads:true});
  page.on('pageerror',e=>errors.push('exception '+e.stack));
  page.on('console',m=>{if(m.type()==='error'||/INVALID_OPERATION|VALIDATE_STATUS|context lost/i.test(m.text()))errors.push(m.text().slice(0,1150));});
  page.on('request',q=>{if(/^https?:/.test(q.url())&&(url.startsWith('file:')||new URL(q.url()).origin!==new URL(url).origin))offsite.push(q.url());});
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url().slice(0,160));});
  await page.goto(url+fragment,{waitUntil:'load',timeout:90000});
  await page.waitForFunction(()=>window.__atlas?.state.ready&&window.__atlas.state.blender===953&&window.__atlas.traffic,null,{timeout:60000});
  await wait(page);
  return page;
}
async function fits(page,selectors){
  return page.evaluate(ss=>{
    const out=[],rects=[];
    for(const s of ss){
      for(const el of document.querySelectorAll(s)){
        const r=el.getBoundingClientRect();
        if(!r.width||!r.height||getComputedStyle(el).visibility==='hidden')continue;
        const {left,top,right,bottom}=r;
        if(left<-.5||top<-.5||right>innerWidth+.5||bottom>innerHeight+.5)out.push([s,'offscreen',left,top,right,bottom]);
        for(const [name,q]of rects){
          if(Math.min(r.right,q.right)-Math.max(r.left,q.left)>2&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>2)out.push([s,'overlap',name]);
        }
        rects.push([s,r]);
      }
    }
    return out;
  },selectors);
}
try{
  const page=await open();
  const stats=await read(page,()=>({version:document.body.dataset.version,doors:__atlas.exterior.stats,trees:__atlas.trees,
    destinations:__atlas.indoor.destinations.size,landmarks:__atlas.landmarks.length,selected:__atlas.state.selected}));
  console.log(JSON.stringify(stats));
  verify(stats.version==='2.0.0'&&stats.doors.landmarkDoors===stats.landmarks&&stats.destinations===stats.doors.doors,'all walkable scenes have door metadata and vice versa');
  verify(stats.doors.openings>40000&&stats.doors.facades>900&&stats.trees>=1800&&stats.doors.beds>600,'campus-wide glazing and landscape coverage');
  const roofs=await read(page,()=>{
    let total=0,downArea=0,largest=0;
    const a=new THREE.Vector3(),b=a.clone(),c=a.clone();
    for(const m of __atlas.meshes.values()){
      const g=m.userData.blenderGeo,p=g.attributes.position;
      for(const span of g.groups.filter(s=>s.materialIndex===0))for(let i=span.start;i<span.start+span.count;i+=3){
        a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);
        const normal=b.sub(a).cross(c.sub(a)),area=normal.length()*.5;total++;
        if(normal.y<0&&area>.01){downArea+=area;largest=Math.max(largest,area);}
      }
    }
    return {total,downArea,largest};
  });
  verify(roofs.total>0&&roofs.downArea<1&&roofs.largest<=.25,'rendered roof winding '+JSON.stringify(roofs));
  await screen(page,'campus');
  await click(page,'#roomBrowse');
  verify(await page.locator('#roomHighlights img').evaluateAll(images=>images.length===6&&images.every(i=>i.complete&&i.naturalWidth>0)),'gallery loads six local preview renders');
  await screen(page,'gallery');
  await page.locator('#roomSearch').fill('Frick');
  verify(await page.locator('#roomList [data-room-id="59268697"]').isVisible(),'English catalog search');
  await click(page,'#roomList [data-room-id="59268697"]');
  const start=await current(page);
  verify(start.id==='59268697'&&start.mode==='interior'&&start.hash.includes('i=59268697'),'enter the Frick atrium');
  await page.keyboard.down('w');await page.waitForFunction(z=>__atlas.indoor.room.pose.z<z-.15,start.pose.z,{timeout:12000});await page.keyboard.up('w');
  const moved=await current(page);
  verify(moved.pose.z<start.pose.z,'W moves the camera forward');
  await page.mouse.move(630,390);await page.mouse.down();await page.mouse.move(761,429,{steps:3});await page.mouse.up();
  verify((await current(page)).pose.yaw>.3,'drag changes the indoor heading');
  await next(page,'2');
  verify((await current(page)).active==='分子'&&await read(page,()=>__atlas.indoor.room.root.userData.fullerene.bonds===90),'C60 observation point');
  await screen(page,'frick-c60');
  await click(page,'#roomDecks [data-level="1"]');
  verify((await current(page)).zone==='中层连桥'&&await read(page,()=>__atlas.indoor.room.camera.position.y>5),'walking on the middle bridge');
  await next(page,'f');
  await page.waitForFunction(()=>location.hash.includes('floor=2'));
  verify((await current(page)).zone==='高层连桥','keyboard cycles elevated levels');
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>__atlas?.indoor.room?.level===2&&__atlas.state.blender===953);
  verify(await read(page,()=>!__atlas.indoor.room.free(0,0)&&__atlas.indoor.room.floor>8),'elevated link preserves the level and prevents walking into the void');
  await click(page,'#roomDecks [data-level="0"]');
  await next(page,'1');
  const travel=await current(page);
  await page.mouse.click(640,644);
  await page.waitForFunction(z=>__atlas.indoor.room.pose.z<z-.16,travel.pose.z,{timeout:10000});
  verify((await current(page)).pose.z<travel.pose.z,'click the floor to walk to a free destination');
  await next(page,'2');
  await click(page,'#roomInfo');verify(await page.locator('#roomScope').isVisible(),'room interpretation and attribution');
  await next(page,'Escape');verify((await current(page)).mode==='interior','Escape dismisses notes first');
  await click(page,'#roomSection');verify((await current(page)).cut,'section switches on');
  await screen(page,'section');
  const before=await read(page,()=>__atlas.indoor.section.scale);
  await page.mouse.move(640,400);await page.mouse.wheel(0,-100);await wait(page);
  verify(await read(page,()=>__atlas.indoor.section.scale)<before,'section zoom');
  await page.mouse.click(640,400);await wait(page);
  verify(!(await current(page)).cut,'land on floor from the section');
  await click(page,'#roomStops [data-stop="3"]');
  verify((await current(page)).annex,'connected second space');
  await click(page,'#lightBtn');
  verify((await current(page)).time===21,'night lighting indoors');
  await click(page,'#roomPhoto');verify((await current(page)).photo,'room photo view opens');
  const download=page.waitForEvent('download',{timeout:20000});await click(page,'#photoSave');
  const png=await download;verify(png.suggestedFilename().endsWith('.png')&&await read(page,()=>__atlas.state.lastPhoto.bytes>25000),'saved a nonempty room photo');
  await next(page,'Escape');verify(!(await current(page)).photo,'return from photo mode');
  const initialLink=await read(page,()=>__atlas.linkFor(__atlas.indoor.params()));
  await page.goto(initialLink);await page.reload({waitUntil:'load'});await page.waitForFunction(()=>__atlas?.indoor.room&&__atlas.state.blender);
  const shared=await current(page);
  verify(shared.id==='59268697'&&shared.time===21&&shared.annex,'shared room, lighting and position survive a reload');
  await next(page,'e');
  verify((await current(page)).mode==='orbit'&&await read(page,()=>__atlas.state.selected==='59268697'),'exit through the interior door to the same building');
  await click(page,'#insideEnter');verify((await current(page)).id==='59268697','entry from details');
  await click(page,'#roomLeave');
  await click(page,'#detailFly');
  await page.waitForFunction(()=>__atlas.state.nearby==='59268697');
  const old=await read(page,()=>({...__atlas.walk}));
  await next(page,'e');verify((await current(page)).id==='59268697','E enters the selected facade');
  await next(page,'Escape');
  verify(await page.evaluate(old=>__atlas.state.mode==='walk'&&Math.hypot(old.x-__atlas.walk.x,old.z-__atlas.walk.z)<.01,old),'exit returns to the saved outdoor walk');
  await click(page,'[data-view="orbit"]');
  await click(page,'#tmOpen');verify(!await page.locator('#insideEnter').isVisible()&&await read(page,()=>!__atlas.exterior.nearLayer.visible&&!__atlas.exterior.farLayer.visible),'history mode keeps contemporary entrances and trims hidden');
  await click(page,'#tmClose');
  await click(page,'#layersBtn');await click(page,'#layerDetail');
  verify(await read(page,()=>!__atlas.exterior.farLayer.visible&&__atlas.exterior.uniform.value===0),'exterior detail toggle affects geometry and shading');
  await click(page,'#layerDetail');await click(page,'#layersBtn');
  const paths=await page.evaluate(()=>{
    const a=__atlas;
    const test=()=>a.arcades.map(p=>{
      let blocked=0;
      for(let j=0;j<=80;j++){
        const t=(j/80-.5)*(p.len+2);
        if(a.blocked(p.x+p.nx*t,p.z+p.nz*t,.7))blocked++;
      }
      const ray=new THREE.Raycaster(new THREE.Vector3(p.x-p.nx*(p.len/2+.9),2.6,p.z-p.nz*(p.len/2+.9)),
        new THREE.Vector3(p.nx,0,p.nz),0,p.len+1.8);
      return {name:p.name,blocked,hits:ray.intersectObjects(p.ids.map(id=>a.meshes.get(id)),false).length};
    });
    const models=test();a.setRoofs(false);const plain=test();a.setRoofs(true);
    return {models,plain};
  });
  console.log('Arcades',JSON.stringify(paths));
  verify(paths.models.length===5&&[...paths.models,...paths.plain].every(r=>r.hits===0&&r.blocked===0),'five open passages in both plain and Blender meshes');
  const approach=await page.evaluate(()=>{
    const a=__atlas;
    const failures=[];
    for(const l of a.landmarks){
      const ok=a.startAtDoor(l.id);
      if(!ok||a.state.nearby!==l.id||a.blocked(a.walk.x,a.walk.z,.7))failures.push(l.en);
    }
    a.setMode('orbit');return failures;
  });
  verify(!approach.length,'each landmark arrival chooses its own entrance '+JSON.stringify(approach));
  // A single browser context exercises disposal, shader variants and every large venue.
  const reports=[];
  for(let i=0;i<stats.landmarks;i++){
    const result=await page.evaluate(async i=>{
      const a=__atlas,id=a.landmarks[i].id,ui=a.indoor;
      const ok=ui.enter(id);a.setLight(i%2===0?14:20.5);
      const tick=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      await tick();
      const room=ui.room,good=room.free(room.pose.x,room.pose.z),count=room.root.userData.instances;
      const ctx=a.renderer.getContext(),width=ctx.drawingBufferWidth,height=ctx.drawingBufferHeight;
      const pixels=new Uint8Array(4),values=[];
      for(const y of [.26,.49,.77])for(const x of [.24,.49,.73]){
        ctx.readPixels(Math.floor(x*width),Math.floor(y*height),1,1,ctx.RGBA,ctx.UNSIGNED_BYTE,pixels);
        values.push(pixels[0]+pixels[1]+pixels[2]);
      }
      return {ok:ok&&good&&room.info.id===id&&room.stops.length===5&&count>135&&new Set(values).size>2&&!ctx.isContextLost()&&ctx.getError()===ctx.NO_ERROR,
        id,type:room.info.type,textures:a.renderer.info.memory.textures,triangles:a.renderer.info.render.triangles};
    },i);
    reports.push(result);
    if(!result.ok)console.log('check scene',i+1,result);
    if(shots)await screen(page,'landmark-'+String(i+1).padStart(2,'0'));
  }
  verify(reports.every(r=>r.ok),'all '+reports.length+' landmarks render varied pixels, valid geometry and five viewpoints');
  verify(Math.max(...reports.map(r=>r.textures))<110,'bounded live textures after repeated swaps');
  await next(page,'Escape');
  await page.goto(url+'#i=27341305&p=0,400,nan,80&s=winter');
  await page.waitForFunction(()=>__atlas?.indoor.room?.info.id==='27341305');
  verify(await read(page,()=>{const r=__atlas.indoor.room;return r.free(r.pose.x,r.pose.z)&&__atlas.state.season==='winter';}),'malformed indoor position falls back to an unobstructed start');
  await page.close();
  const mobile=await open('',[390,844],true);
  for(const [width,height]of [[320,640],[390,844],[768,1024],[1024,768],[1440,900],[844,390]]){
    await mobile.setViewportSize({width,height});await wait(mobile);
    const homeOverflow=await fits(mobile,['.brand','#roomBrowse','#tourStart','#aboutBtn','.view-switch','#layersBtn']);
    verify(!homeOverflow.length,width+'px outdoor controls '+JSON.stringify(homeOverflow));
    await mobile.locator('#roomBrowse').tap();await mobile.locator('#roomHighlights [data-room-id="27341319"]').tap();await wait(mobile);
    const over=await fits(mobile,['.room-title','.room-actions','.time-control','#roomStops','.room-plan','#roomStick','#roomDecks']);
    verify(!over.length,width+'px room controls '+JSON.stringify(over));
    if(width===390){
      await mobile.locator('[data-stop="1"]').tap();await wait(mobile);
      verify((await current(mobile)).active==='彩窗','touch changes viewpoint');
      const pos=await mobile.locator('#roomStick').boundingBox(),touch=await mobile.context().newCDPSession(mobile);
      const old=await current(mobile);
      const point={x:Math.round(pos.x+pos.width*.5),y:Math.round(pos.y+pos.height*.23),id:1};
      await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
      await mobile.waitForFunction(z=>__atlas.indoor.room.pose.z<z-.08,old.pose.z,{timeout:12000});
      await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      verify((await current(mobile)).pose.z<old.pose.z,'touch joystick moves the camera');
    }
    await screen(mobile,'mobile-'+width);await mobile.locator('#roomLeave').tap();await wait(mobile);
  }
  await mobile.close();
  verify(!offsite.length,'no external asset requests');
  if(errors.length)console.error(errors.slice(0,5));
  verify(!errors.length,'clean WebGL console and no page errors');
  assert.deepEqual(failures,[]);
}finally{await browser.close();}
