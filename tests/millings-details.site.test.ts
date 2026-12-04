import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
const base=process.env.TEST_BASE_URL ?? 'http://localhost:3000';
const route='/construction/asphalt-millings-calculator/';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',headless:true});
const context=await browser.newContext({permissions:['clipboard-read','clipboard-write']});const page=await context.newPage();
const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
const details=page.locator('[data-millings-details]');const result=page.locator('[data-result]');
const step=(id:string)=>page.locator(`[data-millings-step="${id}"]`);
async function expand(){if(!await details.evaluate(e=>(e as HTMLDetailsElement).open))await details.locator('summary').click();}
try {
 await page.goto(base+route);await page.locator('[data-millings-demo]:enabled').waitFor();assert.equal(await details.isHidden(),true);assert.equal(await page.locator('[data-millings-steps] dd').count(),0);
 const requests:string[]=[];page.on('request',r=>requests.push(r.url()));
 await page.locator('[data-millings-demo]').click();assert.equal(await details.isVisible(),true);await expand();
 assert.match(await step('section-1').innerText(),/12 ft × 10 ft × 0.333333 ft × quantity 1 ≈ 40 ft³/);
 await page.locator('[data-precision]').selectOption('0');assert.equal(await result.innerText(),'2');assert.match(await step('section-1').innerText(),/0.333333 ft/);
 await page.locator('[data-copy]').click();let copied=await page.evaluate(()=>navigator.clipboard.readText());assert.match(copied,/Calculation details:/);assert.match(copied,/Section 1 volume:.*40 ft³/);assert.match(copied,/equations are approximate/);
 await page.locator('[data-add]').click();assert.equal(await details.isHidden(),true);assert.equal(await page.locator('[data-millings-steps] dd').count(),0);assert.equal(await page.locator('[data-copy]').isDisabled(),true);
 const second=page.locator('[data-sections] [data-section]').nth(1);await second.locator('[data-length]').fill('6');await second.locator('[data-width]').fill('10');await second.locator('[data-depth]').fill('2');await expand();assert.match(await step('section-2').innerText(),/6 ft × 10 ft × 0.166667 ft.*10 ft³/);assert.match(await step('net-volume').innerText(),/50 ft³/);
 await page.locator('[data-task]').selectOption('quantity');await page.locator('[data-millings-demo]').click();await expand();assert.equal(await step('section-1').count(),0);assert.match(await step('net-volume').innerText(),/10 yd³/);assert.match(await step('allowance').innerText(),/× \(1 \+ 10\/100\)/);assert.match(await step('quote').innerText(),/15.4 US short tons.*\$385.00/);
 await page.locator('[data-price-basis]').selectOption('yd3');assert.match(await step('quote').innerText(),/11 yd³.*\$275.00.*loose state/);
 await page.locator('[data-price]').fill('0');assert.match(await step('quote').innerText(),/\$0.00/);await page.locator('[data-price]').fill('');assert.match(await step('quote').innerText(),/Not quoted/);
 await page.locator('[data-allowance]').fill('0');await page.locator('[data-quantity-unit]').selectOption('short-ton');await page.locator('[data-quantity-value]').fill('1');assert.match(await step('net-volume').innerText(),/907.18474 kg ÷/);
 await page.locator('[data-task]').selectOption('coverage');await page.locator('[data-millings-demo]').click();await page.locator('[data-precision]').selectOption('8');await page.locator('[data-allowance]').fill('10');await expand();assert.equal(await result.innerText(),'490.90909091');assert.match(await step('usable-mass').innerText(),/÷ \(1 \+ 10\/100\)/);assert.match(await step('coverage').innerText(),/÷ 0.0762 m.*490.909091 ft²/);assert.equal(await step('net-mass').count(),0);
 await page.locator('.millings-quote summary').click();await page.locator('[data-price]').fill('25');assert.match(await step('quote').innerText(),/7 US short tons.*\$175.00/);assert.match(await page.locator('[data-millings-steps]').innerText(),/Quote for entire available load/);
 // Copy also includes the computation when details are collapsed.
 await details.locator('summary').click();await page.locator('[data-copy]').click();copied=await page.evaluate(()=>navigator.clipboard.readText());assert.match(copied,/Usable load after reserve:.*÷ \(1 \+ 10\/100\)/);assert.match(copied,/Quote for entire available load:.*\$175.00/);assert.match(copied,/Density source: illustrative example/);
 await page.locator('[data-basis]').selectOption('compacted');assert.equal(await details.isHidden(),true);assert.equal(await page.locator('[data-millings-steps] dd').count(),0);await page.locator('[data-density]').fill('1.4');await expand();assert.match(await page.locator('[data-millings-steps] dt').first().innerText(),/compacted basis/);
 for(const [selector,value] of [['[data-density]','0'],['[data-mass]','0'],['[data-coverage-depth]','0'],['[data-price]','-1'],['[data-allowance]','101']] as const){const old=await page.locator(selector).inputValue();await page.locator(selector).fill(value);assert.equal(await details.isHidden(),true);assert.equal(await page.locator('[data-millings-steps] dd').count(),0);assert.equal(await page.locator('[data-copy]').isDisabled(),true);await page.locator(selector).fill(old);}
 await page.locator('[data-reset]').click();assert.equal(await details.isHidden(),true);assert.equal(await page.locator('[data-millings-steps] dd').count(),0);
 assert.deepEqual(requests,[],'Calculation explanations remain on-device');
 for(const theme of ['Day','Night']){
  await page.getByRole('button',{name:theme,exact:true}).click();
  for(const mode of ['dimensions','quantity','coverage']){
   await page.locator('[data-task]').selectOption(mode);await page.locator('[data-millings-demo]').click();await expand();
   for(const width of [320,360,375,390,430,768,1440]){
    await page.setViewportSize({width,height:900});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${theme} ${mode} overflow ${width}`);
    for(const cell of await page.locator('[data-millings-steps] dt,[data-millings-steps] dd').all()){const b=await cell.boundingBox();assert.ok(b&&b.x>=0&&b.x+b.width<=width+.5,`${theme} clipped equation at ${width}`);}
    assert.ok((await details.locator('summary').boundingBox())!.height>=44);
    if(mode==='coverage'&&width===375)await details.screenshot({path:`/tmp/unitconverterbase-millings-details-${theme.toLowerCase()}.png`});
   }
  }
 }
 const nojs=await browser.newContext({javaScriptEnabled:false});const staticPage=await nojs.newPage();await staticPage.goto(base+route);assert.equal(await staticPage.locator('[data-millings-details]').isHidden(),true);assert.equal(await staticPage.locator('#formula .formula').count(),4);assert.equal(await staticPage.locator('#reference-table tbody tr').count(),5);await nojs.close();
 assert.deepEqual(errors,[]);console.log('PASS: millings live volume/density/allowance/reserve/coverage/ton/quote equations, repeated sections, detail precision independent of display, active-mode replacement, closed-panel copying, source and state, invalid/reset clearing, local computation, no-JS and Day/Night at seven widths.');
} finally {await browser.close();}
