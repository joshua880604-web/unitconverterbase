import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
const base=process.env.TEST_BASE_URL ?? 'http://localhost:3000';
const route='/construction/asphalt-millings-calculator/';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',headless:true});
const context=await browser.newContext({permissions:['clipboard-read','clipboard-write'],viewport:{width:375,height:812}});
const page=await context.newPage();const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
const demo=page.locator('[data-millings-demo]');const task=page.locator('[data-task]');const result=page.locator('[data-result]');
const source=page.locator('[data-density-source]');const feedback=page.locator('[data-density-feedback]');
const copy=page.locator('[data-copy]');
const focused=(selector:string)=>page.locator(selector).evaluate(e=>document.activeElement===e);
try {
 await page.goto(base+route);await page.locator('[data-millings-demo]:enabled').waitFor();const initialUrl=page.url();
 assert.equal(await page.locator('[data-density]').inputValue(),'');assert.equal(await feedback.isHidden(),true);assert.equal(await source.innerText(),'');
 await page.locator('.density-help summary').click();assert.match(await page.locator('.density-help').innerText(),/moisture/);assert.equal(await page.locator('.density-help a').getAttribute('href'),'#density-guide');
 const requests:string[]=[];page.on('request',r=>requests.push(r.url()));
 for(const [mode,expected] of [['dimensions','2.0741'],['quantity','15.4'],['coverage','540']] as const){
  await task.selectOption(mode);await demo.focus();await page.keyboard.press('Enter');
  assert.equal(await task.inputValue(),mode);assert.equal(await result.innerText(),expected);
  assert.equal(await focused('[data-result-panel]'),true);assert.equal(await feedback.getAttribute('data-kind'),'example');assert.match(await source.innerText(),/illustrative example/);
  const b=await result.boundingBox();assert.ok(b&&b.y>=0&&b.y+b.height<812,'Quick example reveals result in the viewport');
  assert.equal(page.url(),initialUrl);
  await copy.click();assert.match(await page.evaluate(()=>navigator.clipboard.readText()),/Density source: illustrative example, not a supplier specification/);
  await page.locator('[data-back-inputs]').focus();await page.keyboard.press('Enter');assert.equal(await focused('[data-task]'),true);assert.equal(page.url(),initialUrl);
 }
 await page.locator('[data-mass]').fill('10');assert.equal(await feedback.getAttribute('data-kind'),'example');
 const oldResult=await result.innerText();await page.locator('[data-density-unit]').selectOption('kg-m3');assert.equal(await result.innerText(),oldResult);assert.equal(await feedback.getAttribute('data-kind'),'example');assert.match(await source.innerText(),/illustrative example/);
 await page.locator('[data-precision]').selectOption('0');assert.equal(await feedback.getAttribute('data-kind'),'example');
 await page.locator('[data-density]').fill('1800');assert.equal(await feedback.getAttribute('data-kind'),'entered');assert.equal(await source.innerText(),'Density source: entered by you.');await copy.click();assert.match(await page.evaluate(()=>navigator.clipboard.readText()),/Density source: entered by you/);
 await page.locator('[data-basis]').selectOption('compacted');assert.equal(await page.locator('[data-density]').inputValue(),'');assert.match(await feedback.innerText(),/Basis changed.*compacted/);assert.equal(await result.innerText(),'—');assert.equal(await source.innerText(),'');assert.equal(await copy.isDisabled(),true);
 await page.locator('[data-jump-result]').focus();await page.keyboard.press('Enter');assert.equal(await focused('[data-result-panel]'),true);assert.equal(page.url(),initialUrl);
 await page.locator('[data-density]').fill('1800');assert.equal(await feedback.getAttribute('data-kind'),'entered');assert.doesNotMatch(await feedback.innerText(),/Basis changed/);
 await page.locator('[data-reset]').click();assert.equal(await feedback.isHidden(),true);assert.equal(await source.innerText(),'');assert.equal(await page.locator('[data-density]').inputValue(),'');assert.equal(await page.locator('[data-basis]').inputValue(),'');assert.equal(await focused('[data-basis]'),true);
 const examples=await demo.getAttribute('data-examples');await demo.evaluate(e=>e.setAttribute('data-examples','invalid-json'));await demo.click();assert.match(await page.locator('[data-status]').innerText(),/could not be loaded/);assert.equal(await page.locator('[data-density]').inputValue(),'');assert.equal(await result.innerText(),'—');await demo.evaluate((e,value)=>e.setAttribute('data-examples',value!),examples);
 await demo.click();await page.evaluate(String.raw`(() => { Object.defineProperty(navigator, 'clipboard', {configurable:true,value:{writeText:(text)=>new Promise(resolve=>{window.__flowResolve=resolve;window.__flowText=text;})}}); })()`);await copy.click();
 await page.locator('[data-density]').fill('1.5');await page.evaluate(String.raw`window.__flowResolve()`);assert.doesNotMatch(await page.locator('[data-status]').innerText(),/estimate copied/i);assert.equal(await source.innerText(),'Density source: entered by you.');
 assert.deepEqual(requests,[],'Examples and provenance stay local');
 for(const theme of ['Day','Night']){
  await page.getByRole('button',{name:theme,exact:true}).click();
  for(const mode of ['dimensions','quantity','coverage']){
   await task.selectOption(mode);
   for(const width of [320,360,375,390,430,768,1440]){
    await page.setViewportSize({width,height:812});await demo.click();
    assert.equal(await focused('[data-result-panel]'),true);const answer=await result.boundingBox();assert.ok(answer&&answer.y>=0&&answer.y+answer.height<812);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${theme} ${mode} overflow ${width}`);
    for(const selector of ['[data-millings-demo]','[data-jump-result]','[data-back-inputs]']){
     const box=await page.locator(selector).boundingBox();assert.ok(box&&box.height>=44&&box.x>=0&&box.x+box.width<=width+.5,`${selector} target/clipping ${width}`);
    }
    await page.locator('[data-back-inputs]').click();assert.equal(await focused('[data-task]'),true);
    if(mode==='coverage'&&width===375){await page.locator('[data-jump-result]').click();await page.screenshot({path:`/tmp/unitconverterbase-millings-flow-${theme.toLowerCase()}.png`});}
   }
  }
 }
 const nojs=await browser.newContext({javaScriptEnabled:false});const staticPage=await nojs.newPage();await staticPage.goto(base+route);assert.equal(await staticPage.locator('[data-millings-demo]').isDisabled(),true);await staticPage.locator('.density-help summary').click();assert.match(await staticPage.locator('.density-help').innerText(),/moisture/);assert.equal(await staticPage.locator('#millings-result').count(),1);assert.equal(await staticPage.locator('#millings-task').count(),1);await nojs.close();
 assert.deepEqual(errors,[]);console.log('PASS: task-specific quick examples, explicit replacement hints, example/entered density provenance and clipboard, unit carry, state clearing, reset and malformed data, stale copy, keyboard result/input navigation, stable URL, no-JS help and Day/Night at seven widths.');
} finally {await browser.close();}
