export const concreteYieldReference = {
  label: "QUIKRETE Concrete Mix No. 1101 technical data (PDF)",
  url: "https://www.quikrete.com/pdfs/data_sheet-concrete%20mix%201101.pdf",
};
export const concreteBagPresets = [
  {
    id: "quikrete-80",
    label: "QUIKRETE 1101, 80 lb — approx. 0.60 ft³",
    yield: 0.6,
  },
  {
    id: "quikrete-60",
    label: "QUIKRETE 1101, 60 lb — approx. 0.45 ft³",
    yield: 0.45,
  },
];
export const concreteYieldUnits = [
  { id: "ft3", label: "Cubic feet per bag (ft³)" },
  { id: "l", label: "Liters per bag (L)" },
  { id: "m3", label: "Cubic meters per bag (m³)" },
] as const;
export type ConcreteYieldUnit = (typeof concreteYieldUnits)[number]["id"];
