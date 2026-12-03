import { getCategory } from "./units";

export const dimensionUnits = ["ft", "inch", "yd", "m", "cm", "mm"].map((id) =>
  getCategory("length").units.find((unit) => unit.id === id)!,
);
export const areaInputUnits = ["ft2", "m2"].map((id) =>
  getCategory("area").units.find((unit) => unit.id === id)!,
);
