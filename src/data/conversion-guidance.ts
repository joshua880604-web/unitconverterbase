export const conversionGuidance = {
  cm: {
    title: "Use the inch result for the measurement you actually have",
    paragraphs: [
      "The centimeter-to-inch definition is exact: divide by 2.54. A shortened multiplier such as 0.39 is useful for a rough mental estimate but can lose enough length to affect a close fit. Keep the original centimeter measurement when comparing it with a specification.",
      "The result is decimal inches. The digits after the point are fractions of an inch, not separate inch marks: 15.75 inches is 15¾ inches. A decimal-place setting is not a ruler fraction setting. Choose any fractional rounding separately according to the precision your task needs.",
      "Convert each product dimension separately. A screen diagonal does not determine its width or height without its aspect ratio, and converting one edge does not convert an area or volume. Use Convert a list to handle several recorded lengths with the same unit pair.",
    ],
  },
  kg: {
    title: "Read decimal pounds and compare limits carefully",
    paragraphs: [
      "This tool uses avoirdupois pounds of mass: one pound is exactly 0.45359237 kg. The shortcut kg × 2.2 is approximate. Use the full conversion when checking a limit or comparing records, then choose an appropriate final display precision.",
      "Decimal pounds are not pounds followed by ounces. For example, 10.5 lb means 10 lb 8 oz because the fractional 0.5 pound is multiplied by 16. It does not mean 10 lb 5 oz. This converter’s result remains in decimal pounds.",
      "A converted reading and a carrier’s permitted limit are separate facts. A 23 kg reading is about 50.7063 lb and is above 50 lb; rounding it for display does not change that comparison. Use the stated limit and weighing procedure for your actual booking. For several readings, the list converts each entry independently and does not add their weights.",
    ],
  },
};
