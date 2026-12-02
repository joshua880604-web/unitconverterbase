import type { Tool } from "../data/tools";
import { convert, formatResult } from "./conversion";
import { formatHeight } from "./height";

/** Compound-height source values are stored as decimal feet in editorial data. */
export function formatToolNumber(
  value: number,
  tool: Tool,
  unitId: string,
  precision = 4,
): string {
  if (tool.presentation === "height" && unitId === "ft") {
    return formatHeight(convert(value, "length", "ft", "cm"), precision);
  }
  return formatResult(value, precision);
}
