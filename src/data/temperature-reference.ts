import { convert } from "../lib/conversion";
import { getCategory } from "./units";

export type TemperatureWorkflow = "fahrenheit-to-celsius" | "kelvin-to-celsius" | "celsius-to-kelvin";
const definitions = {
  "fahrenheit-to-celsius": { from: "f", to: "c", endpoints: [50, 68], title: "Subtract the offset for readings, not for temperature changes" },
  "kelvin-to-celsius": { from: "k", to: "c", endpoints: [293.15, 303.15], title: "Keep Kelvin readings separate from temperature changes" },
  "celsius-to-kelvin": { from: "c", to: "k", endpoints: [20, 30], title: "Add 273.15 to a reading, not to a temperature change" },
} as const;

export function temperatureReference(slug: TemperatureWorkflow) {
  const config = definitions[slug];
  const units = getCategory("temperature").units;
  const from = units.find(unit => unit.id === config.from)!;
  const to = units.find(unit => unit.id === config.to)!;
  const endpoints = config.endpoints.map(value => ({ value, result: convert(value, "temperature", from.id, to.id) }));
  const sourceChange = endpoints[1].value - endpoints[0].value;
  return {
    ...config, from, to, endpoints, sourceChange,
    targetChange: endpoints[1].result - endpoints[0].result,
    changeEnteredAsReading: convert(sourceChange, "temperature", from.id, to.id),
    boundary: { value: from.minimum!, result: convert(from.minimum!, "temperature", from.id, to.id) },
  };
}

// These are distinct source records; the calculator always uses the exact offset.
export const kelvinReferenceRecords = [273, 273.15].map(value => ({ value, result: convert(value, "temperature", "k", "c") }));
export const celsiusOffsetRecords = [25, 24.85].map(value => ({ value, result: convert(value, "temperature", "c", "k") }));
