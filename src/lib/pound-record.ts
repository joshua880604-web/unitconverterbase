import { poundsOuncesToPounds } from "./pounds-ounces";

export const maximumPoundRecordLength = 120;
/** One explicit avoirdupois record. No unlabeled decimals, expressions, or inferred units. */
export function parsePoundRecord(text: string) {
  if (text.length > maximumPoundRecordLength) throw new Error(`Use one record of at most ${maximumPoundRecordLength} characters.`);
  const match = /^(?:(\d+)\s*(?:lbs?|pounds?)\s*)?(?:((?:\d+(?:\.\d+)?|\.\d+))\s*(?:oz|ounces?))?$/i.exec(text.trim());
  if (!match || (match[1] === undefined && match[2] === undefined)) throw new Error("Use explicit units, such as 7 lb 13 oz, 7 lb or 8.5 oz. Pounds must be whole; do not include a conversion request or arithmetic.");
  const pounds = match[1] ?? "0";
  const ounces = match[2] ?? "0";
  if (pounds.length > 96 || ounces.length > 96) throw new Error("Use no more than 96 characters in each numeric part.");
  const ounceValue = Number(ounces);
  if (ounceValue === 0 && /[1-9]/.test(ounces)) throw new Error("The ounce amount is outside the supported numeric range.");
  const value = poundsOuncesToPounds(Number(pounds), ounceValue);
  return { pounds, ounces, value };
}
