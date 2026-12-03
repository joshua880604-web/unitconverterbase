import { calculateConcrete, type ConcreteOptions } from "./concrete";
import type { VolumeSection } from "./geometry";
import { concreteBagPresets } from "../data/concrete-slab";
import { setSlabField } from "./slab-form";
export type ConcreteExampleMaterial =
  | "concrete-footing"
  | "concrete-post-hole"
  | "concrete-tube"
  | "concrete-steps";
export interface ConcreteExample {
  material: ConcreteExampleMaterial;
  sections: VolumeSection[];
  concrete: ConcreteOptions;
  product?: string;
}
/** Examples come from page data; validate the complete example before replacing inputs. */
export function validateConcreteExample(
  example: ConcreteExample,
  material: ConcreteExampleMaterial,
) {
  if (
    example.material !== material ||
    !Array.isArray(example.sections) ||
    !example.sections.length ||
    example.sections.length > 20
  )
    throw new Error("The example does not match this calculator.");
  if (
    example.sections.some(
      (row) =>
        !row ||
        (material === "concrete-footing"
          ? row.mode !== "strip" && row.mode !== "perimeter"
          : material === "concrete-post-hole"
            ? row.mode !== "post-hole"
            : material === "concrete-tube"
              ? row.mode !== "cylinder"
              : row.mode !== "steps"),
    )
  )
    throw new Error("The example uses an unsupported shape.");
  calculateConcrete(example.sections, example.concrete);
  if (
    example.concrete.bagYield !== undefined &&
    example.product !== undefined &&
    example.product !== "custom" &&
    !concreteBagPresets.some(
      (p) =>
        p.id === example.product &&
        example.concrete.bagYield === p.yield &&
        example.concrete.bagYieldUnit === "ft3",
    )
  )
    throw new Error("The product example does not match its yield.");
  return example;
}
export function fillConcreteSections(
  container: HTMLElement,
  template: HTMLTemplateElement,
  sections: VolumeSection[],
) {
  container.replaceChildren();
  for (const section of sections) {
    container.append(template.content.cloneNode(true));
    const row = container.lastElementChild as HTMLElement;
    const fields: Record<string, string | number | undefined> = {
      method: section.mode,
      unit: section.unit,
      depth: section.depth,
      "depth-unit": section.depthUnit,
      quantity: section.quantity,
    };
    if (section.mode === "strip" || section.mode === "perimeter")
      Object.assign(fields, {
        length: section.length,
        width: section.mode === "perimeter" ? section.width : undefined,
        "footing-width": section.footingWidth,
        "footing-width-unit": section.footingWidthUnit,
      });
    else if (section.mode === "post-hole") {
      Object.assign(fields, {
        diameter: section.diameter,
        "post-shape": section.postShape,
      });
      if (section.postShape !== "none")
        Object.assign(fields, {
          "post-unit": section.postUnit,
          "post-depth": section.postDepth,
          "post-depth-unit": section.postDepthUnit,
          ...(section.postShape === "round"
            ? { "post-diameter": section.postDiameter }
            : {
                "post-width": section.postWidth,
                "post-thickness": section.postThickness,
              }),
        });
    } else if (section.mode === "cylinder")
      Object.assign(fields, { diameter: section.diameter });
    else if (section.mode === "steps")
      Object.assign(fields, {
        width: section.width,
        "tread-count": section.treadCount,
        "tread-depth": section.treadDepth,
        "tread-unit": section.treadUnit,
      });
    for (const [key, value] of Object.entries(fields))
      if (value !== undefined) setSlabField(row, key, value);
  }
}
