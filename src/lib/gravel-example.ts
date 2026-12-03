import { normalizeSlabPlan, type SlabSection } from "./slab-plan";
import { calculateGravel, type GravelOptions } from "./gravel";
import {
  gravelMaterials,
  gravelReference,
  type DensityUnit,
  type GravelPriceBasis,
} from "../data/gravel";
export interface GravelExample {
  sections: SlabSection[];
  material: string;
  options: GravelOptions;
}
/** Validate all active example fields before replacing the current form. */
export function normalizeGravelExample(value: unknown): GravelExample {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("This gravel example is incomplete.");
  const input = value as Record<string, unknown>;
  const sections = normalizeSlabPlan({
    version: 1,
    sections: input.sections,
    concrete: { allowancePercent: 0 },
  }).sections;
  if (
    typeof input.material !== "string" ||
    !gravelMaterials.some((item) => item.id === input.material)
  )
    throw new Error("Choose a supported gravel material.");
  if (
    !input.options ||
    typeof input.options !== "object" ||
    Array.isArray(input.options)
  )
    throw new Error("This gravel example needs material settings.");
  const fields = input.options as Record<string, unknown>;
  const options: GravelOptions = {
    density: fields.density as number,
    densityUnit: fields.densityUnit as DensityUnit,
    allowancePercent: fields.allowancePercent as number,
    ...(fields.unitPrice === undefined
      ? {}
      : { unitPrice: fields.unitPrice as number }),
    priceBasis: (fields.priceBasis ?? "yd3") as GravelPriceBasis,
  };
  calculateGravel(sections, options);
  if (
    input.material === "reference" &&
    (options.density !== gravelReference.densityKgM3 ||
      options.densityUnit !== "kg-m3")
  )
    throw new Error("The reference example must use its stated density.");
  return { sections, material: input.material, options };
}
