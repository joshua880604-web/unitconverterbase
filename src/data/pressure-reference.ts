import { convert } from "../lib/conversion";

/** A fixed teaching example. It assumes one standard atmosphere, not local weather. */
export function pressureReferenceExample(gaugeValue: number, from: string, to: string) {
  if (!Number.isFinite(gaugeValue) || gaugeValue < 0)
    throw new Error("The illustrated gauge example requires a finite nonnegative pressure.");
  const ambientSource = convert(1, "pressure", "atm", from);
  const ambientTarget = convert(1, "pressure", "atm", to);
  const absoluteValue = gaugeValue + ambientSource;
  const absoluteTarget = convert(absoluteValue, "pressure", from, to);
  return {
    gaugeValue,
    ambientSource,
    ambientTarget,
    absoluteValue,
    absoluteTarget,
    ambientPercent: 100 * (ambientSource / absoluteValue),
    rows: [
      { name: "Gauge", reference: "g", value: gaugeValue, converted: convert(gaugeValue, "pressure", from, to) },
      { name: "Absolute", reference: "a", value: absoluteValue, converted: absoluteTarget },
    ],
  };
}
