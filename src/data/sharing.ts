import type { Tool } from "./tools";
import type { ToolContent } from "./tool-content";
import type { ShareConfig } from "../lib/calculation-share";

export const embedSlugs = ["cm-to-inches", "lbs-to-kg", "fahrenheit-to-celsius"] as const;
export function shareConfig(tool: Tool, content: ToolContent): ShareConfig {
  return { slug: tool.slug, path: `/${tool.category}/${tool.slug}/`, title: content.heading ?? tool.name,
    category: tool.category, height: tool.presentation === "height",
    poundInput: !!content.allowPoundsOunces, poundOutput: !!content.allowPoundsOuncesResult,
    feet: !!content.feetMeterGuide,
    inchFormats: !!content.inchFormats,
    ...(embedSlugs.some(slug => slug === tool.slug) ? { embedPath: `/embed/${tool.category}/${tool.slug}/`, embedHeight: tool.slug === "lbs-to-kg" ? 820 : 650 } : {}) };
}
