import {
  calculateGeometry,
  type GeometryMode,
  type GeometrySection,
  type AreaSection,
  type VolumeSection,
} from "./geometry";
import { convert, formatResult } from "./conversion";
/** Explain the same active measurements and engine result, without recalculating the total from rounded strings. */
export function geometryCalculationDetail(
  mode: GeometryMode,
  section: GeometrySection,
  places: number,
): string {
  const total = calculateGeometry(mode, [section]);
  const fmt = (value: number) => formatResult(value, places);
  const feet = (value: number | undefined, unit: string | undefined) =>
    fmt(convert(value!, "length", unit!, "ft"));
  if (mode === "area") {
    const row = section as AreaSection;
    let formula: string;
    if (row.shape === "circle")
      formula = `Circle: π × (${feet(row.diameter, row.unit)} ft diameter ÷ 2)²`;
    else if (row.shape === "triangle")
      formula = `Triangle: ${feet(row.length, row.unit)} ft base × ${feet(row.width, row.unit)} ft perpendicular height ÷ 2`;
    else if (row.shape === "rectangle")
      formula = `Rectangle: ${feet(row.length, row.unit)} ft length × ${feet(row.width, row.unit)} ft width`;
    else
      throw new Error(
        "Choose rectangle, triangle or circle for an area explanation.",
      );
    return `${formula} × quantity ${row.quantity} = ${fmt(total.primary)} ft². Values shown are rounded; the total uses the full inputs.${row.shape === "circle" ? " π is approximate." : ""}`;
  }
  const row = section as VolumeSection;
  let footprint: string;
  if (row.mode === "area-depth")
    footprint = `${fmt(convert(row.area!, "area", row.areaUnit!, "ft2"))} ft² area`;
  else if (row.mode === "dimensions")
    footprint = `${feet(row.length, row.unit)} ft length × ${feet(row.width, row.unit)} ft width`;
  else
    throw new Error(
      "Choose dimensions or area and depth for a volume explanation.",
    );
  return `${footprint} × ${feet(row.depth, row.depthUnit)} ft depth × quantity ${row.quantity} = ${fmt(total.values[0])} ft³ ÷ 27 = ${fmt(total.primary)} yd³. Values shown are rounded; the total uses the full inputs. No material allowance is added.`;
}
