import { convert } from "./conversion";
import { convertList, type ConversionListSettings } from "./conversion-list";

export interface SwapMemory {
  category: string; from: string; to: string; value: number; result: number;
}
export function swapConversion(value: number, category: string, from: string, to: string, previous?: SwapMemory | null) {
  // Validate the source even when an exact reverse can restore its prior value.
  let result = convert(value, category, from, to);
  if (category !== "temperature" && value !== 0 && result === 0)
    throw new Error("The converted value is outside the supported numeric range.");
  // Remove arithmetic residue only if the concise value reverses to the exact input.
  const concise = Number(result.toPrecision(15));
  if (Number.isFinite(concise)) {
    try { if (convert(concise, category, to, from) === value) result = concise; }
    catch { /* A tidied candidate cannot invalidate the full result. */ }
  }
  if (previous && previous.category === category && previous.from === to && previous.to === from && previous.result === value)
    result = previous.value;
  return { value: result, memory: { category, from, to, value, result } satisfies SwapMemory };
}

export interface ListSwapMemory {
  category: string; from: string; to: string; original: string; swapped: string;
  inchFormats?: boolean;
}
export function swapConversionList(text: string, settings: ConversionListSettings, previous?: ListSwapMemory | null) {
  const rows = convertList(text, settings);
  let swapped: string;
  if (previous && previous.category === settings.category && previous.from === settings.to && previous.to === settings.from && previous.swapped === text && Boolean(previous.inchFormats) === Boolean(settings.inchFormats)) {
    swapped = previous.original;
  } else {
    let index = 0;
    swapped = text.split(/\r\n?|\n/).map(line => {
      const trimmed = line.trim();
      if (!trimmed) return line;
      const row = rows[index++];
      return line.replace(trimmed, String(settings.inchFormats ? row.result : swapConversion(row.value, settings.category, settings.from, settings.to).value));
    }).join("\n");
  }
  return { text: swapped, memory: { category: settings.category, from: settings.from, to: settings.to, original: text, swapped, ...(settings.inchFormats ? { inchFormats: true } : {}) } satisfies ListSwapMemory };
}
