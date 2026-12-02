export type CategoryId =
  "length" | "weight" | "volume" | "temperature" | "area" | "pressure";
export interface Unit {
  id: string;
  name: string;
  symbol: string;
  factor: number;
  offset?: number;
  minimum?: number;
}
export interface Category {
  id: CategoryId;
  name: string;
  description: string;
  units: Unit[];
  defaults: [string, string];
  icon: string;
}
export const categories: Category[] = [
  {
    id: "length",
    name: "Length",
    description: "From millimeters to miles. Measure any distance.",
    icon: "cm",
    defaults: ["cm", "inch"],
    units: [
      { id: "mm", name: "Millimeters", symbol: "mm", factor: 0.001 },
      { id: "cm", name: "Centimeters", symbol: "cm", factor: 0.01 },
      { id: "m", name: "Meters", symbol: "m", factor: 1 },
      { id: "km", name: "Kilometers", symbol: "km", factor: 1000 },
      { id: "inch", name: "Inches", symbol: "in", factor: 0.0254 },
      { id: "ft", name: "Feet", symbol: "ft", factor: 0.3048 },
      { id: "yd", name: "Yards", symbol: "yd", factor: 0.9144 },
      { id: "mi", name: "Miles", symbol: "mi", factor: 1609.344 },
    ],
  },
  {
    id: "weight",
    name: "Weight",
    description: "Everyday weights, recipes, and metric mass.",
    icon: "kg",
    defaults: ["kg", "lb"],
    units: [
      { id: "mg", name: "Milligrams", symbol: "mg", factor: 0.000001 },
      { id: "g", name: "Grams", symbol: "g", factor: 0.001 },
      { id: "kg", name: "Kilograms", symbol: "kg", factor: 1 },
      { id: "oz", name: "Ounces", symbol: "oz", factor: 0.028349523125 },
      { id: "lb", name: "Pounds", symbol: "lb", factor: 0.45359237 },
      { id: "tonne", name: "Metric tonnes", symbol: "t", factor: 1000 },
    ],
  },
  {
    id: "volume",
    name: "Volume",
    description: "Liquids, containers, and cubic measurements.",
    icon: "L",
    defaults: ["l", "usgal"],
    units: [
      { id: "ml", name: "Milliliters", symbol: "mL", factor: 0.001 },
      { id: "l", name: "Liters", symbol: "L", factor: 1 },
      {
        id: "usgal",
        name: "US liquid gallons",
        symbol: "US gal",
        factor: 3.785411784,
      },
      {
        id: "impgal",
        name: "Imperial gallons",
        symbol: "Imp gal",
        factor: 4.54609,
      },
      {
        id: "floz",
        name: "US fluid ounces",
        symbol: "US fl oz",
        factor: 0.0295735295625,
      },
      {
        id: "impfloz",
        name: "Imperial fluid ounces",
        symbol: "Imp fl oz",
        factor: 0.0284130625,
      },
      { id: "m3", name: "Cubic meters", symbol: "m³", factor: 1000 },
      { id: "ft3", name: "Cubic feet", symbol: "ft³", factor: 28.316846592 },
      { id: "yd3", name: "Cubic yards", symbol: "yd³", factor: 764.554857984 },
    ],
  },
  {
    id: "temperature",
    name: "Temperature",
    description: "Celsius, Fahrenheit, and Kelvin made clear.",
    icon: "°C",
    defaults: ["c", "f"],
    units: [
      { id: "c", name: "Celsius", symbol: "°C", factor: 1, minimum: -273.15 },
      {
        id: "f",
        name: "Fahrenheit",
        symbol: "°F",
        factor: 5 / 9,
        offset: (-32 * 5) / 9,
        minimum: -459.67,
      },
      {
        id: "k",
        name: "Kelvin",
        symbol: "K",
        factor: 1,
        offset: -273.15,
        minimum: 0,
      },
    ],
  },
  {
    id: "area",
    name: "Area",
    description: "Floor plans, land, and everything in between.",
    icon: "m²",
    defaults: ["ft2", "m2"],
    units: [
      { id: "m2", name: "Square meters", symbol: "m²", factor: 1 },
      { id: "ft2", name: "Square feet", symbol: "ft²", factor: 0.09290304 },
      { id: "in2", name: "Square inches", symbol: "in²", factor: 0.00064516 },
      { id: "km2", name: "Square kilometers", symbol: "km²", factor: 1000000 },
      { id: "acre", name: "Acres", symbol: "ac", factor: 4046.8564224 },
      { id: "ha", name: "Hectares", symbol: "ha", factor: 10000 },
    ],
  },
  {
    id: "pressure",
    name: "Pressure",
    description: "Convert common engineering pressure units.",
    icon: "psi",
    defaults: ["psi", "bar"],
    units: [
      { id: "pa", name: "Pascals", symbol: "Pa", factor: 1 },
      { id: "kpa", name: "Kilopascals", symbol: "kPa", factor: 1000 },
      { id: "bar", name: "Bar", symbol: "bar", factor: 100000 },
      {
        id: "psi",
        name: "Pounds per square inch",
        symbol: "psi",
        factor: 6894.757293168361,
      },
      {
        id: "atm",
        name: "Standard atmospheres",
        symbol: "atm",
        factor: 101325,
      },
    ],
  },
];
export function getCategory(id: string): Category {
  const category = categories.find((category) => category.id === id);
  if (!category) throw new Error(`Unknown category: ${id}`);
  return category;
}
