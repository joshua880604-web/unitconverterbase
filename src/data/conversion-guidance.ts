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
  mm: {
    title: "Keep the precision needed for a small dimension",
    paragraphs: [
      "One international inch is exactly 25.4 mm, so millimeters are divided by 25.4. Use the full factor when checking a drawing. A shortened multiplier is an approximation, even when its rounded result looks close.",
      "Decimal places controls the displayed inch value, not the original measurement. A 0.01 mm difference is approximately 0.000394 in; a short display can hide that difference. Retain enough digits for the comparison, then follow the specified tolerance. Extra decimal places do not make the measured part more accurate.",
      "A nearby fractional-inch size is not automatically an interchangeable part. For example, ¼ inch is 6.35 mm, which differs from 6 mm by 0.35 mm. This converter returns decimal inches; rounding to a ruler fraction and deciding whether a part fits are separate steps. Use the list for several recorded dimensions, converting each independently.",
    ],
  },
  temperature: {
    title: "Convert temperature readings with the correct offset",
    paragraphs: [
      "For an absolute Celsius reading, multiply by 1.8 and add 32. The conversion pairs 0 °C with 32 °F, 100 °C with 212 °F, and -40 °C with -40 °F. The offset is essential: multiplying a reading by 1.8 alone changes its meaning.",
      "A temperature difference is a different quantity. An increase of 10 Celsius degrees is an increase of 18 Fahrenheit degrees, without adding 32. Both the main converter and the list on this page handle absolute readings, not differences or rates of temperature change.",
      "Negative Celsius readings are supported, but absolute temperatures below -273.15 °C, -459.67 °F or 0 K are rejected before rounding. Those three boundary values describe absolute zero. Changing units or display precision does not relax the limit. For weather or oven readings, humidity, wind effects, calibration and fan adjustments are separate from the unit conversion.",
    ],
  },
  liters: {
    title: "Choose the gallon definition before reading the result",
    paragraphs: [
      "For US liquid gallons, divide the liter volume by exactly 3.785411784. For Imperial gallons, divide it by exactly 4.54609. The larger Imperial unit gives a smaller gallon count for the same liquid volume. For example, 20 L is approximately 5.283441 US gal or 4.399385 Imp gal.",
      "The calculator defaults to US liquid gallons. Check the specification rather than inferring the unit from the word gallon alone. US dry gallons are a separate unit and are not offered here. The list uses one selected unit pair for every row, so convert records from different gallon systems separately.",
      "This is a volume conversion, not a fuel-price or fuel-economy calculation. To compare a price per liter with a price per US gallon in the same currency, multiply the price per liter by 3.785411784. A tank’s usable capacity, fill level and any temperature correction of the measured liquid remain separate from the unit factor.",
    ],
  },
  gallons: {
    title: "Keep the source gallon system with every volume record",
    paragraphs: [
      "Multiply US liquid gallons by exactly 3.785411784 to get liters. Multiply Imperial gallons by exactly 4.54609 instead. A label reading 20 gallons therefore represents 75.70823568 L in the US liquid system or 90.9218 L in the Imperial system. The difference comes from the unit definition, not display rounding.",
      "A fractional gallon is a decimal volume: 1.5 US gal means one and a half US liquid gallons, or 5.678117676 L. Keep the decimal fraction when copying a measurement; rounding to whole gallons changes the recorded volume. Record one plain number per list row and select the matching source unit. Split US and Imperial records into separate lists rather than mixing them under one selection.",
      "Converting a nominal aquarium or container label does not measure its contents. Fill height, internal dimensions, substrate and other contents can reduce the amount of liquid present. For a task that depends on actual liquid volume, use a measured volume. Density is needed to convert that volume to mass; no single gallons-to-kilograms factor applies to every liquid.",
    ],
  },
};
