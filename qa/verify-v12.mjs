// Photo-study regression checks, usable against a standalone copy or Pages.
// ATLAS_URL may point at a file: URL or a live site. No page resources are
// allowed to arrive from a network request after the initial document.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
const url=process.env.ATLAS_URL||new URL('../all-in-one.html',import.meta.url).href;
const opts=process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:(process.env.CHROMIUM_ARGS||'').split(' ').filter(Boolean)}:{};
const browser=await chromium.launch(opts),folder=process.env.ATLAS_SHOTS;
const errors=[],requests=[];
if(folder)mkdirSync(folder,{recursive:true});
const assertThat=(condition,title)=>{
  if(condition)console.log('PASS',title);
  else throw Error('FAIL '+title);
};
const shot=async (page,key)=>{
  if(folder)await page.screenshot({path:join(folder,key+'.jpg'),quality:93,timeout:90000});
};
const frames=async page=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
async function init(args={}){
  const page=await browser.newPage({viewport:{width:1276,height:792},reducedMotion:'reduce',...args});
  page.setDefaultTimeout(90000);
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,525));});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{
    if(r.resourceType()!=='document'&&/^https?:/.test(r.url()))requests.push(r.url().slice(0,250));
  });
  await page.goto(url);
  await page.waitForFunction(()=>window.__atlas?.state.blender===953);
  await page.waitForFunction(()=>Object.values(window.ATLAS_FINISHES).length===12);
  await frames(page);return page;
}
async function zoom(page,value){
  await page.locator('#roomLens').evaluate((input,v)=>{input.value=v;input.dispatchEvent(new Event('input'));},value);
  await frames(page);
}
try{
  const page=await init();
  const click=async selector=>{await page.locator(selector).first().click();await frames(page);};
  const api=(fn,arg)=>page.evaluate(fn,arg);
  const count=()=>page.locator('#roomList [data-room-id]').count();
  assertThat(await api(()=>document.body.dataset.version==='2.1.0'),'v2.1.0 has loaded');
  const scans=await api(async()=>{
    const surfaces=Object.values(window.ATLAS_FINISHES);
    await Promise.all(surfaces.map(async([,uri])=>{
      const img=new Image();img.src=uri;await img.decode();
      if(!img.naturalWidth||!img.naturalHeight)throw Error('surface sample failed');
    }));
    return surfaces.length;
  });
  assertThat(scans===12,'all embedded CC0 surface maps decode');
  await click('#roomBrowse');
  assert.equal(await count(),899);
  const images=await api(async()=>{
    const items=Object.values(window.ROOM_PREVIEWS);
    for(const uri of items){
      const img=new Image();img.src=uri;
      await img.decode();
      if(img.naturalWidth<450||!uri.startsWith('data:image/webp'))return -1;
    }
    return items.length;
  });
  assertThat(images===35&&await page.locator('#roomList img').count()===35,'35 distinct local render thumbnails decode');
  await shot(page,'catalog');
  await click('[data-basis="interior"]');
  assertThat(await count()===35&&await page.locator('#roomHighlights').isHidden(),'all 35 landmark interiors include photographic references');
  await page.locator('#roomSearch').fill('彩窗');
  assertThat(await count()>=3&&await page.locator('#roomList [data-room-id="27341319"]').count()===1,'search by an architectural detail');
  await page.locator('#roomSearch').fill('');
  await click('[data-basis="historic"]');
  assertThat(await count()>=6&&await page.locator('#roomList [data-room-id="1086611652"]').count()===1,'historical scenes are discoverable');
  await click('[data-basis="generic"]');
  assert.equal(await count(),864);
  await page.locator('#roomList button').first().click();
  await click('#roomInfo');
  assertThat(await page.locator('#studySources').isHidden()&&await page.locator('#roomBasis').textContent()==='通用示意','generated rooms do not inherit photo labels');
  await click('#roomDismiss');
  const records=await api(()=>__atlas.landmarks.map(l=>({id:l.id,en:l.en})));
  const notes=[];
  for(const [i,record] of records.entries()){
    const result=await api(id=>{
      const ui=__atlas.indoor;
      if(!ui.enter(id))throw Error('could not visit '+id);
      const room=ui.room,study=room.info.study,button=document.querySelector('#roomCompare');
      document.querySelector('#roomInfo').click();
      const refs=[...document.querySelectorAll('#studySources a')];
      const complete=refs.length===study.refs.length&&refs.every((a,j)=>a.href===new URL(study.refs[j][1]).href&&a.target==='_blank'&&a.rel.includes('noopener'));
      const display=document.querySelector('#roomScope').textContent.includes(study.limit)&&
        document.querySelector('#roomStory').textContent===study.note;
      if(!button.hidden)button.click();
      const selected=room.stops.findIndex(p=>p.x===room.pose.x&&p.z===room.pose.z);
      const expected=study.view||[0,0];
      return {id,key:study.room,scope:study.scope,complete,display,refs:refs.length,
        pose:room.level===expected[0]&&selected===expected[1],exteriorOnly:button.hidden,
        safe:room.free(room.pose.x,room.pose.z),level:room.level,h:room.floor};
    },record.id);
    assertThat(result.display&&result.complete&&result.safe&&result.refs>0&&result.pose&&
      !result.exteriorOnly,'source notes and camera '+(i+1)+' '+record.en);
    notes.push(result);
    if(i===3)await shot(page,'humanities-seminar');
  }
  assert.equal(new Set(notes.map(r=>r.key)).size,35);
  if(folder)writeFileSync(join(folder,'notes.json'),JSON.stringify(notes,null,2));
  await api(()=>__atlas.indoor.enter('27341267'));
  await click('#roomInfo');await shot(page,'sources');
  await zoom(page,1.8);await click('#roomDismiss');
  await page.waitForFunction(()=>location.hash.includes('zoom=1.8'));
  assertThat(await api(()=>Math.abs(__atlas.indoor.room.camera.zoom-1.8)<.01),'camera lens responds to slider');
  await page.reload();await page.waitForFunction(()=>window.__atlas?.indoor.room&&__atlas.state.blender===953);
  assertThat(await api(()=>Math.abs(__atlas.indoor.room.lens.zoom-1.8)<.01),'view link restores indoor magnification');
  await page.keyboard.press('0');await frames(page);
  assertThat(await api(()=>__atlas.indoor.room.camera.zoom===1),'zero resets the lens');
  await page.mouse.move(683,423);await page.mouse.wheel(0,-391);
  await page.waitForFunction(()=>__atlas.indoor.room.camera.zoom>1.22);
  await click('#roomSection');
  assertThat(await api(()=>__atlas.indoor.room.camera.zoom===1&&__atlas.indoor.section),'section zoom remains independent');
  await click('#roomSection');await click('#zoomReset');
  const tiers=await api(()=>{
    const a=__atlas;
    return ['40718042','40719692','40718016','r34660','59268020','428100743'].map(id=>{
      a.indoor.enter(id);const r=a.indoor.room;
      let min=100,max=0,samples=0;
      for(let z=-r.info.d*.47;z<r.info.d*.47;z+=.21)if(r.teleport(0,z,0,0)){
        r.view(1.5);if(Math.abs(r.floor+1.61-r.camera.position.y)>.001)throw Error('eye height');
        min=Math.min(min,r.floor);max=Math.max(max,r.floor);samples++;
      }
      return {id,range:max-min,samples};
    });
  });
  assertThat(tiers.every(t=>t.samples>28&&t.range>.4),'eye height follows all six raked aisles');
  await api(()=>__atlas.indoor.enter('27341367'));
  await click('[data-stop="1"]');await shot(page,'prospect-mirror');
  const taps=await api(()=>{
    const room=__atlas.indoor.room;
    return room.root.children.filter(o=>o.name==='reflection'&&o.visible).length;
  });
  assertThat(taps===2,'both horizontal and vertical reflection passes visible on high quality');
  const gl=await api(()=>{const gl=__atlas.renderer.getContext();return !gl.isContextLost()&&gl.getError()===gl.NO_ERROR;});
  assertThat(gl,'no WebGL errors');
  await page.close();
  const phone=await init({viewport:{width:375,height:812},hasTouch:true,isMobile:true});
  await phone.locator('#roomBrowse').tap();
  await phone.locator('[data-basis="interior"]').tap();
  await phone.locator('#roomSearch').fill('Frick');
  await phone.locator('#roomList [data-room-id="59268697"]').tap();
  await phone.locator('#roomInfo').tap();await frames(phone);
  await shot(phone,'phone-study');
  const insideScreen=await phone.evaluate(()=>{
    const panel=document.querySelector('#roomNotes'),r=panel.getBoundingClientRect();
    return r.left>=0&&r.right<=innerWidth+.1&&r.bottom<=innerHeight+.1&&panel.scrollWidth<=panel.clientWidth+1;
  });
  assertThat(insideScreen,'phone photo sources fit');
  await phone.locator('#roomCompare').tap();await frames(phone);
  assertThat(await phone.evaluate(()=>__atlas.indoor.room.level===2&&document.querySelector('#roomNotes').hidden),'phone opens the correct reference gallery');
  await shot(phone,'phone-bridge');await phone.close();
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  console.log('PASS no unexpected requests or errors');
}finally{if(errors.length)console.error(errors.slice(0,3));await browser.close();}
