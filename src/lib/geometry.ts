import {
  wallFaceAreaM2,
  wallVolumeFeet,
  type WallOpening,
} from "./concrete-wall";
import { areaFeet } from "./geometry-fractions";
import { postHoleVolume, type PostHoleInput } from "./post-hole";
import { decimal, multiply, compare } from "./decimal-fraction";
import { convert } from "./conversion";
import { dimensionUnits, areaInputUnits } from "../data/geometry-units";

export type GeometryMode = "area" | "volume";
export interface AreaSection {
  shape: "rectangle" | "triangle" | "circle" | "wall";
  openings?: WallOpening[];
  unit: string;
  length?: number;
  width?: number;
  diameter?: number;
  quantity: number;
}
export interface VolumeSection extends PostHoleInput {
  mode:
    | "dimensions"
    | "area-depth"
    | "cylinder"
    | "strip"
    | "perimeter"
    | "steps"
    | "post-hole"
    | "wall";
  openings?: WallOpening[];
  treadCount?: number;
  treadDepth?: number;
  treadUnit?: string;
  footingWidth?: number;
  footingWidthUnit?: string;
  diameter?: number;
  unit?: string;
  length?: number;
  width?: number;
  area?: number;
  areaUnit?: string;
  depth: number;
  depthUnit: string;
  quantity: number;
}
export type GeometrySection = AreaSection | VolumeSection;

function dimension(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value) || value < 0)
    throw new Error(
      "Enter a finite, nonnegative measurement in every active field.",
    );
  return value;
}
function quantity(value: number): number {
  if (!Number.isSafeInteger(value) || value < 1)
    throw new Error("Quantity must be a positive whole number.");
  return value;
}
function feet(value: number | undefined, unit: string | undefined): number {
  if (!dimensionUnits.some((item) => item.id === unit))
    throw new Error("Choose a supported length unit.");
  const input = dimension(value);
  const result = convert(input, "length", unit!, "ft");
  if (input > 0 && result === 0)
    throw new Error("This positive dimension is too small to represent.");
  return result;
}
function product(...values: number[]): number {
  if (values.includes(0)) return 0;
  const result = values.reduce((total, value) => total * value, 1);
  if (!Number.isFinite(result) || result === 0)
    throw new Error(
      "These measurements are outside the calculator's numeric range.",
    );
  return result;
}

/** Area in square feet. Triangle width is the perpendicular height. */
export function areaOfSection(section: AreaSection): number {
  const count = quantity(section.quantity);
  if (section.shape === "wall") return areaFeet(wallFaceAreaM2(section), count);
  if (section.shape === "circle") {
    const diameter = feet(section.diameter, section.unit);
    const radius = diameter / 2;
    if (diameter > 0 && radius === 0)
      throw new Error("This positive radius is too small to represent.");
    return product(Math.PI, radius, radius, count);
  }
  if (section.shape !== "rectangle" && section.shape !== "triangle")
    throw new Error("Choose rectangle, triangle, or circle.");
  return product(
    feet(section.length, section.unit),
    feet(section.width, section.unit),
    section.shape === "triangle" ? 0.5 : 1,
    count,
  );
}

/** Volume in cubic feet, with depth converted independently. */
export function volumeOfSection(section: VolumeSection): number {
  const count = quantity(section.quantity);
  if (section.mode === "post-hole") return postHoleVolume(section, count);
  if (section.mode === "wall") return wallVolumeFeet(section, count);
  let area: number;
  if (section.mode === "dimensions") {
    area = product(
      feet(section.length, section.unit),
      feet(section.width, section.unit),
    );
  } else if (section.mode === "steps") {
    if (!Number.isSafeInteger(section.treadCount) || section.treadCount! < 1)
      throw new Error("Filled tread count must be a positive whole number.");
    // Solid fill on a flat base: each successive tread is one rise taller.
    area = product(
      feet(section.width, section.unit),
      feet(section.treadDepth, section.treadUnit),
      section.treadCount!,
      (section.treadCount! + 1) / 2,
    );
  } else if (section.mode === "strip" || section.mode === "perimeter") {
    const length = feet(section.length, section.unit);
    const band = feet(section.footingWidth, section.footingWidthUnit);
    if (section.mode === "strip") area = product(length, band);
    else {
      const width = feet(section.width, section.unit);
      const twiceBandM = multiply(
        multiply(
          decimal(section.footingWidth!),
          decimal(
            dimensionUnits.find((unit) => unit.id === section.footingWidthUnit)!
              .factor,
          ),
        ),
        decimal(2),
      );
      const lengthM = multiply(
        decimal(section.length!),
        decimal(
          dimensionUnits.find((unit) => unit.id === section.unit)!.factor,
        ),
      );
      const widthM = multiply(
        decimal(section.width!),
        decimal(
          dimensionUnits.find((unit) => unit.id === section.unit)!.factor,
        ),
      );
      if (
        band > 0 &&
        (compare(twiceBandM, lengthM) >= 0 || compare(twiceBandM, widthM) >= 0)
      )
        throw new Error(
          "Footing width must be less than half of both outside dimensions to leave a central opening.",
        );
      area = product(2, band, length + width - 2 * band);
    }
  } else if (section.mode === "cylinder") {
    area = areaOfSection({
      shape: "circle",
      diameter: section.diameter,
      unit: section.unit!,
      quantity: 1,
    });
  } else if (section.mode === "area-depth") {
    if (!areaInputUnits.some((unit) => unit.id === section.areaUnit))
      throw new Error("Choose square feet or square meters for the area.");
    area = convert(dimension(section.area), "area", section.areaUnit!, "ft2");
  } else throw new Error("Choose dimensions, area and depth, or a cylinder.");
  return product(area, feet(section.depth, section.depthUnit), count);
}

export function calculateGeometry(
  mode: GeometryMode,
  sections: GeometrySection[],
) {
  if (!sections.length) throw new Error("Add at least one area or section.");
  if (mode !== "area" && mode !== "volume")
    throw new Error("Choose area or volume.");
  const values = sections.map((section) => {
    if (mode === "area" && "shape" in section) return areaOfSection(section);
    if (mode === "volume" && "mode" in section) return volumeOfSection(section);
    throw new Error("The section does not match this calculator.");
  });
  // Compensated summation keeps small sections from being lost in a large total.
  let total = 0;
  let correction = 0;
  for (const value of values) {
    const adjusted = value - correction;
    const next = total + adjusted;
    correction = next - total - adjusted;
    total = next;
  }
  if (!Number.isFinite(total))
    throw new Error("The combined total is too large.");
  return mode === "area"
    ? {
        primary: total,
        unit: "ft²",
        values,
        secondary: [{ value: convert(total, "area", "ft2", "m2"), unit: "m²" }],
      }
    : {
        primary: convert(total, "volume", "ft3", "yd3"),
        unit: "yd³",
        values,
        secondary: [
          { value: total, unit: "ft³" },
          { value: convert(total, "volume", "ft3", "m3"), unit: "m³" },
        ],
      };
}
