import {markToolCalculation,reportToolAction} from '../lib/tool-analytics';
import {describeSand,sandDetailsNote} from '../lib/sand-details';
import {calculateSand,defaultSandOptions,type SandInput,type SandOptions,type SandSection} from '../lib/sand';
import {formatResult} from '../lib/conversion';
import {sandPriceUnits} from '../data/sand-units';
const root=document.querySelector<HTMLElement>('[data-sand]');
if(root){
 const find=<T extends HTMLElement=HTMLElement>(selector:string)=>root.querySelector<T>(selector)!;
 const field=(node:HTMLElement,selector:string)=>node.querySelector<HTMLInputElement|HTMLSelectElement>(selector)!;
 const task=find<HTMLSelectElement>('[data-task]');const sections=find('[data-sections]');const template=find<HTMLTemplateElement>('[data-section-template]');const original=sections.innerHTML;
 const result=find('[data-result]');const panel=find('[data-result-panel]');const secondary=find('[data-secondary]');const weight=find('[data-weight]');const bags=find('[data-bags]');const cost=find('[data-cost]');const breakdown=find('[data-breakdown]');const exampleNote=find('[data-example-note]');const message=find('[data-message]');const status=find('[data-status]');
 const copy=find<HTMLButtonElement>('[data-copy]');const add=find<HTMLButtonElement>('[data-add]');const precision=find<HTMLSelectElement>('[data-precision]');
 const details=find<HTMLDetailsElement>('[data-sand-details]');const steps=find('[data-sand-steps]');
 const densityNotice=find('[data-density-notice]');const bagNotice=find('[data-bag-notice]');
 let exampleDensity=false;let exampleBag=false;let examplePrice=false;let densityText='';let bagText='';let copyText='';let revision=0;let copyRequest=0;
 const rows=()=>[...sections.querySelectorAll<HTMLElement>('[data-section]')];
 const previous=new Map<string,string>();
 const watched=['basis','moisture','density-unit','packaging','bag-volume-unit','bag-weight-unit'];
 const remember=()=>watched.forEach(key=>previous.set(key,field(root!,`[data-${key}]`).value));
 function read(node:HTMLElement,selector:string,label:string,zero=false,optional=false):number|undefined{
  const input=field(node,selector) as HTMLInputElement;if(optional&&!input.value.trim()&&!input.validity.badInput)return undefined;
  const value=Number(input.value);
  if(!input.value.trim()||input.validity.badInput||!Number.isFinite(value)||(zero?value<0:value<=0)){input.setAttribute('aria-invalid','true');throw new Error(`${label}: enter a ${zero?'nonnegative':'positive'} number${optional?' or leave blank':''}.`);}return value;
 }
 function measurements():SandInput{
  if(task.value==='volume')return{mode:'volume',volume:read(root!,'[data-volume]','Known volume')!,unit:field(root!,'[data-volume-unit]').value};
  if(task.value==='weight')return{mode:'weight',weight:read(root!,'[data-known-weight]','Known weight')!,unit:field(root!,'[data-known-weight-unit]').value};
  if(task.value==='coverage')return{mode:'coverage',stock:{kind:field(root!,'[data-stock-kind]').value as 'volume'|'weight',amount:read(root!,'[data-stock-amount]','Available quantity')!,unit:field(root!,field(root!,'[data-stock-kind]').value==='weight'?'[data-stock-weight-unit]':'[data-stock-volume-unit]').value},depth:read(root!,'[data-coverage-depth]','Layer depth')!,depthUnit:field(root!,'[data-coverage-depth-unit]').value};
  return{mode:'dimensions',sections:rows().map(row=>{
   const mode=field(row,'[data-method]').value as SandSection['mode'];const quantity=read(row,'[data-quantity]','Section quantity')!;
   if(!Number.isSafeInteger(quantity)){field(row,'[data-quantity]').setAttribute('aria-invalid','true');throw new Error('Section quantity must be a positive whole number.');}
   return{mode,quantity,depth:read(row,'[data-depth]','Layer depth')!,depthUnit:field(row,'[data-depth-unit]').value,...(mode==='cylinder'?{diameter:read(row,'[data-diameter]','Inside diameter')!,unit:field(row,'[data-unit]').value}:mode==='dimensions'?{length:read(row,'[data-length]','Length')!,width:read(row,'[data-width]','Width')!,unit:field(row,'[data-unit]').value}:{area:read(row,'[data-area]','Known area')!,areaUnit:field(row,'[data-area-unit]').value})};
  })};
 }
 function settings():SandOptions{
  const density=read(root!,'[data-density]','Bulk density',false,true);const packaging=field(root!,'[data-packaging]').value;
  const coverage=task.value==='coverage';const weightInput=task.value==='weight'||(coverage&&field(root!,'[data-stock-kind]').value==='weight');
  if(density===undefined&&(weightInput||(!coverage&&(packaging==='weight'||(field(root!,'[data-price]').value.trim()&&['short-ton','tonne'].includes(field(root!,'[data-price-basis]').value)))))){find<HTMLDetailsElement>('[data-density-panel]').open=true;field(root!,'[data-density]').setAttribute('aria-invalid','true');throw new Error(weightInput?'Enter matching bulk density to convert known weight to volume.':'Enter matching bulk density for weight bags or a weight-based quote.');}
  if(coverage)return{basis:field(root!,'[data-basis]').value as SandOptions['basis'],moisture:field(root!,'[data-moisture]').value as SandOptions['moisture'],allowancePercent:0,density,densityUnit:field(root!,'[data-density-unit]').value as SandOptions['densityUnit'],priceBasis:'yd3'};
  const allowancePercent=read(root!,'[data-allowance]','Extra material allowance',true)!;
  if(allowancePercent>100){field(root!,'[data-allowance]').setAttribute('aria-invalid','true');throw new Error('Extra material allowance must be between 0% and 100%.');}
  return{basis:field(root!,'[data-basis]').value as SandOptions['basis'],moisture:field(root!,'[data-moisture]').value as SandOptions['moisture'],allowancePercent,density,densityUnit:field(root!,'[data-density-unit]').value as SandOptions['densityUnit'],packaging:packaging==='bulk'?undefined:{kind:packaging as 'volume'|'weight',amount:read(root!,'[data-bag-amount]','Usable quantity per bag')!,unit:field(root!,packaging==='volume'?'[data-bag-volume-unit]':'[data-bag-weight-unit]').value},unitPrice:read(root!,'[data-price]','Material price',true,true),priceBasis:field(root!,'[data-price-basis]').value as SandOptions['priceBasis']};
 }
 function update(){
  markToolCalculation(root);
  revision++;copyText='';copy.disabled=true;details.hidden=true;steps.replaceChildren();root!.querySelectorAll('[aria-invalid]').forEach(e=>e.removeAttribute('aria-invalid'));
  find('[data-dimension-task]').hidden=task.value!=='dimensions';find('[data-volume-task]').hidden=task.value!=='volume';
  const coverage=task.value==='coverage';find('[data-weight-task]').hidden=task.value!=='weight';find('[data-coverage-task]').hidden=!coverage;
  find('[data-density-panel] summary').textContent=task.value==='weight'||(coverage&&field(root!,'[data-stock-kind]').value==='weight')?'Matching density required for known weight':'Optional density for weight estimates';
  for(const selector of ['[data-purchase-packaging]','[data-quote-panel]','[data-allowance-label]','[data-allowance-help]'])find(selector).hidden=coverage;
  find('[data-stock-volume-label]').hidden=field(root!,'[data-stock-kind]').value!=='volume';find('[data-stock-weight-label]').hidden=field(root!,'[data-stock-kind]').value!=='weight';
  find('#sand-result-heading').textContent=coverage?'AREA COVERED BY AVAILABLE SAND':'SAND VOLUME INCLUDING ALLOWANCE';find('[data-result-unit]').textContent=coverage?'ft²':'yd³';
  const kind=field(root!,'[data-packaging]').value;find('[data-bag-fields]').hidden=kind==='bulk';find('[data-bag-volume-label]').hidden=kind!=='volume';find('[data-bag-weight-label]').hidden=kind!=='weight';find('[data-bag-label]').textContent=kind==='volume'?'Usable volume per bag (same state)':'Net weight per bag';
  densityNotice.textContent=densityText;densityNotice.hidden=!densityText;bagNotice.textContent=bagText;bagNotice.hidden=!bagText;
  const list=rows();add.disabled=list.length>=20;
  list.forEach((row,i)=>{row.querySelector('[data-section-name]')!.textContent=`Sand section ${i+1}`;const remove=row.querySelector<HTMLButtonElement>('[data-remove]')!;remove.disabled=list.length===1;remove.setAttribute('aria-label',`Remove sand section ${i+1}`);const known=field(row,'[data-method]').value==='area-depth';const circular=field(row,'[data-method]').value==='cylinder';row.querySelector<HTMLElement>('[data-circle]')!.hidden=!circular;row.querySelector('[data-dimension-unit-label]')!.textContent=circular?'Inside diameter unit':'Dimension unit';row.querySelector<HTMLElement>('[data-dimensions]')!.hidden=known||circular;row.querySelector<HTMLElement>('[data-dimension-unit]')!.hidden=known;row.querySelector<HTMLElement>('[data-known-area]')!.hidden=!known;row.querySelector('[data-subtotal]')!.textContent='';});
  status.textContent=list.length===20&&task.value==='dimensions'?'20 sections maximum':'Results update as you type';
  try{
   const input=measurements();const options=settings();const answer=calculateSand(input,options);const fmt=(n:number)=>formatResult(n,Number(precision.value));
   result.textContent=fmt(coverage?answer.coverageFt2!:answer.cubicYards);secondary.textContent=coverage?`${fmt(answer.coverageM2!)} m² · Available volume: ${fmt(answer.cubicYards)} yd³ · ${fmt(answer.cubicFeet)} ft³ · ${fmt(answer.requiredM3)} m³`:`${fmt(answer.cubicFeet)} ft³ · ${fmt(answer.requiredM3)} m³`;
   weight.textContent=answer.kilograms===null?'Weight not estimated — enter matching bulk density if needed.':`${fmt(answer.kilograms)} kg · ${fmt(answer.pounds!)} lb · ${fmt(answer.shortTons!)} US short tons · ${fmt(answer.tonnes!)} metric tonnes. Density: ${options.density} ${find<HTMLSelectElement>('[data-density-unit]').selectedOptions[0].textContent}; ${options.moisture} moisture; ${exampleDensity?'illustrative example density':'entered density'}.`;
   const illustrative=[...(exampleDensity&&options.density!==undefined?['density']:[]),...(exampleBag&&options.packaging?['bag quantity']:[]),...(examplePrice&&options.unitPrice!==undefined?['price']:[])];
   exampleNote.textContent=illustrative.length?`Illustrative example values: ${illustrative.join(', ')}. Replace with actual product and quote data.`:'';
   bags.textContent=coverage?'Existing stock: no bag order or whole-bag rounding.':answer.bags===null?'Bulk quantity; no bag count selected.':`${answer.bags.toLocaleString('en-US')} whole bags · Bag equivalent (display-rounded): ${formatResult(answer.unroundedBags!,6)} bags. Combined requirement is rounded up once.`;
   const quoteLabel=sandPriceUnits.find(unit=>unit.id===options.priceBasis)!.label;
   cost.textContent=coverage?'No material quote applied to existing stock.':answer.cost===null?'Material cost not quoted.':`Material only: ${answer.cost.toLocaleString('en-US',{style:'currency',currency:'USD'})} at ${options.unitPrice} USD/${quoteLabel}${options.priceBasis==='bag'?' (whole bags)':' (including allowance)'}.`;
   breakdown.textContent=coverage?`Available volume: ${fmt(answer.netM3)} m³ · No purchasing allowance applied · Volume basis: ${options.basis}.`:`Measured volume: ${fmt(answer.netM3)} m³ · Extra material: ${options.allowancePercent}% · Volume basis: ${options.basis}.`;
   message.textContent=coverage?'Coverage assumes all entered stock is usable at the selected layer state and depth. No automatic compaction, losses or depth recommendation.':'Volume and density/yield must describe the same material state. No automatic compaction factor. Delivery, tax, labor, preparation, equipment and supplier minimums excluded.';
   const label=(id:string)=>({inch:'in',ft2:'ft²',m2:'m²',yd3:'yd³',ft3:'ft³',m3:'m³',l:'L','short-ton':'US short tons',tonne:'metric tonnes'}[id]??id);
   const lines=input.mode==='volume'?[`Known net volume: ${input.volume} ${label(input.unit)}`]:input.mode==='weight'?[`Known net weight: ${input.weight} ${label(input.unit)} before allowance.`]:input.mode==='coverage'?[`Available stock: ${input.stock.amount} ${label(input.stock.unit)} (${input.stock.kind}).`,`Layer depth: ${input.depth} ${label(input.depthUnit)}.`]:input.sections.map((section,i)=>{
    const dims=section.mode==='cylinder'?`Inside diameter ${section.diameter} ${label(section.unit!)}`:section.mode==='dimensions'?`${section.length} ${label(section.unit!)} × ${section.width} ${label(section.unit!)}`:`${section.area} ${label(section.areaUnit!)}`;
    list[i].querySelector('[data-subtotal]')!.textContent=`${fmt(answer.linesM3[i])} m³ before allowance; quantity ${section.quantity}.`;
    return`Section ${i+1}: ${dims}; depth ${section.depth} ${label(section.depthUnit)}; quantity ${section.quantity}; ${fmt(answer.linesM3[i])} m³ before allowance.`;
   });
   const explanation=describeSand(input,options,answer);
   for(const step of explanation){const title=document.createElement('dt');title.textContent=step.label;const equation=document.createElement('dd');equation.dataset.sandStep=step.id;equation.textContent=step.value;steps.append(title,equation);}details.hidden=false;
   copyText=[coverage?'Sand stock coverage estimate':'Sand material estimate',...lines,breakdown.textContent,coverage?`Area covered: ${fmt(answer.coverageFt2!)} ft²`:`Order including allowance: ${fmt(answer.cubicYards)} yd³`,secondary.textContent,weight.textContent,exampleNote.textContent,options.packaging?`Bag input: ${options.packaging.amount} ${label(options.packaging.unit)} ${options.packaging.kind==='weight'?'net weight':'usable volume'} per bag (${options.basis} basis).`:coverage?'Available material only.':'Bulk supply.',bags.textContent,cost.textContent,message.textContent,'Calculation details:',...explanation.map(step=>`${step.label}: ${step.value}`),sandDetailsNote,'Displayed quantities are rounded; full decimal inputs determine the single whole-bag ceiling and quote.','https://unitconverterbase.com/construction/sand-calculator/'].join('\n');copy.disabled=false;
  }catch(error){details.hidden=true;details.open=false;steps.replaceChildren();result.textContent='—';secondary.textContent='';weight.textContent='';exampleNote.textContent='';bags.textContent='';cost.textContent='';breakdown.textContent='';message.textContent=error instanceof Error?error.message:'Check the active sand measurements.';}
 }
 function populate(input:SandInput,options:SandOptions){
  task.value=input.mode;
  for(const [key,value] of Object.entries({basis:options.basis,moisture:options.moisture,'density-unit':options.densityUnit,density:options.density,'allowance':options.allowancePercent,'price':options.unitPrice,'price-basis':options.priceBasis,packaging:options.packaging?.kind??'bulk','bag-amount':options.packaging?.amount}))field(root!,`[data-${key}]`).value=value===undefined?'':String(value);
  if(options.packaging)field(root!,options.packaging.kind==='volume'?'[data-bag-volume-unit]':'[data-bag-weight-unit]').value=options.packaging.unit;
  if(input.mode==='volume'){field(root!,'[data-volume]').value=String(input.volume);field(root!,'[data-volume-unit]').value=input.unit;}
  else if(input.mode==='weight'){field(root!,'[data-known-weight]').value=String(input.weight);field(root!,'[data-known-weight-unit]').value=input.unit;}
  else if(input.mode==='coverage'){field(root!,'[data-stock-kind]').value=input.stock.kind;field(root!,'[data-stock-amount]').value=String(input.stock.amount);field(root!,input.stock.kind==='volume'?'[data-stock-volume-unit]':'[data-stock-weight-unit]').value=input.stock.unit;field(root!,'[data-coverage-depth]').value=String(input.depth);field(root!,'[data-coverage-depth-unit]').value=input.depthUnit;}
  else{sections.replaceChildren();input.sections.forEach(section=>{sections.append(template.content.cloneNode(true));const row=rows().at(-1)!;const set=(key:string,value:string|number|undefined)=>{field(row,`[data-${key}]`).value=value===undefined?'':String(value);};set('method',section.mode);set('quantity',section.quantity);set('depth',section.depth);set('depth-unit',section.depthUnit);if(section.mode==='cylinder'){set('diameter',section.diameter);set('unit',section.unit);}else if(section.mode==='dimensions'){set('length',section.length);set('width',section.width);set('unit',section.unit);}else{set('area',section.area);set('area-unit',section.areaUnit);}});}
  remember();
 }
 root.addEventListener('input',event=>{if(event.target===field(root!,'[data-density]')){exampleDensity=false;densityText='';}if(event.target===field(root!,'[data-bag-amount]')){bagText='';exampleBag=false;}if(event.target===field(root!,'[data-price]'))examplePrice=false;update();});
 root.addEventListener('change',event=>{
  if(event.target===field(root!,'[data-bag-amount]'))exampleBag=false;
  if(event.target===field(root!,'[data-price]'))examplePrice=false;
  if(event.target===field(root!,'[data-density]')){exampleDensity=false;densityText='';}
  for(const key of watched){const input=field(root!,`[data-${key}]`);if(event.target!==input||previous.get(key)===input.value)continue;
   if(['basis','moisture','density-unit'].includes(key)){
    field(root!,'[data-density]').value='';exampleDensity=false;densityText='Density basis or unit changed. Re-enter the matching supplier value if weight is needed.';
    if(key==='basis'&&field(root!,'[data-packaging]').value==='volume'){field(root!,'[data-bag-amount]').value='';exampleBag=false;bagText='Volume basis changed. Re-enter usable volume per bag for the selected material state.';}
   }
   else{field(root!,'[data-bag-amount]').value='';exampleBag=false;bagText='Bag type or unit changed. Enter the product label quantity in the selected unit.';}
   previous.set(key,input.value);
  }update();
 });
 task.disabled=false;add.disabled=false;
 add.addEventListener('click',()=>{if(rows().length>=20)return;sections.append(template.content.cloneNode(true));update();rows().at(-1)!.querySelector('input')!.focus();});
 sections.addEventListener('click',event=>{const button=(event.target as Element).closest<HTMLButtonElement>('[data-remove]');if(!button||rows().length===1)return;const row=button.closest<HTMLElement>('[data-section]')!;const i=rows().indexOf(row);row.remove();update();rows()[Math.min(i,rows().length-1)].querySelector('input')!.focus();});
 const reset=find<HTMLButtonElement>('[data-reset]');reset.disabled=false;reset.addEventListener('click',()=>{sections.innerHTML=original;populate({mode:'volume',volume:1,unit:'yd3'},defaultSandOptions);populate({mode:'weight',weight:1,unit:'short-ton'},defaultSandOptions);populate({mode:'coverage',stock:{kind:'volume',amount:1,unit:'yd3'},depth:2,depthUnit:'inch'},defaultSandOptions);task.value='dimensions';field(root!,'[data-stock-weight-unit]').value='short-ton';field(root!,'[data-bag-volume-unit]').value='ft3';field(root!,'[data-bag-weight-unit]').value='lb';exampleDensity=false;exampleBag=false;examplePrice=false;densityText='';bagText='';precision.value='4';find<HTMLDetailsElement>('[data-density-panel]').open=false;find<HTMLDetailsElement>('[data-quote-panel]').open=false;remember();update();task.focus();});
 function showResult(){panel.focus({preventScroll:true});panel.scrollIntoView({block:'start'});}
 function load(example:{input:SandInput;options:SandOptions},quick=false){calculateSand(example.input,example.options);populate(example.input,example.options);exampleDensity=example.options.density!==undefined;exampleBag=example.options.packaging!==undefined;examplePrice=example.options.unitPrice!==undefined;densityText=exampleDensity?'Illustrative example density — replace with your supplier’s value.':'';bagText='';find<HTMLDetailsElement>('[data-density-panel]').open=exampleDensity;find<HTMLDetailsElement>('[data-quote-panel]').open=example.options.unitPrice!==undefined;update();status.textContent='Illustrative example loaded. Replace product values and prices for your project.';if(quick)showResult();else{root!.scrollIntoView({block:'start'});task.focus({preventScroll:true});}}
 const demo=find<HTMLButtonElement>('[data-sand-demo]');demo.disabled=false;demo.addEventListener('click',()=>{try{const examples=JSON.parse(demo.dataset.examples!) as {input:SandInput;options:SandOptions}[];const example=examples.find(example=>example.input.mode===task.value);if(!example)throw new Error();load(example,true);}catch{status.textContent='This example could not be loaded.';}});
 document.querySelectorAll<HTMLButtonElement>('[data-sand-example], [data-sand-reference]').forEach(button=>{button.disabled=false;button.addEventListener('click',()=>{try{load(JSON.parse(button.dataset.sandExample??button.dataset.sandReference!));}catch{status.textContent='This example could not be loaded.';}});});
 find('[data-jump-result]').addEventListener('click',event=>{event.preventDefault();showResult();});find('[data-back-inputs]').addEventListener('click',event=>{event.preventDefault();task.focus({preventScroll:true});task.scrollIntoView({block:'start'});});
 copy.addEventListener('click',async(event)=>{if(!copyText)return;const text=copyText;const current=revision;const latest=++copyRequest;try{await navigator.clipboard.writeText(text);if(current===revision&&latest===copyRequest){reportToolAction('result_copy',event);status.textContent='Sand estimate copied';}}catch{if(current===revision&&latest===copyRequest)status.textContent='Copy unavailable. Select and copy the result manually.';}});
 remember();update();
}
