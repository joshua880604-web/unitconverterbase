import {
  calculateGeometry,
  type AreaSection,
  type GeometryMode,
} from "./geometry";
import type { SlabSection } from "./slab-plan";
import { fillSlabSections, setSlabField } from "./slab-form";
export type GeometryExample =
  | { mode: "area"; sections: AreaSection[] }
  | { mode: "volume"; sections: SlabSection[] };
const invalid = () =>
  new Error("The example does not match this geometry calculator.");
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
/** Keep only the active geometry; reject a complete bad example before changing the form. */
export function normalizeGeometryExample(
  value: unknown,
  mode: GeometryMode,
): GeometryExample {
  const input = record(value);
  if (
    input.mode !== mode ||
    !["area", "volume"].includes(mode) ||
    !Array.isArray(input.sections) ||
    !input.sections.length ||
    input.sections.length > 20
  )
    throw invalid();
  if (mode === "area") {
    const sections: AreaSection[] = input.sections.map((value) => {
      const row = record(value);
      const shape = text(row.shape);
      if (!["rectangle", "triangle", "circle"].includes(shape)) throw invalid();
      const common = { unit: text(row.unit), quantity: number(row.quantity) };
      return shape === "circle"
        ? { ...common, shape, diameter: number(row.diameter) }
        : {
            ...common,
            shape: shape as "rectangle" | "triangle",
            length: number(row.length),
            width: number(row.width),
          };
    });
    calculateGeometry(mode, sections);
    return { mode, sections };
  }
  const sections: SlabSection[] = input.sections.map((value) => {
    const row = record(value);
    const method = text(row.mode);
    if (method !== "dimensions" && method !== "area-depth") throw invalid();
    const common = {
      depth: number(row.depth),
      depthUnit: text(row.depthUnit),
      quantity: number(row.quantity),
    };
    return method === "area-depth"
      ? {
          ...common,
          mode: method,
          area: number(row.area),
          areaUnit: text(row.areaUnit),
        }
      : {
          ...common,
          mode: method,
          length: number(row.length),
          width: number(row.width),
          unit: text(row.unit),
        };
  });
  calculateGeometry(mode, sections);
  return { mode, sections };
}
export function fillGeometryExample(
  container: HTMLElement,
  template: HTMLTemplateElement,
  example: GeometryExample,
) {
  if (example.mode === "volume") {
    fillSlabSections(container, template, example.sections);
    return;
  }
  container.replaceChildren();
  for (const section of example.sections) {
    container.append(template.content.cloneNode(true));
    const row = container.lastElementChild as HTMLElement;
    setSlabField(row, "shape", section.shape);
    setSlabField(row, "unit", section.unit);
    setSlabField(row, "quantity", section.quantity);
    if (section.shape === "circle")
      setSlabField(row, "diameter", section.diameter!);
    else {
      setSlabField(row, "length", section.length!);
      setSlabField(row, "width", section.width!);
    }
  }
}
