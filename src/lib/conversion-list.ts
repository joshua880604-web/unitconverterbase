import { convert, formatResult } from "./conversion";
import { convertInchMeasurement } from "./inch-fractions";
export interface ConversionListSettings {
  category: string;
  from: string;
  to: string;
  precision: number;
  inchFormats?: boolean;
}
export interface ConversionListRow {
  input: string;
  value: number;
  result: number;
  formatted: string;
}
export const maximumListRows = 50;
export const maximumListCharacters = 5000;
const numeric = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
/** Validate the entire list before returning results; fractional inches require explicit opt-in. */
export function convertList(
  text: string,
  settings: ConversionListSettings,
): ConversionListRow[] {
  if (settings.inchFormats && settings.category !== "length")
    throw new Error("Fractional inch lists require length units.");
  if (text.length > maximumListCharacters)
    throw new Error(
      `Use no more than ${maximumListCharacters.toLocaleString("en-US")} characters.`,
    );
  const lines = text
    .split(/\r\n?|\n/)
    .map((input, index) => ({ input: input.trim(), line: index + 1 }))
    .filter((row) => row.input !== "");
  if (lines.length > maximumListRows)
    throw new Error(`Use no more than ${maximumListRows} values.`);
  return lines.map(({ input, line }) => {
    if (settings.inchFormats) {
      try {
        const { value, result } = convertInchMeasurement(input, settings.from, settings.to);
        return { input, value, result, formatted: formatResult(result, settings.precision) };
      } catch (error) {
        throw new Error(`Line ${line}: ${error instanceof Error ? error.message : "Check this measurement."}`);
      }
    }
    if (!numeric.test(input))
      throw new Error(
        `Line ${line}: use a plain number without unit labels or grouping commas.`,
      );
    const value = Number(input);
    if (
      !Number.isFinite(value) ||
      (value === 0 && /[1-9]/.test(input.split(/e/i)[0]))
    )
      throw new Error(
        `Line ${line}: this number is outside the supported numeric range.`,
      );
    try {
      const result = convert(
        value,
        settings.category,
        settings.from,
        settings.to,
      );
      if (settings.category !== "temperature" && value !== 0 && result === 0)
        throw new Error(
          "The converted value is outside the supported numeric range.",
        );
      return {
        input,
        value,
        result,
        formatted: formatResult(result, settings.precision),
      };
    } catch (error) {
      throw new Error(
        `Line ${line}: ${error instanceof Error ? error.message : "Check this value."}`,
      );
    }
  });
}
export function conversionListCSV(
  rows: ConversionListRow[],
  source: string,
  target: string,
) {
  const cell = (value: string) => `"${value.replaceAll('"', '""')}"`;
  return [[source, target], ...rows.map((row) => [row.input, row.formatted])]
    .map((row) => row.map(cell).join(","))
    .join("\r\n");
}
