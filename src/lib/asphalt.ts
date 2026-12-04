import { convert } from './conversion';
import { volumeOfSection, type VolumeSection } from './geometry';
import { densityToKgM3, kgPerShortTon } from './gravel';
import type { DensityUnit } from '../data/gravel';

export interface AsphaltOptions {
  density: number;
  densityUnit: DensityUnit;
  allowancePercent: number;
  unitPrice?: number;
  priceBasis: 'short-ton' | 'tonne';
}
// An explicit arithmetic example, not a universal mix specification.
export const defaultAsphaltOptions: AsphaltOptions = {
  density: 145, densityUnit: 'lb-ft3', allowancePercent: 0, priceBasis: 'short-ton',
};
export type AsphaltSection = VolumeSection & { mode: 'dimensions' | 'area-depth' };
export const defaultAsphaltSection: AsphaltSection = {
  mode: 'dimensions', length: 40, width: 12, unit: 'ft',
  depth: 3, depthUnit: 'inch', quantity: 1,
};
function positive(value: number, label: string): number {
  if (!Number.isFinite(value) || value <= 0)
    throw new Error(`${label} must be positive and within the calculator's numeric range.`);
  return value;
}
export function calculateAsphalt(sections: AsphaltSection[], options: AsphaltOptions = defaultAsphaltOptions) {
  if (!sections.length || sections.length > 20)
    throw new Error('Enter between 1 and 20 paving sections.');
  const densityKgM3 = densityToKgM3(options.density, options.densityUnit);
  if (!Number.isFinite(options.allowancePercent) || options.allowancePercent < 0 || options.allowancePercent > 100)
    throw new Error('Extra material allowance must be between 0% and 100%.');
  if (options.priceBasis !== 'short-ton' && options.priceBasis !== 'tonne')
    throw new Error('Choose US short tons or metric tonnes for the quote.');
  if (options.unitPrice !== undefined && (!Number.isFinite(options.unitPrice) || options.unitPrice < 0))
    throw new Error('Enter a nonnegative material price, or leave it blank.');
  const lines = sections.map(section => {
    if (section.mode !== 'dimensions' && section.mode !== 'area-depth')
      throw new Error('Choose dimensions or known area for each paving section.');
    positive(section.depth, 'Compacted thickness');
    if (section.mode === 'dimensions') {
      positive(section.length!, 'Length'); positive(section.width!, 'Width');
    } else positive(section.area!, 'Area');
    const cubicFeet = positive(volumeOfSection(section), 'Section volume');
    return { cubicFeet };
  });
  const measuredCubicFeet = positive(lines.reduce((sum, line) => sum + line.cubicFeet, 0), 'Measured volume');
  const volumeCubicFeet = positive(measuredCubicFeet * (1 + options.allowancePercent / 100), 'Adjusted volume');
  const volumeM3 = positive(convert(volumeCubicFeet, 'volume', 'ft3', 'm3'), 'Metric volume');
  const cubicYards = positive(convert(volumeCubicFeet, 'volume', 'ft3', 'yd3'), 'Cubic yards');
  const kilograms = positive(volumeM3 * densityKgM3, 'Asphalt weight');
  const pounds = positive(convert(kilograms, 'weight', 'kg', 'lb'), 'Pounds');
  const shortTons = positive(kilograms / kgPerShortTon, 'US short tons');
  const tonnes = positive(kilograms / 1000, 'Metric tonnes');
  const measuredShortTons = positive(shortTons / (1 + options.allowancePercent / 100), 'Measured weight');
  const quoteQuantity = options.priceBasis === 'short-ton' ? shortTons : tonnes;
  const cost = options.unitPrice === undefined ? null : options.unitPrice === 0 ? 0 : positive(quoteQuantity * options.unitPrice, 'Material cost');
  return {
    lines, measuredCubicFeet, volumeCubicFeet, volumeM3, cubicYards,
    kilograms, pounds, shortTons, tonnes, measuredShortTons,
    addedShortTons: options.allowancePercent === 0 ? 0 : positive(measuredShortTons * options.allowancePercent / 100, 'Additional material'),
    densityKgM3, cost,
  };
}
