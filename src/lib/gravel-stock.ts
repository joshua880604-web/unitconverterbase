import {getCategory} from '../data/units';
import {lengthFraction} from './geometry-fractions';
import {decimal,add,multiply,divide,fractionNumber,type Fraction} from './decimal-fraction';
import {formatResult} from './conversion';
import type {DensityUnit,GravelPriceBasis} from '../data/gravel';
import {gravelStockVolumeUnits,gravelStockWeightUnits} from '../data/gravel-stock-units';
export type GravelStockInput={mode:'weight';amount:number;unit:string}|{mode:'coverage';stock:{kind:'volume'|'weight';amount:number;unit:string};depth:number;depthUnit:string};
export interface GravelStockOptions{basis:'loose'|'compacted';moisture:'as-supplied'|'dry'|'wet';density?:number;densityUnit:DensityUnit;allowancePercent:number;unitPrice?:number;priceBasis:GravelPriceBasis;}
export const defaultGravelStockOptions:GravelStockOptions={basis:'loose',moisture:'as-supplied',densityUnit:'kg-m3',allowancePercent:0,priceBasis:'yd3'};
function positive(n:number,label:string){if(!Number.isFinite(n)||n<=0)throw new Error(`${label}: enter a positive finite number.`);return decimal(n);}
function factor(category:string,id:string){const unit=getCategory(category).units.find(u=>u.id===id);if(!unit)throw new Error('Choose a supported measurement unit.');return decimal(unit.factor);}
const thousand=decimal(1000),pound=factor('weight','lb'),shortTon=multiply(decimal(2000),pound);
const volumeFactor=(id:string)=>divide(factor('volume',id),thousand);
function weightFactor(id:string){if(!gravelStockWeightUnits.some(u=>u.id===id))throw new Error('Choose US short tons, metric tonnes, pounds or kilograms.');return id==='short-ton'?shortTon:id==='tonne'?thousand:factor('weight',id);}
function represented(value:Fraction,label:string,zero=false){const n=fractionNumber(value);if(!Number.isFinite(n)||(zero?n<0:n<=0)||(value.n>0n&&n===0))throw new Error(`${label} is outside the calculator's numeric range.`);return n;}
export function calculateGravelStock(input:GravelStockInput,options:GravelStockOptions=defaultGravelStockOptions){
 if(!['loose','compacted'].includes(options.basis)||!['as-supplied','dry','wet'].includes(options.moisture))throw new Error('Choose the material state and moisture basis.');
 if(!['kg-m3','lb-ft3','short-ton-yd3'].includes(options.densityUnit))throw new Error('Choose a supported density unit.');
 if(!Number.isFinite(options.allowancePercent)||options.allowancePercent<0||options.allowancePercent>100)throw new Error('Purchasing allowance must be between 0% and 100%.');
 if(!['yd3','short-ton','tonne'].includes(options.priceBasis))throw new Error('Choose a supported material quote unit.');
 if(options.unitPrice!==undefined&&(!Number.isFinite(options.unitPrice)||options.unitPrice<0))throw new Error('Enter a nonnegative material price or leave it blank.');
 const coverage=input.mode==='coverage';if(coverage&&(options.allowancePercent!==0||options.unitPrice!==undefined))throw new Error('Existing-stock coverage has no purchasing allowance or quote.');
 let density:Fraction|undefined;
 if(options.density!==undefined){const d=positive(options.density,'Matching bulk density');density=options.densityUnit==='kg-m3'?d:options.densityUnit==='lb-ft3'?divide(multiply(d,pound),volumeFactor('ft3')):divide(multiply(d,shortTon),volumeFactor('yd3'));}
 let net:Fraction,sourceMass:Fraction|undefined;
 if(coverage&&input.stock.kind==='volume'){
  if(!gravelStockVolumeUnits.some(u=>u.id===input.stock.unit))throw new Error('Choose cubic yards, cubic feet or cubic meters.');
  net=multiply(positive(input.stock.amount,'Available volume'),volumeFactor(input.stock.unit));
 }else if(input.mode==='weight'||(coverage&&input.stock.kind==='weight')){
  if(!density)throw new Error('Enter matching supplier bulk density to convert weight to volume.');
  sourceMass=multiply(positive(input.mode==='weight'?input.amount:input.stock.amount,'Known weight'),weightFactor(input.mode==='weight'?input.unit:input.stock.unit));net=divide(sourceMass,density);
 }else throw new Error('Choose known weight or available volume/weight coverage.');
 const allowance=divide(add(decimal(100),decimal(options.allowancePercent)),decimal(100));const volume=multiply(net,allowance);const mass=sourceMass?multiply(sourceMass,allowance):density?multiply(volume,density):undefined;
 const netM3=represented(net,'Net volume'),volumeM3=represented(volume,'Adjusted volume'),cubicYards=represented(divide(volume,volumeFactor('yd3')),'Cubic yards'),cubicFeet=represented(divide(volume,volumeFactor('ft3')),'Cubic feet');
 const densityKgM3=density?represented(density,'Density'):null,kilograms=mass?represented(mass,'Weight'):null,pounds=mass?represented(divide(mass,pound),'Pounds'):null,shortTons=mass?represented(divide(mass,shortTon),'US short tons'):null,tonnes=mass?represented(divide(mass,thousand),'Metric tonnes'):null;
 const area=coverage?divide(net,lengthFraction(represented(positive(input.depth,'Layer depth'),'Layer depth'),input.depthUnit)):undefined;
 const coverageM2=area?represented(area,'Coverage area'):null,coverageFt2=area?represented(divide(area,factor('area','ft2')),'Coverage in square feet'):null;
 let cost:number|null=null;if(options.unitPrice!==undefined){const quantity=options.priceBasis==='yd3'?divide(volume,volumeFactor('yd3')):mass?divide(mass,options.priceBasis==='short-ton'?shortTon:thousand):undefined;if(!quantity)throw new Error('Enter density before using a weight-based quote.');cost=represented(multiply(quantity,decimal(options.unitPrice)),'Material cost',true);}
 return{netM3,volumeM3,cubicYards,cubicFeet,densityKgM3,kilograms,pounds,shortTons,tonnes,coverageM2,coverageFt2,cost};
}
export function gravelStockDetails(input:GravelStockInput,options:GravelStockOptions,answer:ReturnType<typeof calculateGravelStock>){
 const fmt=(n:number)=>formatResult(n,6);const rows:{label:string;value:string}[]=[];
 const unit=(id:string)=>({'short-ton':'US short tons',tonne:'metric tonnes',yd3:'yd³',ft3:'ft³',m3:'m³',lb:'lb',kg:'kg',inch:'in'}[id]??id);
 const densityUnit=options.densityUnit==='kg-m3'?'kg/m³':options.densityUnit==='lb-ft3'?'lb/ft³':'US short tons/yd³';
 const weight=input.mode==='weight'||input.stock.kind==='weight';const amount=input.mode==='weight'?input.amount:input.stock.amount;const sourceUnit=input.mode==='weight'?input.unit:input.stock.unit;
 rows.push({label:weight?'Volume from known weight':'Available stock volume',value:weight?`${amount} ${unit(sourceUnit)} ÷ matching density ${options.density} ${densityUnit}, after compatible-unit conversion, ≈ ${fmt(answer.netM3)} m³.`:`${amount} ${unit(sourceUnit)} ≈ ${fmt(answer.netM3)} m³.`});
 rows.push({label:'Material state',value:`${options.basis}; ${options.moisture} moisture. No automatic compaction or loss factor.`});
 if(answer.densityKgM3!==null)rows.push({label:'Matching bulk density',value:`${options.density} ${densityUnit} ≈ ${fmt(answer.densityKgM3)} kg/m³.`});
 if(input.mode==='coverage')rows.push({label:'Area covered',value:`${fmt(answer.netM3)} m³ ÷ (${input.depth} ${unit(input.depthUnit)}), after compatible-unit conversion, ≈ ${fmt(answer.coverageM2!)} m² ≈ ${fmt(answer.coverageFt2!)} ft². No purchasing allowance or quote applied.`});
 else{
  rows.push({label:'Purchasing allowance',value:`${fmt(answer.netM3)} m³ × (1 + ${options.allowancePercent} ÷ 100) ≈ ${fmt(answer.volumeM3)} m³.`});
  rows.push({label:'Order weight',value:`${fmt(answer.kilograms!)} kg · ${fmt(answer.pounds!)} lb · ${fmt(answer.shortTons!)} US short tons · ${fmt(answer.tonnes!)} metric tonnes. A US short ton is 2,000 lb; a metric tonne is 1,000 kg.`});
  const quantity=options.priceBasis==='yd3'?answer.cubicYards:options.priceBasis==='short-ton'?answer.shortTons!:answer.tonnes!;
  rows.push({label:'Material quote',value:answer.cost===null?'Not quoted; an empty price is different from zero.':`${fmt(quantity)} ${unit(options.priceBasis)} × ${options.unitPrice} USD/${unit(options.priceBasis)} ≈ ${answer.cost.toLocaleString('en-US',{style:'currency',currency:'USD'})} material only.`});
 }
 return rows;
}
