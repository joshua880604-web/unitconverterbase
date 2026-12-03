import type { SlabSection } from "./slab-plan";
import type { ConcreteOptions } from "./concrete";

export function setSlabField(
  root: HTMLElement,
  key: string,
  value: string | number,
) {
  root.querySelector<HTMLInputElement | HTMLSelectElement>(
    `[data-${key}]`,
  )!.value = String(value);
}
/** Set values directly, then let the host perform one validated update. */
export function fillSlabSections(
  container: HTMLElement,
  template: HTMLTemplateElement,
  slabs: SlabSection[],
) {
  container.replaceChildren();
  for (const slab of slabs) {
    container.append(template.content.cloneNode(true));
    const row = container.lastElementChild as HTMLElement;
    const fields =
      slab.mode === "dimensions"
        ? {
            method: slab.mode,
            length: slab.length!,
            width: slab.width!,
            unit: slab.unit!,
          }
        : { method: slab.mode, area: slab.area!, "area-unit": slab.areaUnit! };
    for (const [key, value] of Object.entries(fields))
      if (value !== undefined) setSlabField(row, key, value);
    setSlabField(row, "depth", slab.depth);
    setSlabField(row, "depth-unit", slab.depthUnit);
    setSlabField(row, "quantity", slab.quantity);
  }
}
export function fillSlabConcrete(
  root: HTMLElement,
  concrete: ConcreteOptions,
  product?: string,
) {
  setSlabField(root, "slab-allowance", concrete.allowancePercent);
  setSlabField(
    root,
    "slab-supply",
    concrete.bagYield === undefined ? "ready-mix" : "bags",
  );
  if (concrete.bagYield !== undefined) {
    setSlabField(root, "slab-yield", concrete.bagYield);
    setSlabField(root, "slab-yield-unit", concrete.bagYieldUnit!);
    setSlabField(root, "slab-product", product ?? "custom");
  }
}
export function focusSlabForm(root: HTMLElement) {
  root.scrollIntoView({ block: "start" });
  root
    .querySelector<HTMLElement>("[data-section] select, [data-section] input")
    ?.focus();
}
