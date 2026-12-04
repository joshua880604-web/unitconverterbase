import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculateMillings,type MillingsInput,type MillingsOptions} from '../src/lib/millings';
import {describeMillings,millingsDetailsNote} from '../src/lib/millings-details';
import {millingsTool,millingsExampleOptions as options} from '../src/data/millings';
const rows=(input:MillingsInput,settings:MillingsOptions=options)=>describeMillings(input,settings,calculateMillings(input,settings));
const step=(input:MillingsInput,id:string,settings:MillingsOptions=options)=>rows(input,settings).find(row=>row.id===id)!;
test('section explanation includes repetition once and sums non-overlapping volumes',()=>{
 const input:MillingsInput={mode:'dimensions',sections:[{mode:'dimensions',length:12,width:10,unit:'ft',depth:4,depthUnit:'inch',quantity:1},{mode:'area-depth',area:120,areaUnit:'ft2',depth:2,depthUnit:'inch',quantity:2}]};
 assert.match(step(input,'section-1').value,/12 ft × 10 ft × 0.333333 ft × quantity 1 ≈ 40 ft³/);
 assert.match(step(input,'section-2').value,/120 ft² × 0.166667 ft × quantity 2 ≈ 40 ft³/);
 assert.match(step(input,'net-volume').value,/80 ft³ ≈ 2.265348 m³/);
});
test('volume input explains net mass before adding allowance and pricing full order',()=>{
 const input:MillingsInput={mode:'quantity',quantity:10,unit:'yd3'};const settings={...options,allowancePercent:10,unitPrice:25};
 assert.match(step(input,'net-volume',settings).value,/10 yd³/);assert.match(step(input,'net-mass',settings).value,/m³ × .*kg\/m³/);
 assert.match(step(input,'allowance',settings).value,/× \(1 \+ 10\/100\)/);assert.match(step(input,'quote',settings).label,/including allowance/);assert.match(step(input,'quote',settings).value,/15.4 US short tons × 25 USD\/US short ton ≈ \$385.00/);
});
test('weight input explains division by density instead of multiplying weight by density',()=>{
 const input:MillingsInput={mode:'quantity',quantity:1,unit:'short-ton'};
 assert.match(step(input,'net-mass').value,/1 US short tons ≈ 907.18474 kg/);
 assert.match(step(input,'net-volume').value,/907.18474 kg ÷ .*kg\/m³ ≈ 0.546111 m³/);
});
test('coverage details divide the fixed load for reserve and quote the entire load',()=>{
 const input:MillingsInput={mode:'coverage',mass:7,massUnit:'short-ton',depth:3,depthUnit:'inch'};const settings={...options,allowancePercent:10,unitPrice:25};
 assert.match(step(input,'usable-mass',settings).value,/6,350.29318 kg ÷ \(1 \+ 10\/100\)/);
 assert.match(step(input,'coverage',settings).value,/÷ 0.0762 m ≈ 45.606947 m² ≈ 490.909091 ft²/);
 assert.match(step(input,'quote',settings).label,/entire available load/);assert.match(step(input,'quote',settings).value,/7 US short tons × 25 USD\/US short ton ≈ \$175.00/);
});
test('US short ton and metric tonne definitions stay explicit in the explanation',()=>{
 const input:MillingsInput={mode:'quantity',quantity:1,unit:'tonne'};
 assert.match(step(input,'short-tons').value,/1,000 kg ÷ 907.18474 kg\/US short ton ≈ 1.102311 US short tons/);
 assert.match(step(input,'tonnes').value,/1,000 kg ÷ 1,000 kg\/metric tonne ≈ 1 metric tonnes/);
});
test('unquoted and explicitly zero quotes remain distinguishable, including volume state',()=>{
 const input:MillingsInput={mode:'quantity',quantity:5,unit:'yd3'};
 assert.match(step(input,'quote').value,/Not quoted/);
 const settings:MillingsOptions={...options,basis:'compacted',unitPrice:0,priceBasis:'yd3'};
 assert.match(step(input,'quote',settings).value,/5 yd³ × 0 USD\/yd³ ≈ \$0.00.*compacted state/);
});
test('tiny positive operands remain scientific rather than being displayed as zero',()=>{
 const input:MillingsInput={mode:'dimensions',sections:[{mode:'dimensions',length:1e-8,width:10,unit:'ft',depth:4,depthUnit:'inch',quantity:1}]};
 assert.match(step(input,'section-1').value,/1.000000e-8 ft/);
 assert.ok(rows(input).every(row=>!row.value.includes('NaN')&&!row.value.includes('Infinity')));
});
test('explanations do not mutate validated example data or computed answers',()=>{
 for(const example of millingsTool.cases){
  const answer=calculateMillings(example.input,example.options);const before=JSON.stringify([example,answer]);
  const explanation=describeMillings(example.input,example.options,answer);
  assert.equal(JSON.stringify([example,answer]),before);assert.equal(new Set(explanation.map(row=>row.id)).size,explanation.length);
  assert.match(millingsDetailsNote,/approximate.*full numeric values/);
 }
});
