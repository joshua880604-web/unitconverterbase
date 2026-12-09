/** Fixed gram records for the mixed avoirdupois result guide. */
export const compoundMassExamples = [
  { grams: 100, label: "A 100 g portion" },
  { grams: 500, label: "A 500 g package" },
  { grams: 680.388555, label: "The same mass as 1 lb 8 oz" },
];

/** Original kilogram records; rounding the display never changes these values. */
export const kilogramCompoundExamples = [
  { kilograms: 1, label: "A 1 kg measurement" },
  { kilograms: 3.5, label: "A 3.5 kg record" },
  { kilograms: 4.762719885, label: "The same mass as 10 lb 8 oz" },
];
export const kilogramCarryExample = { kilograms: 0.9071, precision: 2, roundedPounds: 2 };
