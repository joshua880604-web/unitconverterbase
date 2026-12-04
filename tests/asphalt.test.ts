import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculateAsphalt,defaultAsphaltSection as section,defaultAsphaltOptions as options,type AsphaltSection,type AsphaltOptions} from '../src/lib/asphalt';
import {densityFromKgM3,densityToKgM3} from '../src/lib/gravel';
import {asphaltTool} from '../src/data/asphalt';
import {pageIntents} from '../src/data/search-intents';
const close=(actual:number,expected:number)=>assert.ok(Math.abs(actual-expected)<=Math.max(1,Math.abs(expected))*1e-12,`${actual} != ${expected}`);
test('asphalt dimensions produce known compacted volume and explicitly distinct ton units',()=>{
  const r=calculateAsphalt([section]);close(r.measuredCubicFeet,120);close(r.pounds,17400);close(r.shortTons,8.7);close(r.tonnes,7.892507238);close(r.kilograms,7892.507238);close(r.cubicYards,120/27);assert.equal(r.cost,null);assert.equal(r.addedShortTons,0);
});
test('known area and mixed dimensions give the same quantity',()=>{
  const known:AsphaltSection={mode:'area-depth',area:44.5934592,areaUnit:'m2',depth:76.2,depthUnit:'mm',quantity:1};
  close(calculateAsphalt([known]).shortTons,8.7);
  close(calculateAsphalt([{...section,length:12.192,width:3.6576,unit:'m',depth:7.62,depthUnit:'cm'}]).shortTons,8.7);
});
test('multiple sections and quantity are combined before allowance',()=>{
  const r=calculateAsphalt([{...section,quantity:2},{...section,depth:6}],{...options,allowancePercent:10});
  close(r.measuredCubicFeet,480);close(r.volumeCubicFeet,528);close(r.measuredShortTons,34.8);close(r.addedShortTons,3.48);close(r.shortTons,38.28);assert.equal(r.lines.length,2);
});
test('density units are equivalent and change mass without changing volume',()=>{
  const densityKgM3=densityToKgM3(145,'lb-ft3');
  for(const densityUnit of ['kg-m3','lb-ft3','short-ton-yd3'] as const){
    const r=calculateAsphalt([section],{...options,density:densityFromKgM3(densityKgM3,densityUnit),densityUnit});close(r.shortTons,8.7);close(r.volumeCubicFeet,120);
  }
  close(calculateAsphalt([section],{...options,density:290}).shortTons,17.4);
});
test('material quotes use the matching full mass including allowance',()=>{
  const us=calculateAsphalt([section],{...options,allowancePercent:5,unitPrice:100});close(us.cost!,913.5);
  const metric=calculateAsphalt([section],{...options,unitPrice:100,priceBasis:'tonne'});close(metric.cost!,789.2507238);
  assert.equal(calculateAsphalt([section],{...options,unitPrice:0}).cost,0);
});
test('metric example has one allowance and no automatic compaction factor',()=>{
  const example=asphaltTool.cases[1];const r=calculateAsphalt(example.sections,example.options);
  close(r.volumeM3,8.4);close(r.tonnes,20.16);close(r.cost!,1814.4);close(r.measuredShortTons*0.90718474,19.2);
});
test('zero, negative, missing or nonfinite active measurements are rejected',()=>{
  for(const value of [0,-1,NaN,Infinity,-Infinity]){
    for(const key of ['length','width','depth'] as const)assert.throws(()=>calculateAsphalt([{...section,[key]:value}]));
    assert.throws(()=>calculateAsphalt([{mode:'area-depth',area:value,areaUnit:'ft2',depth:3,depthUnit:'inch',quantity:1}]));
  }
  assert.throws(()=>calculateAsphalt([{...section,length:undefined}]));
});
test('inactive geometry fields are ignored',()=>{
  close(calculateAsphalt([{...section,area:NaN,areaUnit:'bad'}]).shortTons,8.7);
  close(calculateAsphalt([{...section,mode:'area-depth',area:480,areaUnit:'ft2',length:NaN,width:NaN,unit:'bad'}]).shortTons,8.7);
});
test('quantities, row limits, modes and unit IDs are validated',()=>{
  for(const quantity of [0,1.5,-1,Number.MAX_SAFE_INTEGER+1,NaN])assert.throws(()=>calculateAsphalt([{...section,quantity}]));
  assert.throws(()=>calculateAsphalt([]));assert.throws(()=>calculateAsphalt(Array(21).fill(section)));
  close(calculateAsphalt(Array(20).fill(section)).shortTons,174);
  for(const key of ['unit','depthUnit'] as const)assert.throws(()=>calculateAsphalt([{...section,[key]:'bad'}]));
  assert.throws(()=>calculateAsphalt([{...section,mode:'cylinder'} as unknown as AsphaltSection]));
  assert.throws(()=>calculateAsphalt([{...section,mode:'area-depth',area:480,areaUnit:'bad'}]));
});
test('invalid densities, allowance, prices and quote units are rejected',()=>{
  for(const density of [0,-1,NaN,Infinity])assert.throws(()=>calculateAsphalt([section],{...options,density}));
  for(const allowancePercent of [-1,100.1,NaN,Infinity])assert.throws(()=>calculateAsphalt([section],{...options,allowancePercent}));
  for(const unitPrice of [-1,NaN,Infinity])assert.throws(()=>calculateAsphalt([section],{...options,unitPrice}));
  assert.throws(()=>calculateAsphalt([section],{...options,densityUnit:'bad'} as unknown as AsphaltOptions));
  assert.throws(()=>calculateAsphalt([section],{...options,priceBasis:'yd3'} as unknown as AsphaltOptions));
  close(calculateAsphalt([section],{...options,allowancePercent:100}).shortTons,17.4);
});
test('overflow and lost positive values never produce a usable zero estimate',()=>{
  assert.throws(()=>calculateAsphalt([{...section,length:1e308,width:1e308}]));
  assert.throws(()=>calculateAsphalt([{...section,length:1e-300,width:1e-300}]));
  assert.throws(()=>calculateAsphalt([section],{...options,density:1e308}));
  assert.throws(()=>calculateAsphalt([section],{...options,unitPrice:1e308}));
  assert.throws(()=>calculateAsphalt([{...section,length:1e-100,width:1e-100,depth:1e-100}],{...options,density:1e-100}));
});
test('static asphalt cases and tables share the live calculation engine',()=>{
  for(const example of asphaltTool.cases)assert.ok(calculateAsphalt(example.sections,example.options).shortTons>0);
  close(calculateAsphalt([asphaltTool.table[0].section]).shortTons,1000/12*145/2000);
  close(calculateAsphalt([asphaltTool.table[2].section]).shortTons,18.125);
  const before=JSON.stringify([section,options]);calculateAsphalt([section],options);assert.equal(JSON.stringify([section,options]),before);
});
test('asphalt tonnage and driveway aliases belong to the same tool page',()=>{
  for(const keyword of [asphaltTool.primaryKeyword,...asphaltTool.aliases,...asphaltTool.faqs.map(f=>f.question)]){
    const owners=pageIntents.filter(page=>[page.primaryKeyword,...page.supportingKeywords].includes(keyword));assert.deepEqual(owners.map(page=>page.url),['/construction/asphalt-calculator/']);
  }
});
