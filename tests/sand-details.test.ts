import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculateSand,defaultSandOptions as options,type SandInput,type SandOptions} from '../src/lib/sand';
import {describeSand,sandDetailsNote} from '../src/lib/sand-details';
import {sandTool} from '../src/data/sand';
const rows=(input:SandInput,settings:SandOptions=options)=>describeSand(input,settings,calculateSand(input,settings));
const step=(input:SandInput,id:string,settings:SandOptions=options)=>rows(input,settings).find(row=>row.id===id)!;
test('Sand details describe measured sections and repetition before allowance',()=>{
 const input:SandInput={mode:'dimensions',sections:[{mode:'dimensions',length:12,width:10,unit:'ft',depth:2,depthUnit:'inch',quantity:2}]};
 assert.match(step(input,'section-1').value,/12 ft × 10 ft × 2 in × quantity 2/);assert.match(step(input,'net-volume').value,/1.132674 m³/);assert.match(step(input,'allowance',{...options,allowancePercent:10}).value,/× \(1 \+ 10\/100\)/);
});
test('volume-only details neither invent mass nor require density for a volume quote',()=>{
 const input:SandInput={mode:'volume',volume:1,unit:'yd3'};
 assert.match(step(input,'density').value,/No density entered/);assert.equal(rows(input).find(row=>row.id==='mass'),undefined);
 assert.match(step(input,'bag-ceiling').value,/No bag count selected/);assert.match(step(input,'quote',{...options,unitPrice:50}).value,/1 yd³ × 50 USD\/yd³ ≈ \$50.00/);
});
test('exact whole-bag boundary is explained without adding a bag',()=>{
 const input:SandInput={mode:'volume',volume:.3,unit:'m3'};const settings={...options,packaging:{kind:'volume' as const,amount:.1,unit:'m3'}};const answer=calculateSand(input,settings);
 assert.equal(answer.bags,3);assert.equal(answer.partialBag,false);assert.match(step(input,'bag-ceiling',settings).value,/whole number: 3 bags. No additional bag/);
});
test('a display-rounded integer cannot hide an exact partial bag',()=>{
 const input:SandInput={mode:'volume',volume:.30000000000000004,unit:'m3'};const settings={...options,packaging:{kind:'volume' as const,amount:.1,unit:'m3'}};const answer=calculateSand(input,settings);
 assert.equal(answer.bags,4);assert.equal(answer.partialBag,true);assert.match(step(input,'bag-equivalent',settings).value,/≈ 3 bag equivalents.*displayed quotient is rounded/);assert.match(step(input,'bag-ceiling',settings).value,/greater than 3 and less than 4 bags.*4 whole bags/);
});
test('weight-bag details explain density, mass and the exact bag quote',()=>{
 const example=sandTool.cases[1];const details=rows(example.input,example.options);const get=(id:string)=>details.find(row=>row.id===id)!;
 assert.match(get('density').label,/loose; dry moisture/);assert.match(get('mass').value,/2.1 m³ × 1,600 kg\/m³ ≈ 3,360 kg/);assert.match(get('bag-equivalent').value,/3,360 kg ÷ \(40 kg per bag\)/);assert.match(get('bag-ceiling').value,/whole number: 84 bags/);assert.match(get('quote').value,/84 whole bag × 5 USD\/whole bag ≈ \$420.00/);
 assert.match(get('short-tons').value,/907.18474 kg\/US short ton/);assert.match(get('tonnes').value,/1,000 kg\/metric tonne/);
});
test('bag quote uses whole purchases while bulk quote uses full adjusted volume',()=>{
 const input:SandInput={mode:'volume',volume:1,unit:'m3'};const settings:SandOptions={...options,allowancePercent:5,packaging:{kind:'volume',amount:.4,unit:'m3'},unitPrice:5,priceBasis:'bag'};
 assert.match(step(input,'quote',settings).value,/3 whole bag × 5.*\$15.00/);assert.match(step(input,'quote',{...settings,priceBasis:'m3'}).value,/1.05 m³ × 5.*\$5.25/);
});
test('zero and missing price have different explanations and volume quotes retain basis',()=>{
 const input:SandInput={mode:'volume',volume:1,unit:'m3'};assert.match(step(input,'quote').value,/Not quoted/);assert.match(step(input,'quote',{...options,basis:'compacted',unitPrice:0,priceBasis:'m3'}).value,/\$0.00.*compacted material state/);
});
test('explanation cannot overflow normalized operands of an otherwise valid exact estimate',()=>{
 const fixtures:SandInput[]=[{mode:'dimensions',sections:[{mode:'dimensions',length:1e308,width:1e-300,unit:'m',depth:1e-8,depthUnit:'m',quantity:1}]},{mode:'volume',volume:1e306,unit:'m3'}];
 for(const input of fixtures){const settings:SandOptions=input.mode==='volume'?{...options,packaging:{kind:'volume',amount:1e308,unit:'l'}}:options;const detail=rows(input,settings);assert.ok(detail.every(row=>!row.value.includes('Infinity')&&!row.value.includes('NaN')));}
});
test('detail generation leaves input and result data unchanged with stable step IDs',()=>{
 for(const example of sandTool.cases){const answer=calculateSand(example.input,example.options);const before=JSON.stringify([example,answer]);const details=describeSand(example.input,example.options,answer);assert.equal(JSON.stringify([example,answer]),before);assert.equal(new Set(details.map(row=>row.id)).size,details.length);assert.match(sandDetailsNote,/Exact decimal inputs determine the whole-bag ceiling/);}
});
