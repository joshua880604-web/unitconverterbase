import { convert, formatResult } from './conversion';
import { millingsMassUnits, millingsVolumeUnits, type calculateMillings, type MillingsInput, type MillingsOptions } from './millings';
export interface MillingsDetail { id: string; label: string; value: string; }
type MillingsAnswer = ReturnType<typeof calculateMillings>;
/** Explain an already validated estimate; these rounded steps never drive totals or quotes. */
export function describeMillings(input: MillingsInput, options: MillingsOptions, answer: MillingsAnswer): MillingsDetail[] {
  const fmt=(value:number)=>formatResult(value,6);
  const label=(unit:string)=>({yd3:'yd³',ft3:'ft³',m3:'m³', 'short-ton':'US short tons',tonne:'metric tonnes',lb:'lb',kg:'kg'}[unit] ?? unit);
  const densityLabel=options.densityUnit==='kg-m3'?'kg/m³':options.densityUnit==='lb-ft3'?'lb/ft³':'US short tons/yd³';
  const rows:MillingsDetail[]=[{id:'density',label:`Density (${options.basis} basis)`,value:`${options.density} ${densityLabel} ≈ ${fmt(answer.densityKgM3)} kg/m³. Use the same material state for volume and thickness.`}];
  const push=(id:string,title:string,value:string)=>rows.push({id,label:title,value});
  if(input.mode==='dimensions') {
    input.sections.forEach((section,index)=>{
      const thickness=convert(section.depth,'length',section.depthUnit,'ft');
      const footprint=section.mode==='dimensions'
        ? `${fmt(convert(section.length!,'length',section.unit!,'ft'))} ft × ${fmt(convert(section.width!,'length',section.unit!,'ft'))} ft`
        : `${fmt(convert(section.area!,'area',section.areaUnit!,'ft2'))} ft²`;
      push(`section-${index+1}`,`Section ${index+1} volume`,`${footprint} × ${fmt(thickness)} ft × quantity ${section.quantity} ≈ ${fmt(answer.lineCubicFeet[index])} ft³ before allowance.`);
    });
    push('net-volume','Combined net volume',`Sum of section volumes ≈ ${fmt(convert(answer.netVolumeM3,'volume','m3','ft3'))} ft³ ≈ ${fmt(answer.netVolumeM3)} m³ before allowance.`);
    push('net-mass','Net material weight',`${fmt(answer.netVolumeM3)} m³ × ${fmt(answer.densityKgM3)} kg/m³ ≈ ${fmt(answer.netKg)} kg.`);
  } else if(input.mode==='quantity') {
    const volumeInput=millingsVolumeUnits.some(unit=>unit.id===input.unit);
    if(volumeInput) {
      push('net-volume','Known net volume',`${input.quantity} ${label(input.unit)} ≈ ${fmt(answer.netVolumeM3)} m³ before allowance.`);
      push('net-mass','Net material weight',`${fmt(answer.netVolumeM3)} m³ × ${fmt(answer.densityKgM3)} kg/m³ ≈ ${fmt(answer.netKg)} kg.`);
    } else {
      push('net-mass','Known net weight',`${input.quantity} ${label(input.unit)} ≈ ${fmt(answer.netKg)} kg before allowance.`);
      push('net-volume','Net material volume',`${fmt(answer.netKg)} kg ÷ ${fmt(answer.densityKgM3)} kg/m³ ≈ ${fmt(answer.netVolumeM3)} m³.`);
    }
  } else {
    push('available-mass','Fixed available load',`${input.mass} ${millingsMassUnits.find(unit=>unit.id===input.massUnit)!.label} ≈ ${fmt(answer.totalKg)} kg.`);
    push('usable-mass','Usable load after reserve',`${fmt(answer.totalKg)} kg ÷ (1 + ${options.allowancePercent}/100) ≈ ${fmt(answer.netKg)} kg. The available load stays fixed.`);
    push('usable-volume','Usable material volume',`${fmt(answer.netKg)} kg ÷ ${fmt(answer.densityKgM3)} kg/m³ ≈ ${fmt(answer.netVolumeM3)} m³.`);
    push('coverage','Coverage at entered thickness',`${fmt(answer.netVolumeM3)} m³ ÷ ${fmt(convert(input.depth,'length',input.depthUnit,'m'))} m ≈ ${fmt(answer.coverageM2!)} m² ≈ ${fmt(answer.coverageSquareFeet!)} ft².`);
  }
  if(input.mode==='coverage') {
    push('allowance','Reserved material',`${fmt(answer.totalKg)} kg − ${fmt(answer.netKg)} kg ≈ ${fmt(answer.extraKg)} kg reserved under the ${options.allowancePercent}% extra-material convention.`);
  } else {
    push('allowance','Order including allowance',`${fmt(answer.netKg)} kg × (1 + ${options.allowancePercent}/100) ≈ ${fmt(answer.totalKg)} kg. Extra material ≈ ${fmt(answer.extraKg)} kg.`);
  }
  push('volume','Total material volume',`${fmt(answer.totalVolumeM3)} m³ ≈ ${fmt(answer.cubicYards)} yd³ ≈ ${fmt(answer.cubicFeet)} ft³ (${options.basis} basis).`);
  push('short-tons','US short tons',`${fmt(answer.totalKg)} kg ÷ 907.18474 kg/US short ton ≈ ${fmt(answer.shortTons)} US short tons.`);
  push('tonnes','Metric tonnes',`${fmt(answer.totalKg)} kg ÷ 1,000 kg/metric tonne ≈ ${fmt(answer.tonnes)} metric tonnes.`);
  if(answer.cost===null) push('quote','Material quote','Not quoted. Enter a material price and matching selling unit to estimate cost.');
  else {
    const quantity=options.priceBasis==='short-ton'?answer.shortTons:options.priceBasis==='tonne'?answer.tonnes:options.priceBasis==='yd3'?answer.cubicYards:answer.totalVolumeM3;
    const quoteLabel=options.priceBasis==='short-ton'?'US short ton':options.priceBasis==='tonne'?'metric tonne':label(options.priceBasis);
    push('quote',input.mode==='coverage'?'Quote for entire available load':'Quote for order including allowance',`${fmt(quantity)} ${label(options.priceBasis)} × ${options.unitPrice} USD/${quoteLabel} ≈ ${answer.cost.toLocaleString('en-US',{style:'currency',currency:'USD'})} material only. ${options.priceBasis==='yd3'||options.priceBasis==='m3'?`The volume quote must match the ${options.basis} state.`:'Quote mass uses the selected selling unit.'}`);
  }
  return rows;
}
export const millingsDetailsNote='Calculation details use up to 6 decimal places or scientific notation. Displayed equations are approximate; quantities and quotes use full numeric values.';
