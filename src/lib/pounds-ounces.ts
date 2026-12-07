/** Compound input is nonnegative whole pounds plus nonnegative decimal ounces. */
export class PoundsOuncesError extends Error {
  constructor(public field: "pounds" | "ounces" | "amount", message: string) {
    super(message);
    this.name = "PoundsOuncesError";
  }
}

export function poundsOuncesToPounds(pounds: number, ounces: number): number {
  if (!Number.isSafeInteger(pounds) || pounds < 0)
    throw new PoundsOuncesError("pounds", "Enter a nonnegative whole number of pounds within the supported range.");
  if (!Number.isFinite(ounces) || ounces < 0)
    throw new PoundsOuncesError("ounces", "Enter a nonnegative number of ounces.");
  const fraction = ounces / 16;
  const total = pounds + fraction;
  if (!Number.isFinite(total) || total > Number.MAX_SAFE_INTEGER)
    throw new PoundsOuncesError("amount", "This amount is too large for pounds + ounces input. Use decimal pounds instead.");
  if (ounces > 0 && (fraction === 0 || total === pounds))
    throw new PoundsOuncesError("ounces", "The ounce amount is too small to retain at this pound value. Use a representable measurement.");
  return Object.is(total, -0) ? 0 : total;
}

/** Preserve the numeric value when switching formats; tidy residue only on an exact round trip. */
export function splitDecimalPounds(value: number): { pounds: number; ounces: number } {
  if (!Number.isFinite(value) || value < 0 || value > Number.MAX_SAFE_INTEGER)
    throw new PoundsOuncesError("amount", "Pounds + ounces requires a nonnegative amount within its supported range. Use decimal pounds for this value.");
  const pounds = Math.floor(value);
  const rawOunces = (value - pounds) * 16;
  const tidyOunces = Number(rawOunces.toPrecision(12));
  const ounces = pounds + tidyOunces / 16 === value ? tidyOunces : rawOunces;
  return { pounds: Object.is(pounds, -0) ? 0 : pounds, ounces };
}

/** Round only the displayed remainder; the conversion's raw value stays separate. */
export function formatPoundsOunces(value: number, precision = 4): string {
  if (!Number.isInteger(precision) || precision < 0 || precision > 10)
    throw new Error("Invalid precision.");
  const parts = splitDecimalPounds(value);
  let pounds = parts.pounds;
  let ounceText = parts.ounces.toLocaleString("en-US", { maximumFractionDigits: precision });
  const roundedOunces = Number(ounceText.replaceAll(",", ""));
  if (roundedOunces >= 16) {
    pounds++;
    if (!Number.isSafeInteger(pounds))
      throw new PoundsOuncesError("amount", "This rounded result is outside the pounds + ounces range. Use decimal pounds.");
    ounceText = "0";
  } else if (pounds === 0 && parts.ounces > 0 && roundedOunces === 0) {
    // Keep genuinely tiny nonzero masses visible, as the ordinary converter does.
    ounceText = parts.ounces.toExponential(precision);
  }
  return `${pounds.toLocaleString("en-US", { maximumFractionDigits: 0 })} lb ${ounceText} oz`;
}
