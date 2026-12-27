// Rebuild the optional static previews from the live WebGL scenes, no external assets.
// node qa/render-previews.mjs [output-folder]  (default: build/previews)
import { chromium } from 'playwright';
import { mkdirSync,writeFileSync } from 'node:fs';
import { resolve,join } from 'node:path';
const out=resolve(process.argv[2]||'build/previews');
mkdirSync(out,{recursive:true});
const options=process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:(process.env.CHROMIUM_ARGS||'').split(' ').filter(Boolean)}:{};
const browser=await chromium.launch(options);
const wait=page=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))));
try{
  const page=await browser.newPage({viewport:{width:1576,height:956},reducedMotion:'reduce',deviceScaleFactor:1});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500));});
  await page.goto(new URL('../index.html',import.meta.url).href);
  await page.waitForFunction(()=>window.__atlas?.state.blender===953&&__atlas.traffic&&__atlas.people,null,{timeout:60000});
  await wait(page);
  await page.screenshot({path:join(out,'preview.png')});
  const save=async(name,mime='image/jpeg',q=.93)=>{
    await wait(page);
    const image=await page.evaluate(([mime,q])=>document.querySelector('#scene').toDataURL(mime,q).split(',')[1],[mime,q]);
    writeFileSync(join(out,name),Buffer.from(image,'base64'));
  };
  await page.setViewportSize({width:1440,height:850});
  await page.evaluate(()=>{const a=__atlas;a.setPhoto(true);a.setSeason('autumn');a.startAtDoor('27341267');a.setLight(17.5);});
  await save('v2-nassau.jpg');
  await page.evaluate(()=>{const a=__atlas;a.setSeason('summer');a.crossArcade('40719672');a.setLight(14.5);});
  await save('v2-arcade.jpg');
  await page.evaluate(()=>__atlas.setPhoto(false));
  const visit=async(id,level=0,stop=0,time=14)=>{
    await page.evaluate(([id,level,stop,time])=>{const a=__atlas;a.indoor.enter(id);a.indoor.goLevel(level);a.indoor.visit(stop);a.setLight(time);},[id,level,stop,time]);
    await wait(page);
  };
  await visit('27341319');
  await page.screenshot({path:join(out,'v2-chapel.jpg'),quality:92});
  await visit('27341305',1);
  await save('v2-firestone.jpg');
  await visit('59268697',1);
  await save('v2-frick.jpg');
  await visit('141230075',0,1);
  await save('v2-rotunda.jpg');
  await visit('27341267',0,0,18.5);
  await save('v2-faculty.jpg');
  await visit('27341305',0,0,20);
  await page.locator('#roomSection').click();await wait(page);
  await page.screenshot({path:join(out,'v2-section.jpg'),quality:92});
  await page.setViewportSize({width:1200,height:630});
  await visit('27341319');
  await save('social.jpg');
  await page.setViewportSize({width:520,height:312});
  for(const id of ['27341267','141230075','27341319','27341305','r19423335','59268697']){
    await visit(id);await save(id+'.webp','image/webp',.852);
  }
  if(errors.length)throw new Error(errors.join('\n'));
  console.log('Rendered',out);
}finally{await browser.close();}
