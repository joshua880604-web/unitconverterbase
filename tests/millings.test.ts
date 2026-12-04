import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateMillings, millingsMassToKg, type MillingsInput, type MillingsOptions, type MillingsSection } from '../src/lib/millings';
import { millingsTool, millingsExampleOptions as options, millingsCoverageTable } from '../src/data/millings';
import { densityFromKgM3, densityToKgM3 } from '../src/lib/gravel';
import { pageIntents } from '../src/data/search-intents';
const close=(actual:number,expected:number)=>assert.ok(Math.abs(actual-expected)<=Math.max(1,Math.abs(expected))*2e-12,`${actual} != ${expected}`);
const section:MillingsSection={mode:'dimensions',length:12,width:10,unit:'ft',depth:4,depthUnit:'inch',quantity:1};
const known:MillingsInput={mode:'quantity',quantity:10,unit:'yd3'};
const coverage:MillingsInput={mode:'coverage',mass:7,massUnit:'short-ton',depth:3,depthUnit:'inch'};
test('millings dimensions produce volume and density-dependent weight',()=>{
 const r=calculateMillings({mode:'dimensions',sections:[section]},options);close(r.cubicFeet,40);close(r.cubicYards,40/27);close(r.shortTons,40/27*1.4);close(r.totalKg,r.shortTons*907.18474);assert.equal(r.cost,null);assert.equal(r.coverageM2,null);assert.equal(r.extraKg,0);
});
test('known area, metric dimensions and quantities agree with US geometry',()=>{
 const a=calculateMillings({mode:'dimensions',sections:[{...section,mode:'area-depth',area:11.1483648,areaUnit:'m2',depth:101.6,depthUnit:'mm'}]},options);
 const b=calculateMillings({mode:'dimensions',sections:[{...section,length:3.6576,width:3.048,unit:'m',depth:.1016,depthUnit:'m'}]},options);
 close(a.cubicFeet,40);close(b.cubicFeet,40);close(a.shortTons,b.shortTons);
 const multi=calculateMillings({mode:'dimensions',sections:[{...section,quantity:2},{...section,depth:8}]},{...options,allowancePercent:10});close(multi.cubicFeet,176);close(multi.netVolumeM3,160*.028316846592);assert.equal(multi.lineCubicFeet.length,2);
});
test('all supported volume units and mass units convert both directions',()=>{
 const volumes=[['yd3',5],['ft3',135],['m3',3.82277428992]] as const;
 for(const [unit,quantity] of volumes)close(calculateMillings({mode:'quantity',quantity,unit},options).shortTons,7);
 const masses=[['short-ton',7],['tonne',6.35029318],['lb',14000],['kg',6350.29318]] as const;
 for(const [unit,quantity] of masses)close(calculateMillings({mode:'quantity',quantity,unit},options).cubicYards,5);
});
test('US short tons and metric tonnes are explicitly different',()=>{
 close(millingsMassToKg(1,'short-ton'),907.18474);assert.equal(millingsMassToKg(1,'tonne'),1000);
 close(calculateMillings({mode:'quantity',quantity:1,unit:'short-ton'},options).tonnes,.90718474);
});
test('density units preserve the same material quantity',()=>{
 const kg=densityToKgM3(1.4,'short-ton-yd3');
 for(const densityUnit of ['kg-m3','lb-ft3','short-ton-yd3'] as const){
  const r=calculateMillings(known,{...options,density:densityFromKgM3(kg,densityUnit),densityUnit});close(r.shortTons,14);close(r.cubicYards,10);
 }
 close(calculateMillings(known,{...options,density:2.8}).shortTons,28);
});
test('loose and compacted are explicit labels with no automatic multiplier',()=>{
 const loose=calculateMillings(known,options);const compacted=calculateMillings(known,{...options,basis:'compacted'});assert.deepEqual(loose,compacted);
 assert.throws(()=>calculateMillings(known,{...options,basis:''} as unknown as MillingsOptions));
});
test('extra allowance is added once to net quantity and quote',()=>{
 const r=calculateMillings(known,{...options,allowancePercent:10,unitPrice:25});close(r.shortTons,15.4);close(r.cubicYards,11);close(r.cost!,385);close(r.netKg/907.18474,14);close(r.extraKg/907.18474,1.4);
});
test('coverage from fixed load uses thickness and matching density',()=>{
 const r=calculateMillings(coverage,options);close(r.coverageSquareFeet!,540);close(r.coverageM2!,50.1676416);close(r.shortTons,7);close(r.cubicYards,5);
 const metric=calculateMillings({mode:'coverage',mass:6350.29318,massUnit:'kg',depth:.0762,depthUnit:'m'},options);close(metric.coverageSquareFeet!,540);
});
test('coverage reserve reduces usable area and leaves entire load fixed',()=>{
 const r=calculateMillings(coverage,{...options,allowancePercent:10,unitPrice:25});close(r.coverageSquareFeet!,540/1.1);close(r.shortTons,7);close(r.cubicYards,5);close(r.extraKg+r.netKg,r.totalKg);close(r.cost!,175);
 const maximum=calculateMillings(coverage,{...options,allowancePercent:100});close(maximum.coverageSquareFeet!,270);close(maximum.shortTons,7);
});
test('coverage and planned-area allowance are inverse calculations',()=>{
 const r=calculateMillings(coverage,{...options,allowancePercent:10});
 const order=calculateMillings({mode:'dimensions',sections:[{...section,mode:'area-depth',area:r.coverageSquareFeet!,areaUnit:'ft2',depth:3}]},{...options,allowancePercent:10});close(order.shortTons,7);
});
test('all quote bases use full total quantity rather than a rounded display',()=>{
 const r=calculateMillings(known,options);
 for(const [priceBasis,quantity] of [['short-ton',r.shortTons],['tonne',r.tonnes],['yd3',r.cubicYards],['m3',r.totalVolumeM3]] as const){
  close(calculateMillings(known,{...options,priceBasis,unitPrice:12.345}).cost!,quantity*12.345);
 }
 assert.equal(calculateMillings(known,{...options,unitPrice:0}).cost,0);
});
test('positive finite active values are required in every mode',()=>{
 for(const value of [0,-1,NaN,Infinity]){
  assert.throws(()=>calculateMillings({...known,quantity:value},options));
  assert.throws(()=>calculateMillings({...coverage,mass:value},options));
  assert.throws(()=>calculateMillings({...coverage,depth:value},options));
  for(const field of ['length','width','depth'] as const)assert.throws(()=>calculateMillings({mode:'dimensions',sections:[{...section,[field]:value}]},options));
  assert.throws(()=>calculateMillings({mode:'dimensions',sections:[{...section,mode:'area-depth',area:value,areaUnit:'ft2'}]},options));
 }
});
test('mode, unit, row and whole-quantity limits are validated',()=>{
 assert.throws(()=>calculateMillings({mode:'bad'} as unknown as MillingsInput,options));
 assert.throws(()=>calculateMillings({...known,unit:'bad'} as unknown as MillingsInput,options));
 assert.throws(()=>calculateMillings({...coverage,massUnit:'bad'} as unknown as MillingsInput,options));
 assert.throws(()=>calculateMillings({...coverage,depthUnit:'bad'},options));
 assert.throws(()=>calculateMillings({mode:'dimensions',sections:[]},options));
 assert.throws(()=>calculateMillings({mode:'dimensions',sections:Array(21).fill(section)},options));
 close(calculateMillings({mode:'dimensions',sections:Array(20).fill(section)},options).cubicFeet,800);
 for(const quantity of [0,-1,1.5,Number.MAX_SAFE_INTEGER+1])assert.throws(()=>calculateMillings({mode:'dimensions',sections:[{...section,quantity}]},options));
 assert.throws(()=>calculateMillings({mode:'dimensions',sections:[{...section,mode:'wall'} as unknown as MillingsSection]},options));
 for(const key of ['unit','depthUnit'])assert.throws(()=>calculateMillings({mode:'dimensions',sections:[{...section,[key]:'bad'}]},options));
});
test('inactive dimensions do not block a valid known-area estimate',()=>{
 const r=calculateMillings({mode:'dimensions',sections:[{...section,mode:'area-depth',area:120,areaUnit:'ft2',length:NaN,width:NaN,unit:'bad'}]},options);close(r.cubicFeet,40);
});
test('invalid density, allowances and quotes cannot create a result',()=>{
 for(const density of [0,-1,NaN,Infinity])assert.throws(()=>calculateMillings(known,{...options,density}));
 for(const allowancePercent of [-1,101,NaN,Infinity,1e-20])assert.throws(()=>calculateMillings(known,{...options,allowancePercent}));
 for(const unitPrice of [-1,NaN,Infinity])assert.throws(()=>calculateMillings(known,{...options,unitPrice}));
 assert.throws(()=>calculateMillings(known,{...options,densityUnit:'bad'} as unknown as MillingsOptions));
 assert.throws(()=>calculateMillings(known,{...options,priceBasis:'lb'} as unknown as MillingsOptions));
});
test('overflow and lost positive quantities are rejected',()=>{
 assert.throws(()=>calculateMillings({...known,quantity:1e308},options));
 assert.throws(()=>calculateMillings({...coverage,mass:1e308},options));
 assert.throws(()=>calculateMillings({...coverage,depth:1e-308,depthUnit:'mm'},options));
 assert.throws(()=>calculateMillings(known,{...options,density:1e308}));
 assert.throws(()=>calculateMillings(known,{...options,unitPrice:1e308}));
 assert.throws(()=>calculateMillings({mode:'quantity',quantity:1e-300,unit:'m3'},{...options,density:1e-300,densityUnit:'kg-m3'}));
});
test('static examples and coverage reference use the live engine without mutating inputs',()=>{
 for(const example of millingsTool.cases){const before=JSON.stringify(example);assert.ok(calculateMillings(example.input,example.options).shortTons>0);assert.equal(JSON.stringify(example),before);}
 for(const depth of millingsCoverageTable)close(calculateMillings({...coverage,mass:1,depth},options).coverageSquareFeet!,27/1.4*12/depth);
});
test('one Millings URL owns all explicit synonyms and FAQs without duplicating hot-mix intent',()=>{
 for(const keyword of [millingsTool.primaryKeyword,...millingsTool.aliases,...millingsTool.faqs.map(faq=>faq.question)]){
  assert.deepEqual(pageIntents.filter(page=>[page.primaryKeyword,...page.supportingKeywords].includes(keyword)).map(page=>page.url),['/construction/asphalt-millings-calculator/']);
 }
 assert.equal(pageIntents.find(page=>page.primaryKeyword==='asphalt calculator')?.url,'/construction/asphalt-calculator/');
});
