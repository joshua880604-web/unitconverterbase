import { getCategory } from "../data/units";
import { convert, formatResult } from "./conversion";
import { poundsOuncesToPounds, formatPoundsOunces } from "./pounds-ounces";
import { feetInchesToFeet, formatFeetInches } from "./feet-inches";
import { feetAndInchesToCm, cmToFeetAndInches, formatHeight } from "./height";
import { parseInchInput, convertInchMeasurement, fractionalInches, inchDenominators } from "./inch-fractions";

export interface ShareConfig {
  slug: string; path: string; title: string; category: string;
  height?: boolean; poundInput?: boolean; poundOutput?: boolean; feet?: boolean;
  inchFormats?: boolean;
  embedPath?: string; embedHeight?: number;
}
export interface CalculationState {
  v: 1; tool: string; from: string; to: string; p: number;
  mode: "decimal" | "pounds" | "feet" | "cm" | "height-feet" | "inch-fraction";
  value?: string; whole?: string; part?: string;
  out: "decimal" | "pounds" | "feet" | "inch-fraction";
  d?: number;
}
export const shareFragmentPrefix = "#ucb=";
export const maximumShareLength = 4096;
const keys = new Set(["v", "tool", "from", "to", "p", "mode", "value", "whole", "part", "out", "d"]);
const numeric = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
function number(value: unknown): number {
  if (typeof value !== "string" || value.length > 96 || !numeric.test(value)) throw new Error("Enter a valid number to share.");
  const result = Number(value);
  if (!Number.isFinite(result) || (result === 0 && /[1-9]/.test(value.split(/e/i)[0]))) throw new Error("The shared number is outside the supported range.");
  return result;
}
function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid shared calculation.");
  const record = value as Record<string, unknown>;
  if (Object.keys(record).some(key => !keys.has(key))) throw new Error("Unsupported shared setting.");
  return record;
}

/** Validate the entire state before any UI fields are changed. Results never travel in the link. */
export function validateCalculation(value: unknown, config: ShareConfig): CalculationState {
  const row = object(value);
  if (row.v !== 1 || row.tool !== config.slug || ![0, 2, 4, 6, 8, 10].includes(row.p as number)) throw new Error("Unsupported calculation version, tool or precision.");
  if (typeof row.from !== "string" || typeof row.to !== "string" || typeof row.mode !== "string" || typeof row.out !== "string") throw new Error("Incomplete shared calculation.");
  const units = getCategory(config.category).units;
  if (!units.some(unit => unit.id === row.from) || !units.some(unit => unit.id === row.to)) throw new Error("Choose units in the same category.");
  if (!["decimal", "pounds", "feet", "inch-fraction"].includes(row.out)) throw new Error("Unsupported result format.");
  if (config.height) {
    if (!((row.from === "cm" && row.to === "ft" && row.mode === "cm") || (row.from === "ft" && row.to === "cm" && row.mode === "height-feet")) || row.out !== "decimal") throw new Error("Invalid height direction.");
  } else if (row.mode !== "decimal" && !(row.mode === "pounds" && config.poundInput && row.from === "lb") && !(row.mode === "feet" && config.feet && row.from === "ft") && !(row.mode === "inch-fraction" && config.inchFormats && row.from === "inch")) throw new Error("Unsupported input format.");
  if (row.out === "pounds" && !(config.poundOutput && row.to === "lb")) throw new Error("Unsupported pound result.");
  if (row.out === "feet" && !(config.feet && row.to === "ft")) throw new Error("Unsupported foot result.");
  if (row.out === "inch-fraction") {
    if (!config.inchFormats || row.to !== "inch" || !(inchDenominators as readonly unknown[]).includes(row.d)) throw new Error("Unsupported inch fraction result.");
  } else if (row.d !== undefined) throw new Error("A fraction step requires a fractional inch result.");
  if (row.mode === "decimal" || row.mode === "cm" || row.mode === "inch-fraction") {
    if (row.mode === "inch-fraction") {
      if (typeof row.value !== "string") throw new Error("Enter a valid inch measurement.");
      parseInchInput(row.value);
    } else number(row.value);
    if (row.whole !== undefined || row.part !== undefined) throw new Error("Conflicting input fields.");
  } else {
    number(row.whole); number(row.part);
    if (row.value !== undefined) throw new Error("Conflicting input fields.");
  }
  const state = row as unknown as CalculationState;
  describeCalculation(state, config);
  return { v: 1, tool: state.tool, from: state.from, to: state.to, p: state.p, mode: state.mode,
    ...(state.value === undefined ? { whole: state.whole, part: state.part } : { value: state.value }), out: state.out,
    ...(state.out === "inch-fraction" ? { d: state.d } : {}) };
}

export function describeCalculation(state: CalculationState, config: ShareConfig) {
  const units = getCategory(config.category).units;
  const from = units.find(unit => unit.id === state.from)!;
  const to = units.find(unit => unit.id === state.to)!;
  let sourceValue: number;
  let sourceLabel: string;
  if (state.mode === "pounds") {
    sourceValue = poundsOuncesToPounds(number(state.whole), number(state.part));
    sourceLabel = `${state.whole} lb + ${state.part} oz`;
  } else if (state.mode === "feet" || state.mode === "height-feet") {
    sourceValue = feetInchesToFeet(number(state.whole), number(state.part));
    sourceLabel = `${state.whole} ft + ${state.part} in`;
  } else { sourceValue = state.mode === "inch-fraction" ? convertInchMeasurement(state.value!, state.from, state.from).value : number(state.value); sourceLabel = `${state.value} ${from.symbol}`; }
  const result = config.inchFormats ? convertInchMeasurement(state.value!, state.from, state.to).result : convert(sourceValue, config.category, state.from, state.to);
  if (config.category !== "temperature" && sourceValue !== 0 && result === 0) throw new Error("The converted value is outside the supported range.");
  let resultLabel = `${formatResult(result, state.p)} ${to.symbol}`;
  if (config.height) {
    const centimeters = state.from === "cm" ? sourceValue : feetAndInchesToCm(number(state.whole), number(state.part));
    cmToFeetAndInches(centimeters);
    resultLabel = state.from === "cm" ? formatHeight(centimeters, state.p) : `${formatResult(centimeters, state.p)} cm`;
  } else if (state.out === "pounds") resultLabel = formatPoundsOunces(result, state.p);
  else if (state.out === "feet") resultLabel = formatFeetInches(result, state.p);
  else if (state.out === "inch-fraction") {
    const rounded = fractionalInches(state.value!, state.from, state.d!);
    resultLabel = `${rounded.label} in (nearest 1/${state.d} in)`;
  }
  return { sourceValue, result, sourceLabel, resultLabel };
}

export function calculationFragment(state: CalculationState, config: ShareConfig): string {
  const fragment = shareFragmentPrefix + encodeURIComponent(JSON.stringify(validateCalculation(state, config)));
  if (fragment.length > maximumShareLength) throw new Error("This calculation link is too long.");
  return fragment;
}
export function readCalculationFragment(hash: string, config: ShareConfig): CalculationState | null {
  if (!hash.startsWith(shareFragmentPrefix)) return null;
  if (hash.length > maximumShareLength) throw new Error("The calculation link is too long.");
  return validateCalculation(JSON.parse(decodeURIComponent(hash.slice(shareFragmentPrefix.length))), config);
}
export function calculationURL(state: CalculationState, config: ShareConfig): string {
  return "https://unitconverterbase.com" + config.path + calculationFragment(state, config);
}
export function socialLinks(url: string, text: string) {
  return {
    whatsapp: "https://api.whatsapp.com/send?" + new URLSearchParams({ text: `${text}\n${url}` }),
    facebook: "https://www.facebook.com/sharer/sharer.php?" + new URLSearchParams({ u: url }),
    x: "https://twitter.com/intent/tweet?" + new URLSearchParams({ text, url }),
  };
}
export function embedCode(state: CalculationState, config: ShareConfig): string {
  if (!config.embedPath) throw new Error("Embedding is not available for this tool.");
  const url = "https://unitconverterbase.com" + config.embedPath + calculationFragment(state, config);
  const title = config.title.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return `<iframe src="${url}" title="${title} calculator" width="100%" height="${config.embedHeight ?? 800}" style="border:0;max-width:100%;" loading="lazy" referrerpolicy="no-referrer" allow="clipboard-write" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"></iframe>`;
}
