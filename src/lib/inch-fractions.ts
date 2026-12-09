import { getCategory } from "../data/units";
import { decimal, fraction, multiply, divide, subtract, compare, fractionNumber, type Fraction } from "./decimal-fraction";

export const inchDenominators = [16, 32, 64] as const;
export const plainMeasurement = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
const vulgar: Record<string, string> = { "¼": "1/4", "½": "1/2", "¾": "3/4", "⅛": "1/8", "⅜": "3/8", "⅝": "5/8", "⅞": "7/8" };

function checked(value: Fraction): Fraction {
  const numeric = fractionNumber(value);
  if (!Number.isFinite(numeric) || (value.n !== 0n && numeric === 0)) throw new Error("This measurement is outside the supported numeric range.");
  return value;
}
function plain(text: string): Fraction {
  if (!plainMeasurement.test(text)) throw new Error("Enter a plain decimal number. Fractions are supported when the source unit is Inches.");
  const value = Number(text);
  if (!Number.isFinite(value) || (value === 0 && /[1-9]/.test(text.split(/e/i)[0]))) throw new Error("This measurement is outside the supported numeric range.");
  const [coefficient, power = "0"] = text.toLowerCase().split("e");
  const negative = coefficient.startsWith("-");
  const [whole, places = ""] = coefficient.replace(/^[+-]/, "").split(".");
  const digits = BigInt((whole || "0") + places);
  // A zero with a large exponent is still zero; never allocate an exponent-sized integer for it.
  if (digits === 0n) return fraction(0n);
  const exponent = Number(power) - places.length;
  if (Math.abs(exponent) > 500) throw new Error("This measurement is outside the supported numeric range.");
  const signed = negative ? -digits : digits;
  return checked(exponent >= 0 ? fraction(signed * 10n ** BigInt(exponent)) : fraction(signed, 10n ** BigInt(-exponent)));
}

/** A measurement grammar, never a JavaScript expression evaluator. */
export function parseInchInput(input: string): Fraction {
  if (input.length > 96) throw new Error("Use a measurement of at most 96 characters.");
  const text = input.trim().replace(/−/g, "-").replace(/⁄/g, "/")
    .replace(/(\d)([¼½¾⅛⅜⅝⅞])/g, "$1 $2").replace(/[¼½¾⅛⅜⅝⅞]/g, symbol => vulgar[symbol]);
  if (plainMeasurement.test(text)) return plain(text);
  const match = /^([+-]?)(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/.exec(text);
  if (!match) throw new Error("Enter decimal inches, a fraction such as 1/8, or a mixed number such as 1 1/4. Do not include unit labels or arithmetic.");
  const denominator = BigInt(match[4]);
  if (denominator === 0n) throw new Error("A fraction denominator cannot be zero.");
  const numerator = BigInt(match[2] ?? "0") * denominator + BigInt(match[3]);
  return checked(fraction(match[1] === "-" ? -numerator : numerator, denominator));
}

function sourceFraction(input: string, from: string) {
  if (!input.trim() || input.length > 96) throw new Error("Enter a measurement of at most 96 characters.");
  return from === "inch" ? parseInchInput(input) : plain(input.trim());
}
function factor(id: string) {
  const unit = getCategory("length").units.find(unit => unit.id === id);
  if (!unit) throw new Error("Choose a supported length unit.");
  return decimal(unit.factor);
}

export function convertInchMeasurement(input: string, from: string, to: string) {
  const source = sourceFraction(input, from);
  const target = checked(divide(multiply(source, factor(from)), factor(to)));
  return { value: fractionNumber(source), result: fractionNumber(target) };
}

/** Round on the selected ruler grid using exact rational arithmetic; ties go away from zero. */
export function fractionalInches(input: string, from: string, denominator: number) {
  if (!(inchDenominators as readonly number[]).includes(denominator)) throw new Error("Choose a fraction step of 1/16, 1/32 or 1/64 inch.");
  const inches = divide(multiply(sourceFraction(input, from), factor(from)), factor("inch"));
  const absolute = inches.n < 0n ? -inches.n : inches.n;
  const grid = BigInt(denominator);
  if (absolute * grid > BigInt(Number.MAX_SAFE_INTEGER) * inches.d) throw new Error("This measurement is too large for the selected fraction step. Choose Decimal inches or a smaller value.");
  const ticks = (2n * absolute * grid + inches.d) / (2n * inches.d);
  const rounded = fraction(inches.n < 0n ? -ticks : ticks, grid);
  const absoluteRounded = rounded.n < 0n ? -rounded.n : rounded.n;
  const whole = absoluteRounded / rounded.d;
  const remainder = absoluteRounded % rounded.d;
  const magnitude = remainder === 0n ? String(whole) : whole === 0n ? `${remainder}/${rounded.d}` : `${whole} ${remainder}/${rounded.d}`;
  const label = rounded.n < 0n ? `-${magnitude}` : magnitude;
  const millimeters = multiply(rounded, decimal(25.4));
  const difference = subtract(millimeters, multiply(inches, decimal(25.4)));
  return { label, denominator, exact: compare(rounded, inches) === 0, representedMillimeters: fractionNumber(millimeters), differenceMillimeters: fractionNumber(difference) };
}
