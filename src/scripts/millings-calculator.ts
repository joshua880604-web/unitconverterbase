import {markToolCalculation,reportToolAction} from '../lib/tool-analytics';
import { describeMillings, millingsDetailsNote } from '../lib/millings-details';
import { calculateMillings, millingsMassUnits, millingsVolumeUnits, type MillingsInput, type MillingsOptions, type MillingsSection } from '../lib/millings';
import { densityToKgM3, densityFromKgM3, kgPerShortTon } from '../lib/gravel';
import { formatResult } from '../lib/conversion';
import type { DensityUnit } from '../data/gravel';
const root = document.querySelector<HTMLElement>('[data-millings]');
if (root) {
  const find = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const field = (node: HTMLElement, selector: string) => node.querySelector<HTMLInputElement | HTMLSelectElement>(selector)!;
  const sections = find('[data-sections]');
  const template = find<HTMLTemplateElement>('[data-section-template]');
  const original = sections.innerHTML;
  const task = find<HTMLSelectElement>('[data-task]');
  const density = find<HTMLInputElement>('[data-density]');
  const densityUnit = find<HTMLSelectElement>('[data-density-unit]');
  const basis = find<HTMLSelectElement>('[data-basis]');
  const precision = find<HTMLSelectElement>('[data-precision]');
  const add = find<HTMLButtonElement>('[data-add]');
  const copy = find<HTMLButtonElement>('[data-copy]');
  const status = find('[data-status]');
  const result = find('[data-result]');
  const resultPanel = find('[data-result-panel]');
  const details = find<HTMLDetailsElement>('[data-millings-details]');
  const steps = find('[data-millings-steps]');
  const densityFeedback = find('[data-density-feedback]');
  const densitySource = find('[data-density-source]');
  const secondary = find('[data-secondary]');
  const breakdown = find('[data-breakdown]');
  const cost = find('[data-cost]');
  const message = find('[data-message]');
  let previousDensityUnit = densityUnit.value as DensityUnit;
  let previousBasis = basis.value;
  let exampleDensity = false;
  let densityNotice = '';
  let copyText = '';
  let revision = 0;
  let copyRequest = 0;
  const rows = () => [...sections.querySelectorAll<HTMLElement>('[data-section]')];
  function read(node: HTMLElement, selector: string, label: string, zero = false, optional = false): number | undefined {
    const input = field(node, selector) as HTMLInputElement;
    if (optional && !input.value.trim() && !input.validity.badInput) return undefined;
    const value = Number(input.value);
    if (!input.value.trim() || input.validity.badInput || !Number.isFinite(value) || (zero ? value < 0 : value <= 0)) {
      input.setAttribute('aria-invalid', 'true');
      throw new Error(`${label}: enter a ${zero ? 'nonnegative' : 'positive'} number${optional ? ' or leave blank' : ''}.`);
    }
    return value;
  }
  function sectionValues(row: HTMLElement): MillingsSection {
    const mode = field(row, '[data-method]').value as MillingsSection['mode'];
    const quantity = read(row, '[data-quantity]', 'Section quantity')!;
    if (!Number.isSafeInteger(quantity)) {
      field(row, '[data-quantity]').setAttribute('aria-invalid','true');
      throw new Error('Section quantity must be a positive whole number.');
    }
    return { mode, quantity, depth: read(row,'[data-depth]','Layer thickness')!, depthUnit: field(row,'[data-depth-unit]').value,
      ...(mode === 'dimensions' ? {length:read(row,'[data-length]','Length')!,width:read(row,'[data-width]','Width')!,unit:field(row,'[data-unit]').value} : {area:read(row,'[data-area]','Known area')!,areaUnit:field(row,'[data-area-unit]').value}) };
  }
  function activeInput(): MillingsInput {
    if (task.value === 'dimensions') return {mode:'dimensions',sections:rows().map(sectionValues)};
    if (task.value === 'quantity') return {mode:'quantity',quantity:read(root!,'[data-quantity-value]','Known quantity')!,unit:field(root!,'[data-quantity-unit]').value as Extract<MillingsInput,{mode:'quantity'}>['unit']};
    return {mode:'coverage',mass:read(root!,'[data-mass]','Available material weight')!,massUnit:field(root!,'[data-mass-unit]').value as Extract<MillingsInput,{mode:'coverage'}>['massUnit'],depth:read(root!,'[data-coverage-depth]','Layer thickness')!,depthUnit:field(root!,'[data-coverage-depth-unit]').value};
  }
  function update() {
    markToolCalculation(root);
    revision++; copyText=''; copy.disabled=true;
    details.hidden=true;steps.replaceChildren();
    root!.querySelectorAll('[aria-invalid]').forEach(input=>input.removeAttribute('aria-invalid'));
    const hasDensity=!!density.value.trim()&&Number.isFinite(Number(density.value))&&Number(density.value)>0;
    densityFeedback.textContent=hasDensity?(exampleDensity?'Illustrative example density — not a supplier specification. Replace it for your project.':'Entered density. Confirm it matches the selected material state.'):densityNotice;
    densityFeedback.hidden=!densityFeedback.textContent;
    densityFeedback.dataset.kind=hasDensity?(exampleDensity?'example':'entered'):'empty';
    const list=rows(); const coverage=task.value==='coverage';
    find('[data-dimension-task]').hidden=task.value!=='dimensions';
    find('[data-quantity-task]').hidden=task.value!=='quantity';
    find('[data-coverage-task]').hidden=!coverage;
    find('[data-allowance-label]').textContent=coverage?'Extra material reserved (%)':'Extra material allowance (%)';
    find('[data-allowance-help]').textContent=coverage?'Usable load = available load ÷ (1 + allowance / 100). Reserve reduces coverage; it does not add material.':'Quantity including allowance = net requirement × (1 + allowance / 100).';
    find('[data-result-heading]').textContent=coverage?'ESTIMATED COVERAGE AFTER RESERVING EXTRA MATERIAL':'ESTIMATED MILLINGS INCLUDING ALLOWANCE';
    find('[data-result-unit]').textContent=coverage?'ft²':'US short tons';
    add.disabled=list.length>=20;
    list.forEach((row,i)=>{
      row.querySelector('[data-section-name]')!.textContent=`Millings section ${i+1}`;
      const remove=row.querySelector<HTMLButtonElement>('[data-remove]')!;
      remove.disabled=list.length===1; remove.setAttribute('aria-label',`Remove millings section ${i+1}`);
      const known=field(row,'[data-method]').value==='area-depth';
      row.querySelector<HTMLElement>('[data-dimensions]')!.hidden=known;
      row.querySelector<HTMLElement>('[data-dimension-unit]')!.hidden=known;
      row.querySelector<HTMLElement>('[data-known-area]')!.hidden=!known;
      row.querySelector('[data-subtotal]')!.textContent='';
    });
    status.textContent=list.length===20&&task.value==='dimensions'?'20 sections maximum':'Results update as you type';
    try {
      if (!basis.value) {basis.setAttribute('aria-invalid','true');throw new Error('Choose loose or compacted, matching your material density and measurements.');}
      const densityValue=read(root!,'[data-density]','Supplier / project bulk density')!;
      const input=activeInput();
      const allowancePercent=read(root!,'[data-allowance]','Extra material allowance',true)!;
      if(allowancePercent>100){field(root!,'[data-allowance]').setAttribute('aria-invalid','true');throw new Error('Extra material allowance must be between 0% and 100%.');}
      const options: MillingsOptions={density:densityValue,densityUnit:densityUnit.value as DensityUnit,basis:basis.value as MillingsOptions['basis'],allowancePercent,unitPrice:read(root!,'[data-price]','Material price',true,true),priceBasis:field(root!,'[data-price-basis]').value as MillingsOptions['priceBasis']};
      const answer=calculateMillings(input,options);
      const fmt=(value:number)=>formatResult(value,Number(precision.value));
      result.textContent=fmt(coverage?answer.coverageSquareFeet!:answer.shortTons);
      secondary.textContent=(coverage?`${fmt(answer.coverageM2!)} m² coverage · Available load: `:'')+`${fmt(answer.shortTons)} US short tons · ${fmt(answer.tonnes)} metric tonnes · ${fmt(answer.pounds)} lb · ${fmt(answer.totalKg)} kg · ${fmt(answer.cubicYards)} yd³ · ${fmt(answer.cubicFeet)} ft³ · ${fmt(answer.totalVolumeM3)} m³`;
      breakdown.textContent=`${coverage?'Usable':'Net requirement'}: ${fmt(answer.netKg/kgPerShortTon)} US short tons · ${coverage?'Reserved':'Extra'} (${allowancePercent}%): ${fmt(answer.extraKg/kgPerShortTon)} US short tons. ${coverage?'Usable':'Net'} volume: ${fmt(answer.netVolumeM3)} m³. Density: ${options.density} ${densityUnit.selectedOptions[0].textContent}; ${options.basis} basis.`;
      densitySource.textContent=exampleDensity?'Density source: illustrative example, not a supplier specification.':'Density source: entered by you.';
      const priceLabel=options.priceBasis==='short-ton'?'US short ton':options.priceBasis==='tonne'?'metric tonne':options.priceBasis==='yd3'?'yd³':'m³';
      cost.textContent=answer.cost===null?'Material cost not quoted.':`Material only: ${answer.cost.toLocaleString('en-US',{style:'currency',currency:'USD'})} at ${options.unitPrice} USD/${priceLabel} (${coverage?'entire available load':'including allowance'}).`;
      message.textContent='Density and dimensions must describe the same material state. No automatic compaction factor or truckload rounding. Installation, delivery, base preparation, equipment, tax and disposal excluded.';
      const label=(id:string)=>[...millingsMassUnits,...millingsVolumeUnits].find(unit=>unit.id===id)?.label ?? (id==='inch'?'in':id);
      const measurements=input.mode==='dimensions'?input.sections.map((section,i)=>{
        const dims=section.mode==='dimensions'?`${section.length} ${label(section.unit!)} × ${section.width} ${label(section.unit!)}`:`${section.area} ${section.areaUnit==='ft2'?'ft²':'m²'}`;
        const subtotal=fmt(answer.lineCubicFeet[i]);list[i].querySelector('[data-subtotal]')!.textContent=`${subtotal} ft³ before allowance; quantity ${section.quantity}.`;
        return `Section ${i+1}: ${dims}; ${section.depth} ${label(section.depthUnit)} layer; quantity ${section.quantity}; ${subtotal} ft³ before allowance.`;
      }):input.mode==='quantity'?[`Known net quantity: ${input.quantity} ${label(input.unit)}`]:[`Available load: ${input.mass} ${label(input.massUnit)}; layer thickness ${input.depth} ${label(input.depthUnit)}.`];
      const explanation=describeMillings(input,options,answer);
      for(const step of explanation){
        const title=document.createElement('dt');title.textContent=step.label;
        const equation=document.createElement('dd');equation.dataset.millingsStep=step.id;equation.textContent=step.value;
        steps.append(title,equation);
      }
      details.hidden=false;
      copyText=['Asphalt millings material estimate',...measurements,breakdown.textContent,densitySource.textContent,`${coverage?'Coverage':'Order including allowance'}: ${result.textContent} ${coverage?'ft²':'US short tons'}`,secondary.textContent,cost.textContent,message.textContent,'Calculation details:',...explanation.map(step=>`${step.label}: ${step.value}`),millingsDetailsNote,'Displayed quantities are rounded; calculations use full numeric values.','https://unitconverterbase.com/construction/asphalt-millings-calculator/'].join('\n');
      copy.disabled=false;
    } catch(error) {
      details.hidden=true;details.open=false;steps.replaceChildren();
      result.textContent='—';secondary.textContent='';breakdown.textContent='';densitySource.textContent='';cost.textContent='';
      message.textContent=error instanceof Error?error.message:'Check your active measurements.';
    }
  }
  function populate(input: MillingsInput, options: MillingsOptions) {
    task.value=input.mode;
    basis.value=options.basis;previousBasis=options.basis;
    density.value=String(options.density);densityUnit.value=options.densityUnit;previousDensityUnit=options.densityUnit;
    field(root!,'[data-allowance]').value=String(options.allowancePercent);
    field(root!,'[data-price]').value=options.unitPrice===undefined?'':String(options.unitPrice);
    field(root!,'[data-price-basis]').value=options.priceBasis;
    if(input.mode==='dimensions'){
      sections.replaceChildren();input.sections.forEach(section=>{
        sections.append(template.content.cloneNode(true));const row=rows().at(-1)!;
        const set=(key:string,value:string|number|undefined)=>{field(row,`[data-${key}]`).value=value===undefined?'':String(value);};
        set('method',section.mode);set('quantity',section.quantity);set('depth',section.depth);set('depth-unit',section.depthUnit);
        if(section.mode==='dimensions'){set('length',section.length);set('width',section.width);set('unit',section.unit);}
        else{set('area',section.area);set('area-unit',section.areaUnit);}
      });
    }else if(input.mode==='quantity'){
      field(root!,'[data-quantity-value]').value=String(input.quantity);field(root!,'[data-quantity-unit]').value=input.unit;
    }else{
      field(root!,'[data-mass]').value=String(input.mass);field(root!,'[data-mass-unit]').value=input.massUnit;
      field(root!,'[data-coverage-depth]').value=String(input.depth);field(root!,'[data-coverage-depth-unit]').value=input.depthUnit;
    }
  }
  root.addEventListener('input',event=>{if(event.target===density){exampleDensity=false;densityNotice='';}update();});
  root.addEventListener('change',event=>{
    if(event.target===density){exampleDensity=false;densityNotice='';}
    if(event.target===basis&&basis.value!==previousBasis){density.value='';exampleDensity=false;previousBasis=basis.value;densityNotice=basis.value?`Basis changed. Enter density for ${basis.value} material.`:'Choose a material state, then enter its matching density.';}
    if(event.target===densityUnit){
      if(density.value.trim()){
        try{const value=densityFromKgM3(densityToKgM3(Number(density.value),previousDensityUnit),densityUnit.value as DensityUnit);if(!Number.isFinite(value)||value<=0)throw new Error();density.value=String(value);}
        catch{density.value='';exampleDensity=false;densityNotice='Density could not be converted. Enter it in the selected unit.';}
      }
      previousDensityUnit=densityUnit.value as DensityUnit;
    }
    update();
  });
  task.disabled=false;add.disabled=false;
  add.addEventListener('click',()=>{if(rows().length>=20)return;sections.append(template.content.cloneNode(true));update();rows().at(-1)!.querySelector('input')!.focus();});
  sections.addEventListener('click',event=>{
    const button=(event.target as Element).closest<HTMLButtonElement>('[data-remove]');
    if(!button||rows().length===1)return;
    const row=button.closest<HTMLElement>('[data-section]')!;const index=rows().indexOf(row);row.remove();update();rows()[Math.min(index,rows().length-1)].querySelector('input')!.focus();
  });
  const reset=find<HTMLButtonElement>('[data-reset]');reset.disabled=false;
  reset.addEventListener('click',()=>{
    sections.innerHTML=original;
    for(const [selector,value] of [['quantity-value','10'],['quantity-unit','yd3'],['mass','7'],['mass-unit','short-ton'],['coverage-depth','3'],['coverage-depth-unit','inch'],['allowance','0'],['price',''],['price-basis','short-ton']] as const) field(root!,`[data-${selector}]`).value=value;
    densityUnit.value='short-ton-yd3';previousDensityUnit='short-ton-yd3';
    task.value='dimensions';basis.value='';previousBasis='';density.value='';exampleDensity=false;densityNotice='';precision.value='4';find<HTMLDetailsElement>('.millings-quote').open=false;update();basis.focus();
  });
  function showResult() {
    resultPanel.focus({preventScroll:true});
    resultPanel.scrollIntoView({block:'start'});
  }
  function loadExample(example: {input:MillingsInput;options:MillingsOptions}, quick = false) {
    calculateMillings(example.input,example.options);
    populate(example.input,example.options);exampleDensity=true;densityNotice='';
    find<HTMLDetailsElement>('.millings-quote').open=example.options.unitPrice!==undefined;
    update();
    status.textContent='Illustrative example loaded. Replace its density with your project value.';
    if(quick) showResult();
    else {root!.scrollIntoView({block:'start'});task.focus({preventScroll:true});}
  }
  document.querySelectorAll<HTMLButtonElement>('[data-millings-example]').forEach(button=>{
    button.disabled=false;button.addEventListener('click',()=>{
      try{loadExample(JSON.parse(button.dataset.millingsExample!));}
      catch{status.textContent='This example could not be loaded.';}
    });
  });
  const demo=find<HTMLButtonElement>('[data-millings-demo]');demo.disabled=false;
  demo.addEventListener('click',()=>{
    try {
      const examples=JSON.parse(demo.dataset.examples!) as {input:MillingsInput;options:MillingsOptions}[];
      const example=examples.find(item=>item.input.mode===task.value);
      if(!example) throw new Error('No example for this task.');
      loadExample(example,true);
    } catch {status.textContent='This example could not be loaded.';}
  });
  find('[data-jump-result]').addEventListener('click',event=>{event.preventDefault();showResult();});
  find('[data-back-inputs]').addEventListener('click',event=>{event.preventDefault();task.focus({preventScroll:true});task.scrollIntoView({block:'start'});});
  copy.addEventListener('click',async(event)=>{
    if(!copyText)return;const text=copyText;const current=revision;const request=++copyRequest;
    try{await navigator.clipboard.writeText(text);if(current===revision&&request===copyRequest){reportToolAction('result_copy',event);status.textContent='Millings estimate copied';}}
    catch{if(current===revision&&request===copyRequest)status.textContent='Copy unavailable. Select and copy the result manually.';}
  });
  update();
}
