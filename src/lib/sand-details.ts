import {formatResult} from './conversion';
import type {calculateSand,SandInput,SandOptions} from './sand';
export interface SandDetail {id:string;label:string;value:string;}
type SandAnswer=ReturnType<typeof calculateSand>;
/** Explain validated results. Rounded display values never determine bag ceilings. */
export function describeSand(input:SandInput,options:SandOptions,answer:SandAnswer):SandDetail[]{
 const fmt=(n:number)=>formatResult(n,6);
 const unit=(id:string)=>({inch:'in',ft2:'ft²',m2:'m²',yd3:'yd³',ft3:'ft³',m3:'m³',l:'L',lb:'lb',kg:'kg'}[id]??id);
 const rows:SandDetail[]=[];const push=(id:string,label:string,value:string)=>rows.push({id,label,value});
 if(input.mode==='dimensions'){
  input.sections.forEach((section,i)=>{
   const footprint=section.mode==='cylinder'?`π × (${section.diameter} ${unit(section.unit!)} inside diameter ÷ 2)²`:section.mode==='dimensions'?`${section.length} ${unit(section.unit!)} × ${section.width} ${unit(section.unit!)}`:`${section.area} ${unit(section.areaUnit!)}`;
   push(`section-${i+1}`,`Section ${i+1} volume`,`${footprint} × ${section.depth} ${unit(section.depthUnit)} × quantity ${section.quantity}; after compatible-unit conversion ≈ ${fmt(answer.linesM3[i])} m³ before allowance.`);
  });
  push('net-volume','Combined measured volume',`Sum of all section volumes ≈ ${fmt(answer.netM3)} m³. Section quantities are already included; no bags have been rounded yet.`);
  if(answer.hasCircular)push('circle-method','Inside diameter and radius','Circle area uses π × (inside diameter ÷ 2)². Rounded radius, area or volume displays never determine the whole-bag count.');
 }else if(input.mode==='volume')push('net-volume','Known net volume',`${input.volume} ${unit(input.unit)} ≈ ${fmt(answer.netM3)} m³ before allowance.`);
 else if(input.mode==='weight'||input.stock.kind==='weight'){
  const amount=input.mode==='weight'?input.weight:input.stock.amount;const id=input.mode==='weight'?input.unit:input.stock.unit;
  const label=id==='short-ton'?'US short tons':id==='tonne'?'metric tonnes':unit(id);
  push('net-volume',input.mode==='coverage'?'Available volume from weight':'Net volume from known weight',`${amount} ${label} ÷ matching density ${fmt(answer.densityKgM3!)} kg/m³, after compatible-unit conversion, ≈ ${fmt(answer.netM3)} m³. No fixed tons-to-yards ratio is used.`);
 }else push('net-volume','Available stock volume',`${input.stock.amount} ${unit(input.stock.unit)} ≈ ${fmt(answer.netM3)} m³.`);
 if(input.mode==='coverage'){
  push('coverage','Area covered at entered depth',`${fmt(answer.netM3)} m³ ÷ (${input.depth} ${unit(input.depthUnit)}), after compatible-unit conversion, ≈ ${fmt(answer.coverageM2!)} m² ≈ ${fmt(answer.coverageFt2!)} ft² (${options.basis} basis). No purchasing allowance, bag rounding or quote is applied to existing stock.`);
  const densityLabel=options.densityUnit==='kg-m3'?'kg/m³':options.densityUnit==='lb-ft3'?'lb/ft³':'US short tons/yd³';
  if(answer.densityKgM3!==null)push('density',`Density (${options.basis}; ${options.moisture} moisture)`,`${options.density} ${densityLabel} ≈ ${fmt(answer.densityKgM3)} kg/m³. Match available material and the layer state.`);
  return rows;
 }
 push('allowance','Order volume including allowance',`${fmt(answer.netM3)} m³ × (1 + ${options.allowancePercent}/100) ≈ ${fmt(answer.requiredM3)} m³ (${options.basis} basis). No compaction factor is inferred.`);
 push('volume-units','Order volume in other units',`${fmt(answer.requiredM3)} m³ ≈ ${fmt(answer.cubicYards)} yd³ ≈ ${fmt(answer.cubicFeet)} ft³.`);
 if(answer.kilograms===null){
  push('density','Weight not estimated','No density entered. Volume and usable-volume bags do not require a guessed sand density.');
 }else{
  const densityUnit=options.densityUnit==='kg-m3'?'kg/m³':options.densityUnit==='lb-ft3'?'lb/ft³':'US short tons/yd³';
  push('density',`Density (${options.basis}; ${options.moisture} moisture)`,`${options.density} ${densityUnit} ≈ ${fmt(answer.densityKgM3!)} kg/m³. Match the product and material state.`);
  push('mass','Order weight from density',`${fmt(answer.requiredM3)} m³ × ${fmt(answer.densityKgM3!)} kg/m³ ≈ ${fmt(answer.kilograms)} kg.`);
  push('short-tons','US short tons',`${fmt(answer.kilograms)} kg ÷ 907.18474 kg/US short ton ≈ ${fmt(answer.shortTons!)} US short tons.`);
  push('tonnes','Metric tonnes',`${fmt(answer.kilograms)} kg ÷ 1,000 kg/metric tonne ≈ ${fmt(answer.tonnes!)} metric tonnes.`);
 }
 if(options.packaging&&answer.bags!==null){
  const bag=options.packaging;
  push('bag-equivalent',bag.kind==='volume'?'Bag equivalent from usable volume':'Bag equivalent from net weight',`${fmt(bag.kind==='volume'?answer.requiredM3:answer.kilograms!)} ${bag.kind==='volume'?'m³':'kg'} ÷ (${bag.amount} ${unit(bag.unit)} per bag), after compatible-unit conversion, ≈ ${fmt(answer.unroundedBags!)} bag equivalents. This displayed quotient is rounded.`);
  push('bag-ceiling','Single whole-bag ceiling',answer.partialBag?`The exact quotient is greater than ${answer.bags-1} and less than ${answer.bags} bags. Round up once to ${answer.bags.toLocaleString('en-US')} whole bags, after combining sections and allowance.`:`The exact quotient is a whole number: ${answer.bags.toLocaleString('en-US')} bags. No additional bag is added.`);
 }else push('bag-ceiling','Bulk material','No bag count selected. Bulk volume or weight is not rounded up to whole bags.');
 if(answer.cost===null)push('quote','Material quote','Not quoted. An empty price is different from an entered zero price.');
 else{
  const amount=options.priceBasis==='bag'?answer.bags!:options.priceBasis==='yd3'?answer.cubicYards:options.priceBasis==='m3'?answer.requiredM3:options.priceBasis==='short-ton'?answer.shortTons!:answer.tonnes!;
  const label=options.priceBasis==='bag'?'whole bag':options.priceBasis==='short-ton'?'US short ton':options.priceBasis==='tonne'?'metric tonne':unit(options.priceBasis);
  push('quote',options.priceBasis==='bag'?'Quote for whole bags':'Quote for bulk order including allowance',`${fmt(amount)} ${label} × ${options.unitPrice} USD/${label} ≈ ${answer.cost.toLocaleString('en-US',{style:'currency',currency:'USD'})} material only. ${options.priceBasis==='yd3'||options.priceBasis==='m3'?`Volume quote uses the ${options.basis} material state.`:options.priceBasis==='bag'?'Price uses the exact whole-bag count.':'Match the quote to this mass unit.'}`);
 }
 return rows;
}
export const sandDetailsNote='Detail equations use up to 6 decimal places or scientific notation and are approximate. Exact decimal inputs determine the whole-bag ceiling; displayed values never feed that ceiling or the quote.';
