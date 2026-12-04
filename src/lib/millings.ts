import { convert } from './conversion';
import { calculateGeometry, type VolumeSection } from './geometry';
import { dimensionUnits } from '../data/geometry-units';
import { densityToKgM3, kgPerShortTon } from './gravel';
import type { DensityUnit } from '../data/gravel';

export const millingsVolumeUnits = [
  { id: 'yd3', label: 'Cubic yards (yd³)' },
  { id: 'ft3', label: 'Cubic feet (ft³)' },
  { id: 'm3', label: 'Cubic meters (m³)' },
] as const;
export const millingsMassUnits = [
  { id: 'short-ton', label: 'US short tons (2,000 lb)' },
  { id: 'tonne', label: 'Metric tonnes (1,000 kg)' },
  { id: 'lb', label: 'Pounds (lb)' },
  { id: 'kg', label: 'Kilograms (kg)' },
] as const;
export type MillingsMassUnit = typeof millingsMassUnits[number]['id'];
export type MillingsVolumeUnit = typeof millingsVolumeUnits[number]['id'];
export type MillingsQuantityUnit = MillingsMassUnit | MillingsVolumeUnit;
export type MillingsSection = VolumeSection & { mode: 'dimensions' | 'area-depth' };
export type MillingsInput =
  | { mode: 'dimensions'; sections: MillingsSection[] }
  | { mode: 'quantity'; quantity: number; unit: MillingsQuantityUnit }
  | { mode: 'coverage'; mass: number; massUnit: MillingsMassUnit; depth: number; depthUnit: string };
export interface MillingsOptions {
  density: number;
  densityUnit: DensityUnit;
  basis: 'loose' | 'compacted';
  allowancePercent: number;
  unitPrice?: number;
  priceBasis: 'short-ton' | 'tonne' | 'yd3' | 'm3';
}
function positive(value: number, label: string): number {
  if (!Number.isFinite(value) || value <= 0)
    throw new Error(`${label} must be positive and within the calculator's numeric range.`);
  return value;
}
export function millingsMassToKg(value: number, unit: MillingsMassUnit): number {
  positive(value, 'Material weight');
  if (unit === 'short-ton') return positive(value * kgPerShortTon, 'Material weight');
  if (!millingsMassUnits.some(item => item.id === unit)) throw new Error('Choose a supported material weight unit.');
  return positive(convert(value, 'weight', unit, 'kg'), 'Material weight');
}
/** One density basis per estimate. No implicit loose-to-compacted volume factor. */
export function calculateMillings(input: MillingsInput, options: MillingsOptions) {
  if (options.basis !== 'loose' && options.basis !== 'compacted')
    throw new Error('Choose loose or compacted, matching both your density and measurements.');
  const densityKgM3 = densityToKgM3(options.density, options.densityUnit);
  const allowance = options.allowancePercent;
  if (!Number.isFinite(allowance) || allowance < 0 || allowance > 100)
    throw new Error('Extra material allowance must be between 0% and 100%.');
  if (!['short-ton', 'tonne', 'yd3', 'm3'].includes(options.priceBasis))
    throw new Error('Choose a supported material quote unit.');
  if (options.unitPrice !== undefined && (!Number.isFinite(options.unitPrice) || options.unitPrice < 0))
    throw new Error('Enter a nonnegative material price, or leave it blank.');
  const multiplier = 1 + allowance / 100;
  let netVolumeM3: number;
  let totalVolumeM3: number;
  let netKg: number;
  let totalKg: number;
  let coverageM2: number | null = null;
  let lineCubicFeet: number[] = [];
  if (input.mode === 'coverage') {
    if (!dimensionUnits.some(unit => unit.id === input.depthUnit)) throw new Error('Choose a supported thickness unit.');
    const thicknessM = positive(convert(positive(input.depth, 'Layer thickness'), 'length', input.depthUnit, 'm'), 'Layer thickness');
    totalKg = millingsMassToKg(input.mass, input.massUnit);
    netKg = positive(totalKg / multiplier, 'Usable material weight');
    totalVolumeM3 = positive(totalKg / densityKgM3, 'Available volume');
    netVolumeM3 = positive(netKg / densityKgM3, 'Usable volume');
    coverageM2 = positive(netVolumeM3 / thicknessM, 'Coverage area');
  } else {
    if (input.mode === 'dimensions') {
      if (!input.sections.length || input.sections.length > 20) throw new Error('Enter between 1 and 20 sections.');
      for (const section of input.sections) {
        if (section.mode !== 'dimensions' && section.mode !== 'area-depth') throw new Error('Choose dimensions or known area for each section.');
        positive(section.depth, 'Layer thickness');
        if (section.mode === 'dimensions') { positive(section.length!, 'Length'); positive(section.width!, 'Width'); }
        else positive(section.area!, 'Area');
      }
      const geometry = calculateGeometry('volume', input.sections);
      lineCubicFeet = geometry.values;
      netVolumeM3 = positive(convert(geometry.primary, 'volume', 'yd3', 'm3'), 'Measured volume');
      netKg = positive(netVolumeM3 * densityKgM3, 'Measured material weight');
    } else if (input.mode === 'quantity') {
      positive(input.quantity, 'Known quantity');
      if (millingsVolumeUnits.some(unit => unit.id === input.unit)) {
        netVolumeM3 = positive(convert(input.quantity, 'volume', input.unit, 'm3'), 'Known volume');
        netKg = positive(netVolumeM3 * densityKgM3, 'Material weight');
      } else {
        netKg = millingsMassToKg(input.quantity, input.unit as MillingsMassUnit);
        netVolumeM3 = positive(netKg / densityKgM3, 'Material volume');
      }
    } else throw new Error('Choose quantity, volume/weight or coverage mode.');
    totalVolumeM3 = positive(netVolumeM3 * multiplier, 'Volume including allowance');
    totalKg = positive(netKg * multiplier, 'Weight including allowance');
  }
  if (allowance > 0 && (totalKg <= netKg || totalVolumeM3 <= netVolumeM3))
    throw new Error('This allowance is too small to represent at the entered quantity.');
  const shortTons = positive(totalKg / kgPerShortTon, 'US short tons');
  const tonnes = positive(totalKg / 1000, 'Metric tonnes');
  const pounds = positive(convert(totalKg, 'weight', 'kg', 'lb'), 'Pounds');
  const cubicYards = positive(convert(totalVolumeM3, 'volume', 'm3', 'yd3'), 'Cubic yards');
  const cubicFeet = positive(convert(totalVolumeM3, 'volume', 'm3', 'ft3'), 'Cubic feet');
  const coverageSquareFeet = coverageM2 === null ? null : positive(convert(coverageM2, 'area', 'm2', 'ft2'), 'Square-foot coverage');
  const quoteQuantity = options.priceBasis === 'short-ton' ? shortTons : options.priceBasis === 'tonne' ? tonnes : options.priceBasis === 'yd3' ? cubicYards : totalVolumeM3;
  const cost = options.unitPrice === undefined ? null : options.unitPrice === 0 ? 0 : positive(quoteQuantity * options.unitPrice, 'Material cost');
  return { netVolumeM3, totalVolumeM3, netKg, totalKg, extraKg: totalKg - netKg, densityKgM3,
    shortTons, tonnes, pounds, cubicYards, cubicFeet, coverageM2, coverageSquareFeet, cost, lineCubicFeet };
}
