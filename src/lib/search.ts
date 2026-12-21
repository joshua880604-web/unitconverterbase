export interface SearchEntry {
  name: string;
  url: string;
  text: string;
  keywords: string[];
}

const aliases: Record<string, string> = {
  lb: "lbs", pound: "lbs", pounds: "lbs", kilogram: "kg", kilograms: "kg", kilos: "kg",
  g: "grams", gram: "grams", oz: "ounces", ounce: "ounces",
  in: "inches", inch: "inches", millimeter: "mm", millimeters: "mm",
  centimeter: "cm", centimeters: "cm", ft: "feet", foot: "feet",
  meter: "meters", mi: "miles", mile: "miles", kilometer: "km", kilometers: "km",
  gal: "gallons", gallon: "gallons", l: "liters", liter: "liters",
  "fl oz": "us fl oz", "fluid ounces": "us fl oz",
  sqft: "square feet", sqm: "square meters", "sq ft": "square feet", "sq m": "square meters",
};

function unit(name: string) {
  return Object.hasOwn(aliases, name) ? aliases[name] : name;
}

// Only normalize complete directional requests. In "1in in mm" the first "in"
// is a unit, while the second separates the source from the destination.
function direction(query: string) {
  const pair = query
    .replace(/^convert /, "")
    .replace(/ (converter|conversion|calculator)$/, "")
    .replace(/^[+-]?(?:\d+\s+)?(?:\d+\/\d+|\d*\.\d+|\d+) /, "")
    .split(/ (?:to|into|in) /);
  if (pair.length !== 2) return "";
  const [from, to] = pair;
  if (/^lbs? \d+(?:\.\d+)? oz$/.test(from)) return "lbs to " + unit(to);
  if (/^(?:ft|feet) \d+(?:\.\d+)? (?:in|inches)$/.test(from) && unit(to) === "cm")
    return "feet and inches to cm";
  return unit(from) + " to " + unit(to);
}

export function searchTools(entries: SearchEntry[], query: string) {
  const spaced = query.replace(/(\d)(?=[a-z])|([a-z])(?=\d)/g, "$& ").replace(/\s+/g, " ");
  const key = direction(spaced);
  const words = spaced.split(" ");
  return entries.map(entry => {
    const score = entry.keywords.includes(query) ? 4
      : entry.keywords.includes(spaced) ? 3
      : key && direction(entry.keywords[0]) === key ? 2
      : entry.url !== "/#categories" && words.every(word => entry.text.includes(word)) ? 1 : 0;
    return { entry, score };
  }).filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map(item => item.entry);
}
