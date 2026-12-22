// Optional smoke test. Run with Node, Playwright and Chrome installed.
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const {chromium} = require('playwright');
const base = process.argv[2] || pathToFileURL(path.resolve(__dirname, '../docs/index.html')).href;
const url = file => new URL(file, base).href;
const cases = ['showcase','signal','side-b','moon'];
const errors = [];
const targets = require('../tools/targets.json');
async function checkInstaller(p,lang) {
  await p.click('#install');
  assert.equal(await p.locator('#agent option').count(),Object.keys(targets).length+2);
  for(const [id,[label,folder]] of Object.entries(targets)){
    await p.selectOption('#agent',id);
    assert.equal(await p.textContent('#agent option:checked'),label);
    assert.equal(await p.textContent('#folder'),folder+'/html-showcase/');
    assert(await p.isVisible('#place'));
  }
  await p.selectOption('#agent','manual');
  assert(!(await p.isVisible('#place')));
  assert.match(await p.textContent('#prompt'),/deck\.json/);
  await p.selectOption('#agent','shared');
  assert.equal(await p.textContent('#folder'),'.agents/skills/html-showcase/');
  assert.match(await p.textContent('#prompt'),lang==='en'?/Moon phases/:/月相/);
  assert(await p.locator('#get').evaluate(el=>el.scrollWidth<=el.clientWidth));
  await p.keyboard.press('Escape');
}

async function pageFor(browser,width,height) {
  const touch = width<500;
  const page = await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,
    offline:base.startsWith('file:'),reducedMotion:'reduce',acceptDownloads:true});
  page.setDefaultTimeout(4500);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error') errors.push(m.text().slice(0,130));});
  page.on('request',r=>{
    if(/^https?:/.test(r.url()) && new URL(r.url()).origin!==new URL(base).origin) errors.push(r.url());
  });
  return page;
}
async function download(p, selector, name) {
  const [file] = await Promise.all([p.waitForEvent('download'),p.click(selector)]);
  assert.equal(file.suggestedFilename(), name);
  assert.equal(await file.failure(),null);
  await file.delete();
}
async function gallery(browser) {
  const p = await pageFor(browser,1366,768);
  await p.goto(base);
  for (const lang of ['zh','en']){
    if(lang==='en')await p.click('#language');
    await checkInstaller(p,lang);
    for(const [i,id] of cases.entries()){
      await p.locator('.choice').nth(i).click();
      assert((await p.locator('#save').getAttribute('href')).endsWith(id+'-'+lang+'.html'));
      await p.click('#try');
      const f = p.frameLocator('iframe');
      await f.locator('h1').waitFor();
      await f.locator('.btn.primary').click();
      assert.equal(await f.locator('#now').textContent(),'02');
      await p.click('#viewer [data-close]');
    }
  }
  await p.keyboard.press('ArrowRight');
  if(base.startsWith('file:')){
    const [popup] = await Promise.all([p.waitForEvent('popup'),p.click('#save')]);
    await popup.locator('h1').waitFor();
    assert(popup.url().endsWith('showcase-en.html'));
    await popup.close();
  } else await download(p,'#save','showcase-en.html');
  await p.click('#install');
  await download(p,'#get a','html-showcase.zip');
  await p.keyboard.press('Escape');
  await p.click('#watch');
  await p.waitForFunction(()=>document.querySelector('video').currentTime>0.2);
  const meta=await p.evaluate(()=>{let v=document.querySelector('video');return [v.videoWidth,v.videoHeight,Math.round(v.duration)]});
  assert.deepEqual(meta,[1920,1080,45]);
  if(!base.startsWith('file:'))await download(p,'#trailer a','showcase.mp4');
  await p.click('#trailer [data-close]');
  await p.waitForFunction(()=>document.querySelector('video').paused);
  await p.close();
  const phone = await pageFor(browser,390,844);
  await phone.goto(base+'?lang=zh');
  await checkInstaller(phone,'zh');
  await phone.close();
}
async function interactions(browser){
  const p=await pageFor(browser,1280,720);
  await p.goto(url('decks/showcase-en.html'));
  await p.keyboard.press('ArrowRight');
  await p.click('.route [data-pick="2"]');
  await p.click('.compact');
  assert.equal(await p.getAttribute('.route [data-pick="3"]','aria-pressed'),'true');
  await p.keyboard.press('End');
  assert.equal(await p.textContent('#now'),'05');
  await p.click('#next');
  assert.equal(await p.textContent('#now'),'01');
  await p.keyboard.press('n');
  await p.click('#noteItems [data-go="2"]');
  await p.click('.refNav [data-pick="2"]');
  await p.click('[data-zoom]');
  await p.waitForSelector('#panel[open]');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#panel[open]',{state:'hidden'});
  await p.keyboard.press('f');
  await p.waitForFunction(()=>!!document.fullscreenElement || document.body.classList.contains('focusMode'));
  console.log(await p.evaluate(()=>document.fullscreenElement?'Fullscreen':'Focus fallback'));
  await p.click('#full');
  await p.waitForFunction(()=>!document.fullscreenElement && !document.body.classList.contains('focusMode'));
  await p.keyboard.press('Home');
  await p.click('.btn.ghost');
  await p.click('.switch [data-pick="1"]');
  await p.click('[data-play]');
  await p.waitForSelector('#verdict.pending');
  await p.waitForSelector('#verdict.active');
  await p.close();
  const m=await pageFor(browser,390,844);
  await m.goto(url('decks/moon-zh.html'));
  await m.tap('#hamb');
  await m.tap('#toc [data-go="1"]');
  await m.tap('.refNav [data-pick="2"]');
  await m.tap('[data-zoom]');
  await m.tap('[data-close]');
  const client=await m.context().newCDPSession(m);
  for(const [type,x] of [['touchStart',307],['touchMove',209],['touchMove',72],['touchEnd',0]]){
    await client.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:119}]:[]});
  }
  await m.waitForFunction(()=>document.querySelector('#now').textContent==='03');
  await m.close();
}
async function layout(browser){
  let checks=0;
  for(const [w,h] of [[1280,720],[1440,900],[390,844],[320,640]]){
    const p=await pageFor(browser,w,h);
    await p.goto(base);
    for (const lang of ['zh','en']){
      if(lang==='en')await p.click('#language');
      await checkInstaller(p,lang);
    for(const [i,id] of cases.entries()){
        await p.locator('.choice').nth(i).click();
        const ok=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
          [...document.querySelectorAll('.choice')].every(el=>el.scrollWidth<=el.clientWidth+1));
        assert(ok,'Gallery overflow '+[w,lang,id]);
      }
    }
    for(const id of cases)for(const lang of ['en','zh']){
      await p.goto(url('decks/'+id+'-'+lang+'.html'));
      const n=await p.locator('#toc button').count();
      assert(n>=4);
      for(let i=0;i<n;i++){
        if(i)await p.keyboard.press('ArrowRight');
        assert.equal(Number(await p.innerText('#now')),i+1);
        let options=await p.locator('main [aria-pressed]').count();
        for(let v=0;v<Math.max(options,1);v++){
          if(v)await p.click('[aria-pressed][data-pick="'+v+'"]');
          const ok=await p.evaluate(async()=>{
            await Promise.all(Array.from(document.images).map(el=>el.decode()));
            const d=document.documentElement;
            const items=[...document.querySelectorAll('main :is(button,p,b,span,h1,h2,h3),footer,header,.diagram')];
            return d.scrollWidth<=innerWidth+1 && (innerWidth<=900||d.scrollHeight<=innerHeight+2) &&
              !items.some(el=>el.clientWidth>1&&el.scrollWidth>el.clientWidth+5&&!el.closest('.sheet'));
          });
          assert(ok,'Overflow '+[id,lang,w,i,v]);
          checks++;
        }
      }
    }
    await p.close();
  }
  console.log('Deck states checked',checks);
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--disable-background-networking']});
  try {
    await gallery(browser);
    await interactions(browser);
    await layout(browser);
    assert.deepEqual(errors,[]);
    console.log('Browser checks passed');
  } finally {await browser.close()}
})().catch(e=>{console.error(e,errors.slice(0,5));process.exitCode=1;});
