import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {asphaltTool} from '../src/data/asphalt';
const base=process.env.TEST_BASE_URL ?? 'http://localhost:3000';
const route='/construction/asphalt-calculator/';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',headless:true});
const context=await browser.newContext({permissions:['clipboard-read','clipboard-write']});
const page=await context.newPage();
const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
const requests:string[]=[];
const result=page.locator('[data-result]');const rows=page.locator('[data-sections] [data-section]');
const first=(selector:string)=>rows.first().locator(selector);
try {
  await page.goto(base+route);await page.waitForFunction(()=>document.querySelector('[data-result]')?.textContent==='8.7');
  assert.equal(await page.locator('h1').innerText(),'Asphalt Calculator');
  assert.match(await page.locator('[data-secondary]').innerText(),/7.8925 metric tonnes.*17,400 lb.*120 ft³/);
  assert.match(await page.locator('[data-cost]').innerText(),/not quoted/);
  const schema=JSON.parse(await page.locator('script[type="application/ld+json"]').innerText());
  assert.deepEqual(schema.mainEntity.map((q:{name:string})=>q.name),await page.locator('#faq summary').allTextContents());
  assert.deepEqual(schema.mainEntity.map((q:{name:string})=>q.name),asphaltTool.faqs.map(f=>f.question));
  assert.equal(await page.locator('#reference-table tbody tr').count(),5);
  assert.equal(await page.locator('#formula .formula').count(),4);
  assert.match((await page.locator('#examples .case-result').allTextContents())[1],/20.16 metric tonnes.*\$1,814.40/);
  page.on('request',r=>requests.push(r.url()));
  await page.locator('.asphalt-quote summary').click();
  await page.locator('[data-price]').fill('100');
  assert.match(await page.locator('[data-cost]').innerText(),/\$870.00.*US short ton/);
  await page.locator('[data-precision]').selectOption('0');assert.equal(await result.innerText(),'9');
  assert.match(await page.locator('[data-cost]').innerText(),/\$870.00/);
  await page.locator('[data-price-basis]').selectOption('tonne');assert.match(await page.locator('[data-cost]').innerText(),/\$789.25.*metric tonne/);
  await page.locator('[data-allowance]').fill('5');assert.match(await page.locator('[data-cost]').innerText(),/\$828.71/);
  await page.locator('[data-precision]').selectOption('6');assert.equal(await result.innerText(),'9.135');
  assert.match(await page.locator('[data-breakdown]').innerText(),/Measured: 8.7 US short tons.*Extra \(5%\): 0.435/);
  await page.locator('[data-density-unit]').selectOption('kg-m3');assert.equal(await result.innerText(),'9.135');
  const density=Number(await page.locator('[data-density]').inputValue());assert.ok(Math.abs(density-2322.6771892242205)<.00001);
  await page.locator('[data-density-unit]').selectOption('short-ton-yd3');assert.equal(await result.innerText(),'9.135');
  await page.locator('[data-density-unit]').selectOption('lb-ft3');assert.ok(Math.abs(Number(await page.locator('[data-density]').inputValue())-145)<1e-10);
  await page.locator('[data-copy]').click();let copied=await page.evaluate(()=>navigator.clipboard.readText());
  assert.match(copied,/compacted thickness 3 inch; quantity 1/);assert.match(copied,/Total including allowance: 9.135 US short tons/);assert.match(copied,/145.*lb\/ft³/);assert.match(copied,/828.71/);
  await first('[data-method]').selectOption('area-depth');assert.equal(await result.innerText(),'9.135');
  await first('[data-length]').evaluate((field)=>{(field as HTMLInputElement).value='';});
  await first('[data-area]').fill('44.5934592');await first('[data-area-unit]').selectOption('m2');
  await first('[data-depth]').fill('76.2');await first('[data-depth-unit]').selectOption('mm');assert.equal(await result.innerText(),'9.135');
  await first('[data-quantity]').fill('2');assert.equal(await result.innerText(),'18.27');
  await page.locator('[data-add]').click();assert.equal(await rows.count(),2);assert.equal(await result.innerText(),'—');assert.equal(await page.locator('[data-copy]').isDisabled(),true);
  await rows.nth(1).locator('[data-remove]').click();assert.equal(await result.innerText(),'18.27');
  await page.locator('[data-asphalt-example]').nth(1).click();assert.equal(await rows.count(),2);assert.equal(await result.innerText(),'22.222596');
  assert.match(await page.locator('[data-cost]').innerText(),/\$1,814.40/);assert.match(await page.locator('[data-secondary]').innerText(),/20.16 metric tonnes/);
  await page.locator('[data-copy]').focus();await page.keyboard.press('Enter');copied=await page.evaluate(()=>navigator.clipboard.readText());
  assert.match(copied,/100 m2; compacted thickness 50 mm/);assert.match(copied,/40 m2; compacted thickness 75 mm/);
  for(const [selector,value] of [['[data-density]','0'],['[data-allowance]','101'],['[data-price]','-1']] as const){
    const original=await page.locator(selector).inputValue();await page.locator(selector).fill(value);assert.equal(await result.innerText(),'—');assert.equal(await page.locator('[data-secondary]').innerText(),'');assert.equal(await page.locator('[data-cost]').innerText(),'');assert.equal(await page.locator('[data-copy]').isDisabled(),true);assert.equal(await page.locator(selector).getAttribute('aria-invalid'),'true');await page.locator(selector).fill(original);
  }
  await first('[data-depth]').fill('0');assert.equal(await result.innerText(),'—');assert.deepEqual(await rows.locator('[data-subtotal]').allTextContents(),['','']);await first('[data-depth]').fill('50');
  await page.locator('[data-density]').fill('');await page.locator('[data-density-unit]').selectOption('lb-ft3');assert.equal(await page.locator('[data-density]').inputValue(),'');assert.equal(await result.innerText(),'—');await page.locator('[data-density]').fill('145');assert.notEqual(await result.innerText(),'—');
  assert.deepEqual(requests,[],'All calculations must stay local');
  await page.locator('[data-reset]').click();assert.equal(await result.innerText(),'8.7');assert.equal(await rows.count(),1);assert.equal(await page.locator('[data-price]').inputValue(),'');assert.equal(await first('[data-depth]').inputValue(),'3');assert.equal(await page.locator('[data-density-unit]').inputValue(),'lb-ft3');
  for(let i=1;i<20;i++)await page.locator('[data-add]').click();assert.equal(await rows.count(),20);assert.equal(await page.locator('[data-add]').isDisabled(),true);
  await page.locator('[data-reset]').click();await page.locator('[data-asphalt-example]').nth(1).click();
  for(const theme of ['Day','Night']){
    await page.getByRole('button',{name:theme,exact:true}).click();
    for(const width of [320,360,375,390,430,768,1440]){
      await page.setViewportSize({width,height:900});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${theme} overflow ${width}`);
      for(const field of await page.locator('[data-asphalt] input:visible,[data-asphalt] select:visible,[data-asphalt] button:visible').all()){
        const box=await field.boundingBox();assert.ok(box&&box.width>0&&box.x>=0&&box.x+box.width<=width+.5,`${theme} field overflow ${width}`);
      }
      assert.ok((await page.locator('[data-copy]').boundingBox())!.height>=44);
      if(width===375)await page.screenshot({path:`/tmp/unitconverterbase-asphalt-${theme.toLowerCase()}.png`,fullPage:true});
    }
  }
  const nojs=await browser.newContext({javaScriptEnabled:false});const staticPage=await nojs.newPage();await staticPage.goto(base+route);
  assert.equal(await staticPage.locator('#examples .case-study').count(),2);assert.equal(await staticPage.locator('#reference-table tbody tr').count(),5);assert.equal(await staticPage.locator('[data-copy]').isDisabled(),true);assert.equal(await staticPage.locator('[data-add]').isDisabled(),true);assert.equal(await staticPage.locator('[data-asphalt-example]:enabled').count(),0);assert.match(await staticPage.locator('noscript').innerText(),/Enable JavaScript/);await nojs.close();
  await page.goto(base+'/');await page.getByRole('searchbox').fill('asphalt tonnage');assert.equal(await page.locator('.search-results a').first().getAttribute('href'),route);
  assert.deepEqual(errors,[]);
  console.log('PASS: asphalt dimensions/known area, mixed units, density unit carry, multi-sections, distinct ton units, full-value quote/allowance, copy, validation, reset/limits, local calculation, static SEO/FAQ, search and Day/Night at seven widths.');
} finally {await browser.close();}
