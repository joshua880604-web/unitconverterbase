export type TirePressureUnit = "bar" | "psi";

// Illustrative cold gauge-pressure records, never vehicle recommendations.
export const tirePressureExamples = {
  bar: {
    title: "Convert a front and rear tire-pressure label to psi",
    context: "Suppose a vehicle label lists different cold pressures for the front and rear tires under one stated load condition. Convert each entry separately and keep its axle label.",
    target: "psi",
    records: [{ axle: "Front", value: 2.2 }, { axle: "Rear", value: 2.5 }],
    rounding: { value: 2.5, precision: 0 },
  },
  psi: {
    title: "Record front and rear psi readings in bar",
    context: "Suppose two cold gauge readings are recorded in psi. Convert each reading to bar with its axle label before comparing it with the matching vehicle specification. A measured reading is not automatically a recommended setting.",
    target: "bar",
    records: [{ axle: "Front", value: 32 }, { axle: "Rear", value: 35 }],
    rounding: { value: 35, precision: 2 },
  },
} as const;
