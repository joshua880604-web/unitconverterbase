import type { CategoryId } from "./units";
export interface Tool {
  seoName?: string;
  tableValues: number[];
  category: CategoryId;
  slug: string;
  name: string;
  from: string;
  to: string;
  description: string;
  formula: string;
  example: string;
  note: string;
  faq: { question: string; answer: string }[];
}
export const tools: Tool[] = [
  {
    category: "length",
    slug: "cm-to-inches",
    tableValues: [1, 2.54, 10, 15, 18, 20, 30, 40, 50, 60, 100],
    name: "cm to inches",
    from: "cm",
    to: "inch",
    description:
      "Convert centimeters to inches instantly. Use the exact 2.54 cm per inch definition, a conversion table, and practical measurement examples.",
    formula: "inches = centimeters ÷ 2.54",
    example: "A 30 cm ruler measures 30 ÷ 2.54 = 11.811 inches.",
    note: "For clothing or product dimensions, keep the unrounded measurement until the final step. One inch is defined as exactly 2.54 centimeters.",
    faq: [
      {
        question: "How many inches are in 1 cm?",
        answer:
          "One centimeter is approximately 0.3937007874 inches. Divide any centimeter measurement by 2.54 to get inches.",
      },
      {
        question: "Is 30 cm exactly 12 inches?",
        answer:
          "No. 30 cm is approximately 11.811 inches. Exactly 12 inches equals 30.48 cm.",
      },
    ],
  },
  {
    category: "length",
    slug: "inches-to-cm",
    tableValues: [1, 2, 5, 10, 12, 24, 36],
    name: "inches to cm",
    from: "inch",
    to: "cm",
    description:
      "Convert inches to centimeters using the exact factor of 2.54. Find a quick table and guidance for screen sizes and everyday measurements.",
    formula: "centimeters = inches × 2.54",
    example: "A 24-inch measurement is 24 × 2.54 = 60.96 cm.",
    note: "Screen sizes usually refer to the diagonal. Converting a screen diagonal to centimeters does not give its width or height.",
    faq: [
      {
        question: "How many centimeters are in an inch?",
        answer:
          "One international inch equals exactly 2.54 cm. This definition makes the conversion factor exact.",
      },
      {
        question: "How do I enter fractional inches?",
        answer:
          "Enter the fraction as a decimal. For example, 5½ inches is 5.5, which equals 13.97 cm.",
      },
    ],
  },
  {
    category: "length",
    slug: "mm-to-inches",
    tableValues: [1, 5, 6, 8, 10, 12, 25.4],
    name: "mm to inches",
    from: "mm",
    to: "inch",
    description:
      "Convert millimeters to decimal inches for parts, tools, and technical dimensions. Includes the formula, examples, and a common conversion table.",
    formula: "inches = millimeters ÷ 25.4",
    example: "A 10 mm dimension equals 10 ÷ 25.4 = 0.393701 inches.",
    note: "Decimal inches help compare metric dimensions, but a nearby fractional tool size may have a different fit. Check the original tolerance before selecting hardware.",
    faq: [
      {
        question: "Is 25 mm the same as 1 inch?",
        answer:
          "25 mm is approximately 0.984252 inches. One inch is exactly 25.4 mm.",
      },
      {
        question: "Does this give fractional inches?",
        answer:
          "The calculator returns decimal inches. For a fractional specification, round to the required denominator and check that the rounding fits your tolerance.",
      },
    ],
  },
  {
    category: "length",
    slug: "feet-to-meters",
    tableValues: [1, 3, 5, 5.5, 6, 10, 100],
    name: "feet to meters",
    from: "ft",
    to: "m",
    description:
      "Convert feet to meters with the exact international foot definition. View useful reference values and learn how to handle feet and inches.",
    formula: "meters = feet × 0.3048",
    example: "A 6-foot length equals 6 × 0.3048 = 1.8288 m.",
    note: "This tool uses the international foot. Historical US survey feet use a slightly different definition and may appear in older surveying records.",
    faq: [
      {
        question: "How do I convert feet and inches?",
        answer:
          "First divide the inches by 12 and add that to the feet. For 5 feet 6 inches, enter 5.5 feet to get 1.6764 meters.",
      },
      {
        question: "Is the foot-to-meter factor exact?",
        answer: "Yes. The international foot is exactly 0.3048 meters.",
      },
    ],
  },
  {
    category: "weight",
    slug: "kg-to-lbs",
    tableValues: [1, 10, 15, 23, 32, 50, 60, 70, 80, 100],
    name: "kg to lbs",
    from: "kg",
    to: "lb",
    description:
      "Convert kilograms to pounds for body weight, luggage, and shipping. Includes an accurate calculator, formula, and reference table.",
    formula: "pounds = kilograms ÷ 0.45359237",
    example: "A 23 kg bag weighs approximately 50.7063 lb.",
    note: "The pound used here is the international avoirdupois pound, defined as exactly 0.45359237 kilograms. Shipping weight limits may use their own rounding rules.",
    faq: [
      {
        question: "Is 1 kg equal to 2.2 pounds?",
        answer:
          "2.2 pounds is a rough estimate. One kilogram is approximately 2.2046226218 pounds.",
      },
      {
        question: "Why is the category called weight?",
        answer:
          "Kilograms and pounds here measure mass. Everyday use calls this weight. Calculating force requires gravitational acceleration and force units such as newtons.",
      },
    ],
  },
  {
    category: "weight",
    slug: "lbs-to-kg",
    tableValues: [1, 10, 50, 100, 150, 180, 200],
    name: "lbs to kg",
    from: "lb",
    to: "kg",
    description:
      "Convert pounds to kilograms instantly using the exact international pound definition. Check common values for fitness, travel, and parcels.",
    formula: "kilograms = pounds × 0.45359237",
    example: "150 lb equals 150 × 0.45359237 = 68.0388555 kg.",
    note: "The abbreviations lb and lbs refer to the same pound unit. For a weight limit, compare the unrounded value before rounding for display.",
    faq: [
      {
        question: "How many kilograms are in a pound?",
        answer: "One avoirdupois pound equals exactly 0.45359237 kg.",
      },
      {
        question: "Can I enter pounds and ounces?",
        answer:
          "Convert ounces to a fraction of a pound first. 10 lb 8 oz is 10.5 lb because 16 ounces equal one pound.",
      },
    ],
  },
  {
    category: "weight",
    slug: "grams-to-ounces",
    tableValues: [1, 10, 28.349523125, 50, 100, 250, 500],
    name: "grams to ounces",
    from: "g",
    to: "oz",
    description:
      "Convert grams to weight ounces for recipes and packages. Get decimal ounce results and learn the difference between ounces and fluid ounces.",
    formula: "ounces = grams ÷ 28.349523125",
    example: "100 g is approximately 3.527396 ounces.",
    note: "This conversion uses avoirdupois ounces of mass. Fluid ounces measure volume, and troy ounces used for precious metals have a different mass.",
    faq: [
      {
        question: "Is a weight ounce the same as a fluid ounce?",
        answer:
          "No. An ounce measures mass here. A fluid ounce measures volume. Converting between them requires the density of the substance.",
      },
      {
        question: "How many grams are in an ounce?",
        answer:
          "One avoirdupois ounce equals exactly 28.349523125 grams. One troy ounce equals 31.1034768 grams.",
      },
    ],
  },
  {
    category: "temperature",
    slug: "celsius-to-fahrenheit",
    tableValues: [-40, 0, 18, 20, 24, 25, 30, 37, 100, 180, 200],
    name: "Celsius to Fahrenheit",
    from: "c",
    to: "f",
    description:
      "Convert Celsius to Fahrenheit with the correct scale offset. Compare weather, freezing, boiling, and common temperature readings.",
    formula: "°F = (°C × 9/5) + 32",
    example: "A temperature of 20 °C equals (20 × 1.8) + 32 = 68 °F.",
    note: "This formula converts absolute temperature readings. A change of 1 °C corresponds to a change of 1.8 °F without adding 32.",
    faq: [
      {
        question: "What is 30 °C in Fahrenheit?",
        answer:
          "30 °C equals 86 °F. Multiply 30 by 1.8 to get 54, then add 32. This is a common warm-weather temperature.",
      },
      {
        question: "At what temperature do the scales match?",
        answer:
          "Celsius and Fahrenheit have the same numerical reading at −40 degrees.",
      },
    ],
  },
  {
    category: "temperature",
    slug: "fahrenheit-to-celsius",
    tableValues: [-40, 32, 50, 68, 80, 98.6, 212],
    name: "Fahrenheit to Celsius",
    from: "f",
    to: "c",
    description:
      "Convert Fahrenheit to Celsius instantly. Use the correct subtract-32 formula with common weather and temperature reference values.",
    formula: "°C = (°F − 32) × 5/9",
    example: "A reading of 77 °F equals (77 − 32) × 5/9 = 25 °C.",
    note: "Subtract 32 before multiplying by 5/9. This order is essential because Fahrenheit and Celsius have different zero points.",
    faq: [
      {
        question: "What is 98.6 °F in Celsius?",
        answer:
          "98.6 °F equals 37 °C. Actual human body temperature varies with the person, time, and measurement method.",
      },
      {
        question: "Is 100 °F the boiling point of water?",
        answer:
          "No. 100 °F is approximately 37.778 °C. Water boils at 212 °F, or 100 °C, at standard atmospheric pressure.",
      },
    ],
  },
  {
    category: "volume",
    slug: "liters-to-us-gallons",
    tableValues: [1, 2, 3, 3.785411784, 5, 10, 20, 50, 100],
    seoName: "Liters to Gallons (US)",
    name: "liters to US gallons",
    from: "l",
    to: "usgal",
    description:
      "Convert liters to US liquid gallons with the exact gallon definition. Includes fuel and container examples and a clear Imperial gallon comparison.",
    formula: "US gallons = liters ÷ 3.785411784",
    example: "A 50 L tank holds approximately 13.208603 US liquid gallons.",
    note: "A US liquid gallon is exactly 3.785411784 L. An Imperial gallon is exactly 4.54609 L. Choose Imperial gallons in the calculator when working with UK gallon specifications.",
    faq: [
      {
        question: "Are US and Imperial gallons interchangeable?",
        answer:
          "No. An Imperial gallon is about 20.095% larger than a US liquid gallon. Always check which gallon your source uses.",
      },
      {
        question: "Does this use US dry gallons?",
        answer:
          "No. This page uses US liquid gallons, commonly used for fuel and liquids. A US dry gallon is a different volume unit.",
      },
    ],
  },
  {
    category: "volume",
    slug: "us-gallons-to-liters",
    tableValues: [1, 2, 5, 10, 20, 50, 100],
    seoName: "Gallons to Liters (US)",
    name: "US gallons to liters",
    from: "usgal",
    to: "l",
    description:
      "Convert US liquid gallons to liters for fuel, aquariums, and containers. See exact definitions, useful examples, and common reference values.",
    formula: "liters = US gallons × 3.785411784",
    example: "10 US liquid gallons equals 37.85411784 L.",
    note: "Check the gallon system printed on a container. For example, 10 Imperial gallons holds 45.4609 L, a larger volume than 10 US gallons.",
    faq: [
      {
        question: "How many liters are in one US gallon?",
        answer: "One US liquid gallon is exactly 3.785411784 liters.",
      },
      {
        question: "Can I use this to convert fuel prices?",
        answer:
          "This tool converts volume. To compare a price per US gallon with a price per liter in the same currency, divide the price per gallon by 3.785411784.",
      },
    ],
  },
  {
    category: "volume",
    slug: "cubic-feet-to-cubic-yards",
    tableValues: [1, 9, 27, 30, 54, 81, 100],
    name: "cubic feet to cubic yards",
    from: "ft3",
    to: "yd3",
    description:
      "Convert cubic feet to cubic yards for soil, mulch, concrete, and bulk materials. Learn why the factor is 27 and check common volumes.",
    formula: "cubic yards = cubic feet ÷ 27",
    example:
      "A 10 ft × 6 ft × 0.5 ft space is 30 ft³, or approximately 1.111111 yd³.",
    note: "Measure length, width, and depth in feet before multiplying them. Divide a depth in inches by 12 first. Material settling and waste allowances require separate estimates.",
    faq: [
      {
        question: "Why are there 27 cubic feet in a cubic yard?",
        answer:
          "A yard is 3 feet. A cube one yard on each side has a volume of 3 × 3 × 3 = 27 cubic feet.",
      },
      {
        question: "Can I convert square feet directly to cubic yards?",
        answer:
          "You also need depth. Multiply area in square feet by depth in feet, then divide by 27. For example, 120 square feet at a depth of 4 inches needs 120 × (4 ÷ 12) ÷ 27 = approximately 1.481481 cubic yards before any waste allowance.",
      },
    ],
  },
];
export const toolUrl = (tool: Tool) => `/${tool.category}/${tool.slug}/`;

// Homepage order follows US search demand in the supplied December 2026 Semrush bulk export.
const popularSlugs = [
  "cm-to-inches",
  "kg-to-lbs",
  "mm-to-inches",
  "celsius-to-fahrenheit",
  "fahrenheit-to-celsius",
  "lbs-to-kg",
  "inches-to-cm",
  "grams-to-ounces",
  "feet-to-meters",
  "liters-to-us-gallons",
  "us-gallons-to-liters",
  "cubic-feet-to-cubic-yards",
];
export const popularTools = popularSlugs.map((slug) =>
  tools.find((tool) => tool.slug === slug)!,
);
