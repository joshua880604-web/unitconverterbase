/** Exact fractions of finite JavaScript decimal input values. */
export type Fraction = { n: bigint; d: bigint };
export function fraction(n: bigint, d = 1n): Fraction {
  if (d === 0n) throw new Error("A fraction denominator cannot be zero.");
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  let a = n < 0n ? -n : n;
  let b = d;
  while (b) {
    const remainder = a % b;
    a = b;
    b = remainder;
  }
  return { n: n / a, d: d / a };
}
export function decimal(value: number): Fraction {
  if (!Number.isFinite(value)) throw new Error("Enter a finite decimal value.");
  const [coefficient, power = "0"] = String(value).toLowerCase().split("e");
  const [whole, places = ""] = coefficient.split(".");
  const digits = BigInt(whole + places);
  const exponent = Number(power) - places.length;
  return exponent >= 0
    ? fraction(digits * 10n ** BigInt(exponent))
    : fraction(digits, 10n ** BigInt(-exponent));
}
export function multiply(a: Fraction, b: Fraction) {
  return fraction(a.n * b.n, a.d * b.d);
}
export function add(a: Fraction, b: Fraction) {
  return fraction(a.n * b.d + b.n * a.d, a.d * b.d);
}
export function subtract(a: Fraction, b: Fraction) {
  return fraction(a.n * b.d - b.n * a.d, a.d * b.d);
}
export function divide(a: Fraction, b: Fraction) {
  return fraction(a.n * b.d, a.d * b.n);
}
export function compare(a: Fraction, b: Fraction) {
  const difference = a.n * b.d - b.n * a.d;
  return difference < 0n ? -1 : difference > 0n ? 1 : 0;
}

/** Convert after rational arithmetic so small differences survive unit changes. */
export function fractionNumber(value: Fraction): number {
  if (value.n === 0n) return 0;
  const numerator = value.n < 0n ? -value.n : value.n;
  const order = numerator.toString().length - value.d.toString().length;
  const scale = 20 - order;
  const digits =
    scale >= 0
      ? (numerator * 10n ** BigInt(scale)) / value.d
      : numerator / (value.d * 10n ** BigInt(-scale));
  return Number(`${value.n < 0n ? "-" : ""}${digits}e${-scale}`);
}
