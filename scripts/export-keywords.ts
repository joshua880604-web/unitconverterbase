import { pageIntents } from "../src/data/search-intents";

function csvRow(values: string[]): string {
  return values.map((value) => `"${value.replaceAll('"', '""')}"`).join(",");
}
console.log(csvRow(["URL", "Page type", "Keyword type", "Keyword"]));
for (const page of pageIntents) {
  console.log(csvRow([page.url, page.kind, "primary", page.primaryKeyword]));
  for (const keyword of page.supportingKeywords) {
    console.log(csvRow([page.url, page.kind, "supporting", keyword]));
  }
}
