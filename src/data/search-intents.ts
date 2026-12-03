import { constructionTools, constructionUrl } from "./construction";
import { formatToolNumber } from "../lib/tool-display";
import { informationPages } from "./site";
import { categories } from "./units";
import { tools, toolUrl } from "./tools";
import { toolContent } from "./tool-content";

export interface PageIntent {
  url: string;
  label: string;
  kind: "home" | "category" | "tool" | "information" | "calculator";
  primaryKeyword: string;
  supportingKeywords: string[];
}

export const pageIntents: PageIntent[] = [
  {
    url: "/",
    label: "Unit Converter Base",
    kind: "home",
    primaryKeyword: "unit converter",
    supportingKeywords: [
      "unit conversion calculator",
      "unit conversion",
      "online unit converter",
    ],
  },
  ...informationPages.map((page) => ({
    url: `/${page.slug}/`,
    label: page.title,
    kind: "information" as const,
    primaryKeyword: page.primaryKeyword,
    supportingKeywords: [],
  })),
  ...categories.map((category) => ({
    url: `/${category.id}/`,
    label: `${category.name} converter`,
    kind: "category" as const,
    primaryKeyword: `${category.name.toLowerCase()} converter`,
    supportingKeywords: [
      `${category.name.toLowerCase()} conversion calculator`,
      ...category.units.flatMap((unit) => [
        unit.name.toLowerCase(),
        unit.symbol.toLowerCase(),
      ]),
    ],
  })),
  {
    url: "/construction/",
    label: "Construction calculators",
    kind: "category",
    primaryKeyword: "construction calculators",
    supportingKeywords: ["construction calculation tools"],
  },
  ...constructionTools.map((tool) => ({
    url: constructionUrl(tool),
    label: tool.name,
    kind: "calculator" as const,
    primaryKeyword: tool.primaryKeyword,
    supportingKeywords: [
      ...tool.aliases,
      ...tool.faqs.map((faq) => faq.question),
    ],
  })),
  ...tools.map((tool) => {
    const content = toolContent[tool.slug];
    const values = [...new Set([...tool.tableValues, ...content.quickValues])];
    return {
      url: toolUrl(tool),
      label: tool.seoName ?? tool.name,
      kind: "tool" as const,
      primaryKeyword: content.primaryKeyword,
      supportingKeywords: [
        ...content.aliases,
        `how to convert ${content.primaryKeyword}`,
        ...tool.faq.map((faq) => faq.question),
        ...content.extraFaq.map((faq) => faq.question),
        ...values.flatMap((value) => {
          if (tool.presentation === "height" && tool.from === "ft") {
            const height = formatToolNumber(value, tool, tool.from);
            return [
              `${height} to cm`,
              `${height.replace(" ft ", " feet ").replace(" in", " inches")} to cm`,
            ];
          }
          return [`${value} ${content.primaryKeyword}`];
        }),
      ],
    };
  }),
];
