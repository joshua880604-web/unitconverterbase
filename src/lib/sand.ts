import { getCategory } from '../data/units';
import { areaInputUnits } from '../data/geometry-units';
import { sandVolumeUnits, sandBagVolumeUnits, sandBagWeightUnits, sandWeightUnits } from '../data/sand-units';
import type { DensityUnit } from '../data/gravel';
import { lengthFraction } from './geometry-fractions';
import { add, decimal, divide, fraction, fractionNumber, multiply, type Fraction } from './decimal-fraction';
import type { VolumeSection } from './geometry';
export type SandSection = VolumeSection & {mode:'dimensions'|'area-depth'};
export type SandStock = {kind:'volume'|'weight';amount:number;unit:string};
export type SandInput = {mode:'dimensions';sections:SandSection[]} | {mode:'volume';volume:number;unit:string}
 | {mode:'weight';weight:number;unit:string}
 | {mode:'coverage';stock:SandStock;depth:number;depthUnit:string};
export interface SandOptions {
  basis:'loose'|'compacted';
  moisture:'as-supplied'|'dry'|'wet';
  allowancePercent:number;
  density?:number;
  densityUnit:DensityUnit;
  packaging?:{kind:'volume'|'weight';amount:number;unit:string};
  unitPrice?:number;
  priceBasis:'yd3'|'m3'|'short-ton'|'tonne'|'bag';
}
export const defaultSandOptions:SandOptions={basis:'loose',moisture:'as-supplied',allowancePercent:0,densityUnit:'kg-m3',priceBasis:'yd3'};
function positive(value:number,label:string){
  if(!Number.isFinite(value)||value<=0)throw new Error(`${label} must be a positive finite number.`);
  return value;
}
function represented(value:Fraction,label:string,zero=false){
  const result=fractionNumber(value);
  if(!Number.isFinite(result)||(zero?result<0:result<=0)||(value.n>0n&&result===0))throw new Error(`${label} is outside the calculator's numeric range.`);
  return result;
}
function factor(category:string,id:string){
  const unit=getCategory(category).units.find(unit=>unit.id===id);
  if(!unit)throw new Error('Choose a supported measurement unit.');
  return decimal(unit.factor);
}
const thousand=decimal(1000);
const shortTon=multiply(decimal(2000),factor('weight','lb'));
function volumeFactor(unit:string){return divide(factor('volume',unit),thousand);}
function weightFactor(unit:string){
  if(!sandWeightUnits.some(item=>item.id===unit))throw new Error('Choose US short tons, metric tonnes, pounds or kilograms.');
  return unit==='short-ton'?shortTon:unit==='tonne'?thousand:factor('weight',unit);
}
function densityFraction(value:number,unit:DensityUnit){
  positive(value,'Bulk density');
  switch(unit){
    case 'kg-m3':return decimal(value);
    case 'lb-ft3':return divide(multiply(decimal(value),factor('weight','lb')),volumeFactor('ft3'));
    case 'short-ton-yd3':return divide(multiply(decimal(value),shortTon),volumeFactor('yd3'));
    default:throw new Error('Choose a supported bulk-density unit.');
  }
}
/** Exact decimal arithmetic is used through the single whole-bag ceiling. */
export function calculateSand(input:SandInput,options:SandOptions=defaultSandOptions){
  if(!['loose','compacted'].includes(options.basis))throw new Error('Choose loose or compacted measurements.');
  if(!['as-supplied','dry','wet'].includes(options.moisture))throw new Error('Choose the moisture basis of the entered density.');
  if(!['kg-m3','lb-ft3','short-ton-yd3'].includes(options.densityUnit))throw new Error('Choose a supported density unit.');
  if(!Number.isFinite(options.allowancePercent)||options.allowancePercent<0||options.allowancePercent>100)throw new Error('Extra material allowance must be between 0% and 100%.');
  if(!['yd3','m3','short-ton','tonne','bag'].includes(options.priceBasis))throw new Error('Choose a supported quote unit.');
  if(options.unitPrice!==undefined&&(!Number.isFinite(options.unitPrice)||options.unitPrice<0))throw new Error('Enter a nonnegative material price, or leave it blank.');
  const coverage=input.mode==='coverage';
  if(coverage&&(options.allowancePercent!==0||options.packaging!==undefined||options.unitPrice!==undefined))throw new Error('Coverage uses existing stock only: no purchasing allowance, bag order or material quote.');
  const density=options.density===undefined?undefined:densityFraction(options.density,options.densityUnit);
  let net=fraction(0n);let sourceMass:Fraction|undefined;const linesM3:number[]=[];
  if(input.mode==='dimensions'){
    if(!input.sections.length||input.sections.length>20)throw new Error('Enter between 1 and 20 sand sections.');
    for(const section of input.sections){
      if(!Number.isSafeInteger(section.quantity)||section.quantity<1)throw new Error('Section quantity must be a positive whole number.');
      const depth=lengthFraction(positive(section.depth,'Layer depth'),section.depthUnit);
      let area:Fraction;
      if(section.mode==='dimensions')area=multiply(lengthFraction(positive(section.length!,'Length'),section.unit),lengthFraction(positive(section.width!,'Width'),section.unit));
      else if(section.mode==='area-depth'){
        if(!areaInputUnits.some(unit=>unit.id===section.areaUnit))throw new Error('Choose square feet or square meters for area.');
        area=multiply(decimal(positive(section.area!,'Area')),factor('area',section.areaUnit!));
      }else throw new Error('Choose dimensions or known area for each section.');
      const volume=multiply(multiply(area,depth),decimal(section.quantity));
      linesM3.push(represented(volume,'Section volume'));net=add(net,volume);
    }
  }else if(input.mode==='volume'){
    if(!sandVolumeUnits.some(unit=>unit.id===input.unit))throw new Error('Choose cubic yards, cubic feet or cubic meters.');
    net=multiply(decimal(positive(input.volume,'Known volume')),volumeFactor(input.unit));
  }else if(input.mode==='weight'||input.mode==='coverage'){
    if(input.mode==='coverage'&&input.stock.kind==='volume'){
      if(!sandVolumeUnits.some(unit=>unit.id===input.stock.unit))throw new Error('Choose cubic yards, cubic feet or cubic meters.');
      net=multiply(decimal(positive(input.stock.amount,'Available volume')),volumeFactor(input.stock.unit));
    }else{
      if(input.mode==='coverage'&&input.stock.kind!=='weight')throw new Error('Choose available volume or weight.');
      if(!density)throw new Error('Enter matching bulk density to convert known weight to volume.');
      sourceMass=multiply(decimal(positive(input.mode==='weight'?input.weight:input.stock.amount,'Known weight')),weightFactor(input.mode==='weight'?input.unit:input.stock.unit));
      net=divide(sourceMass,density);
    }
  }else throw new Error('Choose dimensions, known volume, known weight or coverage.');
  const required=multiply(net,divide(add(decimal(100),decimal(options.allowancePercent)),decimal(100)));
  const netM3=represented(net,'Measured volume');const requiredM3=represented(required,'Volume including allowance');
  const cubicYards=represented(divide(required,volumeFactor('yd3')),'Cubic yards');
  const cubicFeet=represented(divide(required,volumeFactor('ft3')),'Cubic feet');
  let mass:Fraction|undefined;let densityKgM3:number|null=null;
  if(density){densityKgM3=represented(density,'Density');mass=sourceMass?multiply(sourceMass,divide(add(decimal(100),decimal(options.allowancePercent)),decimal(100))):multiply(required,density);}
  const kilograms=mass?represented(mass,'Sand weight'):null;
  const pounds=mass?represented(divide(mass,factor('weight','lb')),'Pounds'):null;
  const shortTons=mass?represented(divide(mass,shortTon),'US short tons'):null;
  const tonnes=mass?represented(divide(mass,thousand),'Metric tonnes'):null;
  let bags:number|null=null;let unroundedBags:number|null=null;let partialBag:boolean|null=null;
  if(options.packaging){
    const pack=options.packaging;positive(pack.amount,'Usable quantity per bag');let ratio:Fraction;
    if(pack.kind==='volume'){
      if(!sandBagVolumeUnits.some(unit=>unit.id===pack.unit))throw new Error('Choose cubic feet, liters or cubic meters per bag.');
      ratio=divide(required,multiply(decimal(pack.amount),volumeFactor(pack.unit)));
    }else if(pack.kind==='weight'){
      if(!sandBagWeightUnits.some(unit=>unit.id===pack.unit))throw new Error('Choose pounds or kilograms per bag.');
      if(!mass)throw new Error('Enter matching sand density to calculate bags sold by weight.');
      ratio=divide(mass,multiply(decimal(pack.amount),factor('weight',pack.unit)));
    }else throw new Error('Choose bulk, volume bags or weight bags.');
    partialBag=ratio.n%ratio.d!==0n;
    const ceiling=ratio.n/ratio.d+(partialBag?1n:0n);
    if(ceiling>BigInt(Number.MAX_SAFE_INTEGER))throw new Error('The required bag count is too large to represent safely.');
    bags=Number(ceiling);unroundedBags=represented(ratio,'Unrounded bag equivalent');
  }
  let cost:number|null=null;
  if(options.unitPrice!==undefined){
    let quantity:Fraction;
    if(options.priceBasis==='yd3')quantity=divide(required,volumeFactor('yd3'));
    else if(options.priceBasis==='m3')quantity=required;
    else if(options.priceBasis==='bag'){
      if(bags===null)throw new Error('Choose bag packaging and its usable quantity before pricing per bag.');
      quantity=decimal(bags);
    }else{
      if(!mass)throw new Error('Enter matching sand density before using a weight-based quote.');
      quantity=divide(mass,options.priceBasis==='short-ton'?shortTon:thousand);
    }
    cost=represented(multiply(quantity,decimal(options.unitPrice)),'Material cost',true);
  }
  const area=coverage?divide(net,lengthFraction(positive(input.depth,'Layer depth'),input.depthUnit)):undefined;
  const coverageM2=area?represented(area,'Coverage area'):null;
  const coverageFt2=area?represented(divide(area,factor('area','ft2')),'Coverage in square feet'):null;
  return {netM3,requiredM3,cubicYards,cubicFeet,linesM3,densityKgM3,kilograms,pounds,shortTons,tonnes,bags,unroundedBags,partialBag,cost,coverageM2,coverageFt2};
}
