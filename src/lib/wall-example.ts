import {
  calculateBlockWall,
  type BlockWallOptions,
  type BlockWallSection,
} from "./block-wall";
import { calculateConcrete, type ConcreteOptions } from "./concrete";
import {
  concreteBagPresets,
  type ConcreteYieldUnit,
} from "../data/concrete-slab";
import type { VolumeSection } from "./geometry";
import type { WallOpening } from "./concrete-wall";
import { setSlabField } from "./slab-form";
export type WallExample =
  | {
      kind: "poured";
      sections: VolumeSection[];
      concrete: ConcreteOptions;
      product?: string;
    }
  | { kind: "block"; sections: BlockWallSection[]; blocks: BlockWallOptions };
const invalid = () =>
  new Error(
    "The wall example is incomplete or does not match this calculator.",
  );
function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw invalid();
  return value as Record<string, unknown>;
}
function number(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0)
    throw invalid();
  return value;
}
function text(value: unknown): string {
  if (typeof value !== "string") throw invalid();
  return value;
}
export function normalizeWallExample(
  value: unknown,
  kind: "poured" | "block",
): WallExample {
  const input = record(value);
  if (
    input.kind !== kind ||
    !Array.isArray(input.sections) ||
    !input.sections.length ||
    input.sections.length > 20
  )
    throw invalid();
  const sections = input.sections.map((value) => {
    const row = record(value);
    if (kind === "poured" ? row.mode !== "wall" : row.shape !== "wall")
      throw invalid();
    const openings = row.openings ?? [];
    if (!Array.isArray(openings) || openings.length > 20) throw invalid();
    return {
      length: number(row.length),
      width: number(row.width),
      unit: text(row.unit),
      quantity: number(row.quantity),
      openings: openings.map((value) => {
        const item = record(value);
        return {
          width: number(item.width),
          height: number(item.height),
          unit: text(item.unit),
          quantity: number(item.quantity),
        };
      }),
      ...(kind === "poured"
        ? {
            mode: "wall" as const,
            depth: number(row.depth),
            depthUnit: text(row.depthUnit),
          }
        : {}),
    };
  });
  if (kind === "poured") {
    const options = record(input.concrete);
    const concrete: ConcreteOptions = {
      allowancePercent: number(options.allowancePercent),
      ...(options.bagYield === undefined
        ? {}
        : {
            bagYield: number(options.bagYield),
            bagYieldUnit: text(options.bagYieldUnit) as ConcreteYieldUnit,
          }),
    };
    calculateConcrete(sections as VolumeSection[], concrete);
    const product =
      input.product === undefined ? undefined : text(input.product);
    if (
      product !== undefined &&
      (concrete.bagYield === undefined ||
        (product !== "custom" &&
          !concreteBagPresets.some(
            (p) =>
              p.id === product &&
              p.yield === concrete.bagYield &&
              concrete.bagYieldUnit === "ft3",
          )))
    )
      throw invalid();
    return {
      kind,
      sections: sections as VolumeSection[],
      concrete,
      ...(product === undefined ? {} : { product }),
    };
  }
  const options = record(input.blocks);
  const blocks: BlockWallOptions = {
    basis: text(options.basis) as "module" | "actual",
    blockLength: number(options.blockLength),
    blockHeight: number(options.blockHeight),
    unit: text(options.unit),
    wastePercent: number(options.wastePercent),
    ...(options.basis === "actual" ? { joint: number(options.joint) } : {}),
    ...(options.unitPrice === undefined
      ? {}
      : { unitPrice: number(options.unitPrice) }),
  };
  calculateBlockWall(sections, blocks);
  return { kind, sections, blocks };
}
export function fillWallSections(
  container: HTMLElement,
  template: HTMLTemplateElement,
  walls: (BlockWallSection | VolumeSection)[],
) {
  container.replaceChildren();
  for (const wall of walls) {
    container.append(template.content.cloneNode(true));
    const row = container.lastElementChild as HTMLElement;
    for (const key of ["length", "width", "unit", "quantity"] as const)
      setSlabField(row, key, wall[key]!);
    if ("depth" in wall) {
      setSlabField(row, "depth", wall.depth!);
      setSlabField(row, "depth-unit", wall.depthUnit!);
    }
    const list = row.querySelector<HTMLElement>("[data-openings]")!;
    const openingTemplate = row.querySelector<HTMLTemplateElement>(
      "[data-opening-template]",
    )!;
    for (const item of wall.openings ?? ([] as WallOpening[])) {
      list.append(openingTemplate.content.cloneNode(true));
      const opening = list.lastElementChild as HTMLElement;
      for (const key of ["width", "height", "unit", "quantity"] as const)
        setSlabField(opening, `opening-${key}`, item[key]);
    }
  }
}
