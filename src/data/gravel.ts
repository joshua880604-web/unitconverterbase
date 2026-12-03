export const gravelReference = {
  densityKgM3: 1680,
  label: "Fick Supply gravel calculator",
  url: "https://ficksupply.com/gravel-calculator/",
  description:
    "The starting 1,680 kg/m³ is an example density used by Fick Supply's metric gravel calculator. It is not a specification for every gravel product. Replace it with your supplier's bulk density, including its moisture and loose or compacted basis.",
};
export const gravelMaterials = [
  { id: "reference", name: "General gravel (reference example)" },
  { id: "pea", name: "Pea gravel (supplier density)" },
  { id: "driveway", name: "Driveway aggregate (supplier density)" },
  { id: "custom", name: "Custom material (supplier density)" },
];
export const densityUnits = [
  { id: "kg-m3", label: "kg/m³" },
  { id: "lb-ft3", label: "lb/ft³" },
  { id: "short-ton-yd3", label: "US short tons/yd³" },
] as const;
export type DensityUnit = (typeof densityUnits)[number]["id"];
export type GravelPriceBasis = "yd3" | "short-ton" | "tonne";
