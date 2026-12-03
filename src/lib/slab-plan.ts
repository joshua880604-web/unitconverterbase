import { calculateConcrete, type ConcreteOptions } from "./concrete";
import type { VolumeSection } from "./geometry";
import {
  concreteBagPresets,
  type ConcreteYieldUnit,
} from "../data/concrete-slab";

export type SlabSection = VolumeSection & { mode: "dimensions" | "area-depth" };
export interface SlabPlan {
  version: 1;
  sections: SlabSection[];
  concrete: ConcreteOptions;
  product?: string;
}
export const slabCostUrl = "/construction/concrete-slab-cost-calculator/";
export const slabPlanPrefix = "#slab-plan=";
const maximumFragmentLength = 24_000;
const invalid = () =>
  new Error(
    "This slab plan is incomplete or unsupported. Enter the slab measurements again.",
  );
function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw invalid();
  return value as Record<string, unknown>;
}
function number(value: unknown) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0)
    throw invalid();
  return value;
}
function text(value: unknown) {
  if (typeof value !== "string") throw invalid();
  return value;
}
/** Whitelist only active rectangular slab inputs; never carry prices or extra fields. */
export function normalizeSlabPlan(value: unknown): SlabPlan {
  const source = record(value);
  if (
    source.version !== 1 ||
    !Array.isArray(source.sections) ||
    source.sections.length < 1 ||
    source.sections.length > 20
  )
    throw invalid();
  const sections: SlabSection[] = source.sections.map((value) => {
    const row = record(value);
    const common = {
      depth: number(row.depth),
      depthUnit: text(row.depthUnit),
      quantity: number(row.quantity),
    };
    if (row.mode === "dimensions")
      return {
        ...common,
        mode: "dimensions",
        length: number(row.length),
        width: number(row.width),
        unit: text(row.unit),
      };
    if (row.mode === "area-depth")
      return {
        ...common,
        mode: "area-depth",
        area: number(row.area),
        areaUnit: text(row.areaUnit),
      };
    throw invalid();
  });
  const options = record(source.concrete);
  const concrete: ConcreteOptions = {
    allowancePercent: number(options.allowancePercent),
    ...(options.bagYield === undefined
      ? {}
      : {
          bagYield: number(options.bagYield),
          bagYieldUnit: text(options.bagYieldUnit) as ConcreteYieldUnit,
        }),
  };
  calculateConcrete(sections, concrete);
  let product: string | undefined;
  if (concrete.bagYield !== undefined && source.product !== undefined) {
    product = text(source.product);
    if (
      product !== "custom" &&
      !concreteBagPresets.some(
        (p) =>
          p.id === product &&
          p.yield === concrete.bagYield &&
          concrete.bagYieldUnit === "ft3",
      )
    )
      throw invalid();
  }
  return {
    version: 1,
    sections,
    concrete,
    ...(product === undefined ? {} : { product }),
  };
}
export function slabPlanLink(value: unknown): string {
  const plan = normalizeSlabPlan(value);
  const fragment = slabPlanPrefix + encodeURIComponent(JSON.stringify(plan));
  if (fragment.length > maximumFragmentLength) throw invalid();
  return slabCostUrl + fragment;
}
export function decodeSlabPlanFragment(fragment: string): SlabPlan | null {
  if (!fragment.startsWith(slabPlanPrefix)) return null;
  if (fragment.length > maximumFragmentLength) throw invalid();
  try {
    return normalizeSlabPlan(
      JSON.parse(decodeURIComponent(fragment.slice(slabPlanPrefix.length))),
    );
  } catch {
    throw invalid();
  }
}
