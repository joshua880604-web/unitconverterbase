import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {chromium} from '@playwright/test';
import {ga4MeasurementId} from '../src/data/analytics';
const dist=resolve('dist');
async function files(dir:string):Promise<string[]>{const entries=await readdir(dir,{withFileTypes:true});return(await Promise.all(entries.map(e=>e.isDirectory()?files(resolve(dir,e.name)):[resolve(dir,e.name)]))).flat();}
const htmlFiles=(await files(dist)).filter(p=>p.endsWith('.html'));
assert.equal(htmlFiles.length,64);
for(const path of htmlFiles){const html=await readFile(path,'utf8');if(path.includes('/embed/')){assert.doesNotMatch(html,/data-ga4=|googletagmanager/);continue;}assert.equal((html.match(/data-ga4="G-WYD7CC2GRK"/g)??[]).length,1,path);assert.equal((html.match(/googletagmanager\.com\/gtag\/js/g)??[]).length,1,path);}
const home=await readFile(resolve(dist,'index.html'),'utf8');const bootstrap=home.match(/<script[^>]*data-ga4[^>]*>([\s\S]*?)<\/script>/)![1];
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH??'/usr/bin/chromium',headless:true});
const errors:string[]=[];
async function context(block=false){
 const context=await browser.newContext({permissions:['clipboard-read','clipboard-write']});
 const tags:string[]=[];
 await context.route('**/*',async route=>{
  const url=new URL(route.request().url());
  if(url.hostname==='www.googletagmanager.com'){tags.push(url.href);assert.equal(url.pathname,'/gtag/js');assert.equal(url.searchParams.get('id'),ga4MeasurementId);if(block)await route.abort('blockedbyclient');else await route.fulfill({contentType:'text/javascript',body:'window.__ga4MockLoaded = true;'});return;}
  if(!['unitconverterbase.com','www.unitconverterbase.com','unitconverterbase.pages.dev','localhost'].includes(url.hostname)){await route.abort();return;}
  const path=resolve(dist,'.'+url.pathname+(url.pathname.endsWith('/')?'index.html':''));assert.ok(path.startsWith(dist+'/'));
  try{const body=await readFile(path);await route.fulfill({body,contentType:({'.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.html':'text/html'}[extname(path)]??'application/octet-stream')});}catch{await route.fulfill({status:404,body:await readFile(resolve(dist,'404.html')),contentType:'text/html'});}
 });
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));return{context,page,tags};
}
try{
 for(const host of ['unitconverterbase.com','www.unitconverterbase.com']){
  const c=await context();await c.page.goto(`https://${host}/length/cm-to-inches/?value=1234567&email=private%40example.test#private-plan`,{referer:'https://referrer.example/private-path?secret=hidden'});await c.page.waitForFunction('window.__ga4MockLoaded === true');
  const calls=await c.page.evaluate('window.dataLayer.map(args => Array.from(args))') as [string,unknown,Record<string,string|boolean>][];const config=calls.filter((r:unknown[])=>r[0]==='config'),views=calls.filter((r:unknown[])=>r[0]==='event'&&r[1]==='page_view');assert.equal(config.length,1);assert.equal(config[0][1],ga4MeasurementId);assert.equal(config[0][2].send_page_view,false);assert.equal(config[0][2].allow_google_signals,false);assert.equal(config[0][2].allow_ad_personalization_signals,false);assert.equal(views.length,1);assert.equal(views[0][2].tool_id,'cm-to-inches');assert.equal(views[0][2].page_location,`https://${host}/length/cm-to-inches/`);assert.equal(views[0][2].page_referrer,'https://referrer.example');assert.match(String(views[0][2].page_title),/CM to Inches/i);assert.doesNotMatch(JSON.stringify(calls),/1234567|private|hidden|email|secret/);
  assert.deepEqual(calls.find(r=>r[0]==='set')?.[1],{page_location:`https://${host}/length/cm-to-inches/`,page_referrer:'https://referrer.example'});assert.equal(c.tags.length,1);assert.equal(await c.page.locator('script[data-ga4-loader]').getAttribute('async'),'');
  await c.page.addScriptTag({content:bootstrap});assert.equal(c.tags.length,1);assert.equal(await c.page.locator('script[data-ga4-loader]').count(),1);
  await c.page.locator('[data-value]').fill('25.4');assert.equal(await c.page.locator('[data-result]').innerText(),'10');await c.page.evaluate("Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:async()=>{}})");await c.page.locator('[data-copy]').click();await c.page.waitForFunction("window.dataLayer.filter(args => args[0] === 'event' && args[1] !== 'page_view').length === 2");const actions=await c.page.evaluate('window.dataLayer.filter(args => args[0] === \"event\" && args[1] !== \"page_view\").map(args => [args[1],args[2]])') as [string,Record<string,string>][];assert.deepEqual(actions,[['tool_use',{tool_id:'cm-to-inches'}],['result_copy',{tool_id:'cm-to-inches'}]]);assert.doesNotMatch(await c.page.evaluate('JSON.stringify(window.dataLayer)'),/1234567|private|hidden|email|secret|25\.4/);
  await c.page.goto(`https://${host}/construction/sand-calculator/#private-plan`);await c.page.waitForFunction('window.__ga4MockLoaded === true');assert.equal(await c.page.evaluate('window.dataLayer.filter(args => args[0] === "event" && args[1] === "page_view").length'),1);assert.doesNotMatch(await c.page.evaluate('JSON.stringify(window.dataLayer)'),/private-plan/);await c.context.close();
 }
 for(const origin of ['http://localhost:3000','https://unitconverterbase.pages.dev','http://unitconverterbase.com','https://unitconverterbase.com:8443']){
  const c=await context();await c.page.goto(origin+'/');await c.page.waitForLoadState('networkidle');assert.equal(c.tags.length,0,origin);assert.equal(await c.page.evaluate('typeof window.dataLayer'),'undefined',origin);await c.context.close();
 }
 const info=await context();
 for(const route of ['/about/','/privacy/','/contact/','/construction/','/not-a-real-page/']){
  await info.page.goto('https://unitconverterbase.com'+route);const views=await info.page.evaluate('window.dataLayer.filter(args => args[0] === \"event\" && args[1] === \"page_view\").map(args => args[2])') as Record<string,string>[];assert.equal(views.length,1,route);assert.equal(Object.hasOwn(views[0],'tool_id'),false,route+' must not inherit a calculator ID');
 }
 await info.context.close();
 const blocked=await context(true);await blocked.page.goto('https://unitconverterbase.com/length/cm-to-inches/');await blocked.page.locator('[data-value]').fill('25.4');assert.equal(await blocked.page.locator('[data-result]').innerText(),'10');await blocked.context.close();
 const privacy=await readFile(resolve(dist,'privacy/index.html'),'utf8');assert.match(privacy,/Google Analytics 4/);assert.match(privacy,/December 10, 2026/);assert.match(privacy,/gaoptout/);assert.doesNotMatch(privacy,/no advertising scripts or third-party\s+analytics scripts/);assert.deepEqual(errors,[]);
 console.log('PASS: GA4 ID and single bootstrap on 61 full routes, excluded three embed routes, one production page view per document, sanitized URL/referrer, value-free calculator/copy actions, no duplicate loader, excluded local/preview/http/nonstandard-port traffic, blocked-tag calculator behavior and updated privacy text. External analytics requests were mocked; no test traffic sent.');
}finally{await browser.close();}
