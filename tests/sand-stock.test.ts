import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculateSand,defaultSandOptions as defaults,type SandInput,type SandOptions} from '../src/lib/sand';
import {describeSand} from '../src/lib/sand-details';
import {sandTool} from '../src/data/sand';
const density:SandOptions={...defaults,density:100,densityUnit:'lb-ft3'};
const stock:Extract<SandInput,{mode:'coverage'}>={mode:'coverage',stock:{kind:'volume',amount:1,unit:'yd3'},depth:2,depthUnit:'inch'};
const close=(actual:number,expected:number)=>assert.ok(Math.abs(actual-expected)<=Math.max(1,Math.abs(expected))*1e-12,`${actual} != ${expected}`);
test('a cubic yard covers 162 square feet at two inches without density',()=>{
 const r=calculateSand(stock);assert.equal(r.coverageFt2,162);assert.equal(r.coverageM2,15.05029248);assert.equal(r.kilograms,null);assert.equal(r.bags,null);assert.equal(r.cost,null);assert.equal(r.netM3,r.requiredM3);
});
test('coverage decreases inversely with depth and scales with stock',()=>{
 assert.equal(calculateSand({...stock,depth:4}).coverageFt2,81);assert.equal(calculateSand({...stock,stock:{...stock.stock,amount:2}}).coverageFt2,324);
});
test('coverage uses exact compatible volume and depth factors',()=>{
 for(const [amount,unit] of [[1,'yd3'],[27,'ft3'],[.764554857984,'m3']] as const)for(const [depth,depthUnit] of [[2,'inch'],[50.8,'mm'],[5.08,'cm'],[.0508,'m']] as const)assert.equal(calculateSand({...stock,stock:{kind:'volume',amount,unit},depth,depthUnit}).coverageFt2,162);
});
test('weight-based coverage requires density and distinguishes short tons from tonnes',()=>{
 const input:SandInput={...stock,stock:{kind:'weight',amount:1,unit:'short-ton'}};
 assert.throws(()=>calculateSand(input),/density/);assert.equal(calculateSand(input,density).coverageFt2,120);
 close(calculateSand({...input,stock:{kind:'weight',amount:1,unit:'tonne'}},density).coverageFt2!,1000/.45359237/100*6);
});
test('all four known mass units preserve the same source quantity',()=>{
 for(const [weight,unit] of [[1,'short-ton'],[.90718474,'tonne'],[2000,'lb'],[907.18474,'kg']] as const){const r=calculateSand({mode:'weight',weight,unit},density);assert.equal(r.pounds,2000);assert.equal(r.cubicFeet,20);close(r.cubicYards,20/27);assert.equal(r.coverageM2,null);}
});
test('known mass round trip does not use a rounded intermediate volume for bags',()=>{
 const r=calculateSand({mode:'weight',weight:.3,unit:'kg'},{...defaults,density:7,packaging:{kind:'weight',amount:.1,unit:'kg'}});assert.equal(r.kilograms,.3);assert.equal(r.bags,3);assert.equal(r.partialBag,false);
 const above=calculateSand({mode:'weight',weight:.30000000000000004,unit:'kg'},{...defaults,density:7,packaging:{kind:'weight',amount:.1,unit:'kg'}});assert.equal(above.bags,4);assert.equal(above.partialBag,true);
});
test('known net weight allowance affects mass, volume, bags and quote once',()=>{
 const r=calculateSand({mode:'weight',weight:50,unit:'lb'},{...density,allowancePercent:10,packaging:{kind:'weight',amount:50,unit:'lb'},unitPrice:5,priceBasis:'bag'});assert.equal(r.pounds,55);assert.equal(r.cubicFeet,.55);assert.equal(r.bags,2);assert.equal(r.cost,10);
});
test('known weight can price full bulk quantity without bag rounding',()=>{
 const r=calculateSand({mode:'weight',weight:1,unit:'tonne'},{...defaults,density:1600,unitPrice:100,priceBasis:'m3'});assert.equal(r.requiredM3,.625);assert.equal(r.cost,62.5);assert.equal(r.tonnes,1);
});
test('existing stock cannot be increased by purchasing settings',()=>{
 for(const change of [{allowancePercent:10},{packaging:{kind:'volume' as const,amount:1,unit:'ft3'}},{unitPrice:0}])assert.throws(()=>calculateSand(stock,{...defaults,...change}),/existing stock/);
});
test('stock weight and net weight both fail explicitly when density is absent',()=>{
 assert.throws(()=>calculateSand({mode:'weight',weight:1,unit:'short-ton'}),/density/);assert.throws(()=>calculateSand({...stock,stock:{kind:'weight',amount:50,unit:'lb'}}),/density/);
});
test('invalid active quantities, depth and densities fail instead of showing coverage',()=>{
 for(const amount of [0,-1,NaN,Infinity]){assert.throws(()=>calculateSand({...stock,stock:{...stock.stock,amount}}));assert.throws(()=>calculateSand({mode:'weight',weight:amount,unit:'kg'},density));}
 for(const depth of [0,-1,NaN,Infinity])assert.throws(()=>calculateSand({...stock,depth}));
 for(const d of [0,-1,NaN,Infinity])assert.throws(()=>calculateSand({...stock,stock:{kind:'weight',amount:1,unit:'kg'}},{...defaults,density:d}));
});
test('stock and weight tasks validate unit families and stock kind',()=>{
 for(const unit of ['bad','m3','ton'])assert.throws(()=>calculateSand({mode:'weight',weight:1,unit},density));
 assert.throws(()=>calculateSand({...stock,stock:{...stock.stock,unit:'lb'}}));assert.throws(()=>calculateSand({...stock,depthUnit:'kg'}));assert.throws(()=>calculateSand({...stock,stock:{kind:'bad',amount:1,unit:'yd3'}} as unknown as SandInput));
});
test('unrepresentable coverage and reverse volumes fail explicitly',()=>{
 assert.throws(()=>calculateSand({...stock,stock:{kind:'volume',amount:1e300,unit:'m3'},depth:1e-100,depthUnit:'m'},defaults),/range/);
 assert.throws(()=>calculateSand({mode:'weight',weight:1e300,unit:'kg'},{...defaults,density:1e-100}),/range/);
 assert.throws(()=>calculateSand({...stock,stock:{kind:'volume',amount:1e-200,unit:'m3'},depth:1e200,depthUnit:'m'},defaults),/range/);
});
test('state and moisture record assumptions without inventing compaction or loss factors',()=>{
 const input:SandInput={...stock,stock:{kind:'weight',amount:1,unit:'short-ton'}};
 assert.deepEqual(calculateSand(input,density),calculateSand(input,{...density,basis:'compacted',moisture:'wet'}));
});
test('coverage explanation retains raw stock and depth but has no order steps',()=>{
 const answer=calculateSand(stock);const rows=describeSand(stock,defaults,answer);assert.match(rows.find(r=>r.id==='coverage')!.value,/162 ft².*No purchasing allowance/);assert.equal(rows.some(r=>['allowance','bag-ceiling','quote'].includes(r.id)),false);
 const input:SandInput={...stock,stock:{kind:'weight',amount:1,unit:'short-ton'}};const reverse=describeSand(input,density,calculateSand(input,density));assert.match(reverse.find(r=>r.id==='net-volume')!.value,/1 US short tons.*No fixed tons-to-yards ratio/);assert.match(reverse.find(r=>r.id==='density')!.value,/100 lb\/ft³/);
});
test('50 lb and stock examples use engine results without mutating their inputs',()=>{
 const before=JSON.stringify(sandTool.cases);const weight=calculateSand(sandTool.cases[3].input,sandTool.cases[3].options);assert.equal(weight.cubicFeet,.5);assert.equal(weight.pounds,50);assert.equal(calculateSand(sandTool.cases[4].input,sandTool.cases[4].options).coverageFt2,162);assert.equal(calculateSand(sandTool.cases[5].input,sandTool.cases[5].options).coverageFt2,120);assert.equal(JSON.stringify(sandTool.cases),before);
});
