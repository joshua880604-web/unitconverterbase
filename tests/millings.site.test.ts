import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {millingsTool} from '../src/data/millings';
const base=process.env.TEST_BASE_URL ?? 'http://localhost:3000';
const route='/construction/asphalt-millings-calculator/';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',headless:true});
const context=await browser.newContext({permissions:['clipboard-read','clipboard-write']});
const page=await context.newPage();const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
const result=page.locator('[data-result]');const rows=page.locator('[data-sections] [data-section]');
const first=(selector:string)=>rows.first().locator(selector);
const task=page.locator('[data-task]');
try {
 await page.goto(base+route);await page.locator('[data-task]:enabled').waitFor();
 assert.equal(await result.innerText(),'—');assert.equal(await page.locator('[data-density]').inputValue(),'');assert.equal(await page.locator('[data-basis]').inputValue(),'');assert.equal(await page.locator('[data-copy]').isDisabled(),true);
 assert.equal(await page.locator('h1').innerText(),'Asphalt Millings Calculator');
 const schema=JSON.parse(await page.locator('script[type="application/ld+json"]').innerText());assert.deepEqual(schema.mainEntity.map((f:{name:string})=>f.name),millingsTool.faqs.map(f=>f.question));assert.deepEqual(await page.locator('#faq summary').allTextContents(),millingsTool.faqs.map(f=>f.question));
 assert.equal(await page.locator('#formula .formula').count(),4);assert.equal(await page.locator('#reference-table tbody tr').count(),5);
 assert.match((await page.locator('#examples .case-result').allTextContents())[1],/15.4 US short tons.*11 yd³.*\$385.00/);
 assert.match((await page.locator('#examples .case-result').allTextContents())[2],/540 ft² coverage.*7 US short tons.*5 yd³/);
 const requests:string[]=[];page.on('request',r=>requests.push(r.url()));
 await page.locator('[data-basis]').selectOption('loose');await page.locator('[data-density]').fill('1.4');assert.equal(await result.innerText(),'2.0741');assert.match(await page.locator('[data-secondary]').innerText(),/40 ft³/);
 await page.locator('[data-precision]').selectOption('6');
 await first('[data-method]').selectOption('area-depth');await first('[data-area]').fill('11.1483648');await first('[data-area-unit]').selectOption('m2');await first('[data-depth]').fill('101.6');await first('[data-depth-unit]').selectOption('mm');assert.equal(await result.innerText(),'2.074074');
 await first('[data-length]').evaluate(field=>{(field as HTMLInputElement).value='';});await first('[data-quantity]').fill('2');assert.equal(await result.innerText(),'4.148148');
 await page.locator('[data-add]').click();assert.equal(await rows.count(),2);assert.equal(await result.innerText(),'—');assert.equal(await page.locator('[data-copy]').isDisabled(),true);
 await rows.nth(1).locator('[data-remove]').click();assert.equal(await result.innerText(),'4.148148');
 await page.locator('[data-millings-example]').nth(1).click();assert.equal(await task.inputValue(),'quantity');assert.equal(await result.innerText(),'15.4');assert.match(await page.locator('[data-cost]').innerText(),/\$385.00.*including allowance/);
 await page.locator('[data-precision]').selectOption('0');assert.equal(await result.innerText(),'15');assert.match(await page.locator('[data-cost]').innerText(),/\$385.00/);
 for(const unit of ['kg-m3','lb-ft3','short-ton-yd3']){await page.locator('[data-density-unit]').selectOption(unit);assert.equal(await result.innerText(),'15');}
 assert.ok(Math.abs(Number(await page.locator('[data-density]').inputValue())-1.4)<1e-12);
 await page.locator('[data-price-basis]').selectOption('yd3');assert.match(await page.locator('[data-cost]').innerText(),/\$275.00.*USD\/yd³/);
 await page.locator('[data-price-basis]').selectOption('tonne');assert.match(await page.locator('[data-cost]').innerText(),/\$349.27.*metric tonne/);
 await page.locator('[data-price-basis]').selectOption('m3');assert.match(await page.locator('[data-cost]').innerText(),/\$210.25.*USD\/m³/);
 await page.locator('[data-price]').fill('0');assert.match(await page.locator('[data-cost]').innerText(),/\$0.00/);await page.locator('[data-price]').fill('');assert.match(await page.locator('[data-cost]').innerText(),/not quoted/);
 await page.locator('[data-allowance]').fill('0');await page.locator('[data-quantity-unit]').selectOption('short-ton');await page.locator('[data-quantity-value]').fill('7');await page.locator('[data-precision]').selectOption('6');assert.match(await page.locator('[data-secondary]').innerText(),/5 yd³/);
 await page.locator('[data-quantity-unit]').selectOption('kg');await page.locator('[data-quantity-value]').fill('6350.29318');assert.equal(await result.innerText(),'7');
 await page.locator('[data-millings-example]').nth(2).click();assert.equal(await task.inputValue(),'coverage');assert.equal(await result.innerText(),'540');assert.equal(await page.locator('[data-result-unit]').innerText(),'ft²');
 await page.locator('[data-allowance]').fill('10');assert.equal(await result.innerText(),'490.909091');assert.match(await page.locator('[data-secondary]').innerText(),/Available load: 7 US short tons/);assert.match(await page.locator('[data-breakdown]').innerText(),/Reserved \(10%\): 0.636364/);
 await page.locator('.millings-quote summary').click();await page.locator('[data-price]').fill('25');assert.match(await page.locator('[data-cost]').innerText(),/\$175.00.*entire available load/);
 await page.locator('[data-copy]').focus();await page.keyboard.press('Enter');let copied=await page.evaluate(()=>navigator.clipboard.readText());assert.match(copied,/Available load: 7 US short tons/);assert.match(copied,/layer thickness 3 in/);assert.match(copied,/loose basis/);assert.match(copied,/Coverage: 490.909091 ft²/);assert.match(copied,/175.00/);
 await page.locator('[data-basis]').selectOption('compacted');assert.equal(await page.locator('[data-density]').inputValue(),'');assert.equal(await result.innerText(),'—');assert.equal(await page.locator('[data-secondary]').innerText(),'');assert.equal(await page.locator('[data-copy]').isDisabled(),true);
 await page.locator('[data-density]').fill('1.4');assert.equal(await result.innerText(),'490.909091');assert.match(await page.locator('[data-breakdown]').innerText(),/compacted basis/);
 for(const [selector,value] of [['[data-density]','0'],['[data-allowance]','101'],['[data-price]','-1'],['[data-mass]','0'],['[data-coverage-depth]','0']] as const){
  const old=await page.locator(selector).inputValue();await page.locator(selector).fill(value);assert.equal(await result.innerText(),'—');assert.equal(await page.locator('[data-secondary]').innerText(),'');assert.equal(await page.locator('[data-cost]').innerText(),'');assert.equal(await page.locator('[data-copy]').isDisabled(),true);assert.equal(await page.locator(selector).getAttribute('aria-invalid'),'true');await page.locator(selector).fill(old);
 }
 await first('[data-area]').evaluate(field=>{(field as HTMLInputElement).value='';});assert.notEqual(await result.innerText(),'—','Inactive dimensions must not invalidate coverage');
 assert.deepEqual(requests,[],'Calculations stay local');
 await page.evaluate(String.raw`(() => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.reject(new Error('blocked')) } }); })()`);await page.locator('[data-copy]').click();assert.match(await page.locator('[data-status]').innerText(),/Copy unavailable/);
 await page.locator('[data-reset]').click();assert.equal(await task.inputValue(),'dimensions');assert.equal(await page.locator('[data-basis]').inputValue(),'');assert.equal(await page.locator('[data-density]').inputValue(),'');assert.equal(await rows.count(),1);assert.equal(await page.locator('[data-price]').inputValue(),'');assert.equal(await result.innerText(),'—');assert.equal(await page.locator('[data-precision]').inputValue(),'4');
 for(let i=1;i<20;i++)await page.locator('[data-add]').click();assert.equal(await rows.count(),20);assert.equal(await page.locator('[data-add]').isDisabled(),true);await page.locator('[data-reset]').click();
 for(const theme of ['Day','Night']){
  await page.getByRole('button',{name:theme,exact:true}).click();
  for(const mode of ['dimensions','quantity','coverage']){
   await task.selectOption(mode);
   if(mode==='dimensions'){await page.locator('[data-millings-example]').first().click();await page.locator('[data-add]').click();}
   if(mode==='quantity')await page.locator('[data-millings-example]').nth(1).click();
   if(mode==='coverage')await page.locator('[data-millings-example]').nth(2).click();
   for(const width of [320,360,375,390,430,768,1440]){
    await page.setViewportSize({width,height:900});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${theme} ${mode} overflow ${width}`);
    for(const control of await page.locator('[data-millings] input:visible,[data-millings] select:visible,[data-millings] button:visible').all()){
     const b=await control.boundingBox();assert.ok(b&&b.width>0&&b.x>=0&&b.x+b.width<=width+.5,`${theme} ${mode} clipped control ${width}`);
    }
    assert.ok((await page.locator('[data-copy]').boundingBox())!.height>=44);
    if(mode==='coverage'&&width===375)await page.screenshot({path:`/tmp/unitconverterbase-millings-${theme.toLowerCase()}.png`,fullPage:true});
   }
  }
 }
 const nojs=await browser.newContext({javaScriptEnabled:false});const staticPage=await nojs.newPage();await staticPage.goto(base+route);assert.equal(await staticPage.locator('#examples .case-study').count(),3);assert.equal(await staticPage.locator('#reference-table tbody tr').count(),5);assert.equal(await staticPage.locator('[data-task]').isDisabled(),true);assert.equal(await staticPage.locator('[data-copy]').isDisabled(),true);assert.equal(await staticPage.locator('[data-millings-example]:enabled').count(),0);assert.match(await staticPage.locator('noscript').innerText(),/Enable JavaScript/);await nojs.close();
 await page.goto(base+'/');await page.getByRole('searchbox').fill('crushed asphalt calculator');assert.equal(await page.locator('.search-results a').first().getAttribute('href'),route);await page.getByRole('searchbox').fill('recycled asphalt calculator');assert.equal(await page.locator('.search-results a').first().getAttribute('href'),route);
 assert.deepEqual(errors,[]);console.log('PASS: millings three modes, blank supplier density, state reset, density unit carry, US/metric quantities, inverse coverage reserve, full-value quotes, sections, active-field validation, copy/fallback, reset/limits, local calculation, SEO/FAQ/search, no-JS and Day/Night at seven widths.');
}finally{await browser.close();}
