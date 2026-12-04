import { getCategory } from './units';
export const sandVolumeUnits = ['yd3','ft3','m3'].map(id => getCategory('volume').units.find(unit=>unit.id===id)!);
export const sandBagVolumeUnits = ['ft3','l','m3'].map(id => getCategory('volume').units.find(unit=>unit.id===id)!);
export const sandBagWeightUnits = ['lb','kg'].map(id => getCategory('weight').units.find(unit=>unit.id===id)!);
export const sandWeightUnits = [
  {id:'short-ton',label:'US short ton (2,000 lb)'}, {id:'tonne',label:'Metric tonne (1,000 kg)'},
  {id:'lb',label:'Pounds (lb)'}, {id:'kg',label:'Kilograms (kg)'},
] as const;
export const sandPriceUnits = [
  {id:'yd3',label:'Cubic yard (yd³)'}, {id:'m3',label:'Cubic meter (m³)'},
  {id:'short-ton',label:'US short ton (2,000 lb)'}, {id:'tonne',label:'Metric tonne (1,000 kg)'},
  {id:'bag',label:'Whole bag'},
] as const;
