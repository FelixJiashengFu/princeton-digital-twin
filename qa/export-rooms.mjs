// Optional: export featured scenes through the same user-facing button and
// validate GLB framing, index ranges, coordinates, textures and attribution.
// Run with node qa/export-rooms.mjs build/rooms [1 18 21 30 ...]
import {chromium} from 'playwright';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import assert from 'node:assert/strict';

const folder=resolve(process.argv[2]||'build/rooms');mkdirSync(folder,{recursive:true});
const launch=process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:(process.env.CHROMIUM_ARGS||'').split(' ').filter(Boolean)}:{};
const browser=await chromium.launch(launch);
const chosen=process.argv.slice(3).map(Number),results=[];
function validate(file,id){
  const b=readFileSync(file),len=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+len).toString('utf8'));
  assert.equal(b.subarray(0,4).toString(),'glTF');assert.equal(b.readUInt32LE(4),2);
  assert.equal(b.readUInt32LE(8),b.length);assert.equal(b.readUInt32LE(16),0x4e4f534a);
  assert.equal(b.readUInt32LE(20+len),j.buffers[0].byteLength);assert.equal(b.readUInt32LE(24+len),0x004e4942);
  const start=28+len;
  assert.equal(start+j.buffers[0].byteLength,b.length);
  assert.equal(j.extras.building,id);assert(j.extras.illustrative);
  assert(j.asset.copyright.includes('OpenStreetMap'));
  for(const v of j.bufferViews)assert(v.byteOffset%4===0&&start+v.byteOffset+v.byteLength<=b.length);
  for(const img of j.images){
    const v=j.bufferViews[img.bufferView];assert.equal(b[start+v.byteOffset],255);assert.equal(b[start+v.byteOffset+1],216);
  }
  let triangles=0,vertices=0;
  for(const m of j.meshes)for(const p of m.primitives){
    const pos=j.accessors[p.attributes.POSITION],nv=pos.count,ix=j.accessors[p.indices];
    const pv=j.bufferViews[pos.bufferView],vi=j.bufferViews[ix.bufferView];
    assert(nv>0&&ix.count>0&&ix.count%3===0);
    assert.equal(pv.byteLength,nv*12);
    for(let i=0;i<nv*3;i++)assert(Number.isFinite(b.readFloatLE(start+pv.byteOffset+4*i)));
    const bytes=ix.componentType===5123?2:4;
    for(let i=0;i<ix.count;i++)assert(b.readUIntLE(start+vi.byteOffset+i*bytes,bytes)<nv);
    assert(j.materials[p.material]);vertices+=nv;triangles+=ix.count/3;
  }
  return {bytes:b.length,meshes:j.meshes.length,textures:j.images.length,triangles,vertices};
}
try{
  const page=await browser.newPage({viewport:{width:864,height:540},acceptDownloads:true,reducedMotion:'reduce'});
  const errors=[];
  page.setDefaultTimeout(90000);
  page.on('pageerror',e=>{errors.push(e.message);console.error('Page error',e.message);});
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto(new URL('../index.html#i=27341267',import.meta.url).href);
  await page.waitForFunction(()=>window.__atlas?.indoor.room&&window.__atlas.state.blender===953);
  const list=await page.evaluate(()=>__atlas.landmarks);
  for(const [n,l]of list.entries()){
    if(chosen.length&&!chosen.includes(n+1))continue;
    assert(await page.evaluate(id=>__atlas.indoor.enter(id),l.id),'failed to enter '+l.en);
    await page.locator('#roomInfo').click();
    const download=page.waitForEvent('download',{timeout:60000});
    await page.locator('#roomExport').click();
    const asset=await download;
    assert(asset.suggestedFilename().includes(l.id));
    const filename=String(n+1).padStart(2,'0')+'-'+l.en.replace(/[^A-Za-z0-9]+/g,'-').replace(/-$/,'')+'.glb';
    await asset.saveAs(join(folder,filename));await asset.delete();
    const data=validate(join(folder,filename),l.id);
    results.push({id:l.id,name:l.zh,en:l.en,file:filename,...data});
    console.log(n+1,l.en,data.meshes,data.triangles,data.bytes);
  }
  assert.deepEqual(errors,[]);
  writeFileSync(join(folder,'catalog.json'),JSON.stringify(results,null,2)+'\n');
}finally{await browser.close();}
