import type { CategoryId } from "./units";
export interface Tool {
  /** Height data uses decimal feet internally and separate feet/inches in the interface. */
  presentation?: "height";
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
      "Convert inches to cm with live results, lists, CSV and loadable fractions. Follow mixed inch lengths, screen diagonals and an illustrative tolerance example.",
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
      "Convert mm to decimal or fractional inches. Choose a 1/16, 1/32 or 1/64 inch step, check the rounding error, and use examples, lists and a conversion table.",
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
          "Yes. Choose Fractional inches, then select the nearest 1/16, 1/32 or 1/64 inch. The reduced fraction includes a millimeter difference so you can check the rounding against your tolerance. Decimal inches remains available, and lists export decimal results.",
      },
    ],
  },
  {
    category: "length",
    slug: "feet-to-meters",
    tableValues: [1, 3, 5, 5.5, 6, 6.5, 10, 100],
    name: "feet to meters",
    from: "ft",
    to: "m",
    description:
      "Convert feet to meters using decimal feet or feet and inches. Get live results, lists, CSV and loadable examples with the exact international foot factor.",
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
    tableValues: [1, 4, 6, 10, 12, 15, 23, 32, 40, 50, 60, 70, 80, 100],
    name: "kg to lbs",
    from: "kg",
    to: "lb",
    description:
      "Convert kg to lbs as decimal pounds or pounds and ounces. Adjust precision, copy results, and use conversion tables, loadable examples and decimal lists.",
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
    tableValues: [0.8, 1, 3, 4, 5, 6, 8, 10, 12, 15, 25, 30, 40, 50, 100, 140, 150, 165, 185, 190, 200, 220, 250],
    name: "lbs to kg",
    from: "lb",
    to: "kg",
    description:
      "Convert pounds to kilograms instantly. Use decimal pounds or pounds and ounces, adjust precision, and copy results. Includes a formula and conversion table.",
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
          "Yes. With Pounds selected as the source, choose Pounds + ounces and enter nonnegative whole pounds and ounces in separate fields. Decimal ounces and extra ounces of 16 or more are included in the total. You can also enter decimal pounds directly: 10 lb 8 oz is 10.5 lb because 16 ounces equal one pound.",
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
      "Convert grams to ounces with live results, lists, CSV and weight records. Read total decimal ounces, compare pound-and-ounce formats and preserve original mass.",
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
        question: "Can I scale a recipe after converting grams to ounces?",
        answer:
          "Yes. Multiply the converted mass by the same recipe scaling factor. Keep the unrounded value during scaling, then round for the final measurement. Doubling the ingredient amount doubles its converted mass.",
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
    tableValues: [-459.67, -40, 32, 50, 68, 77, 80, 98.6, 212, 350],
    name: "Fahrenheit to Celsius",
    from: "f",
    to: "c",
    description:
      "Convert Fahrenheit to Celsius with live results, lists and CSV. Load weather or oven readings, use the subtract-32 formula, and distinguish temperature changes.",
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
        question: "Should I round the cubic-foot value before dividing by 27?",
        answer:
          "Keep the available measurement precision while calculating the total cubic feet and dividing by 27. Round the final cubic-yard result according to the precision needed for your record or order.",
      },
      {
        question: "Can I convert square feet directly to cubic yards?",
        answer:
          "You also need depth. Multiply area in square feet by depth in feet, then divide by 27. For example, 120 square feet at a depth of 4 inches needs 120 × (4 ÷ 12) ÷ 27 = approximately 1.481481 cubic yards before any waste allowance.",
      },
    ],
  },
  {
    category: "length",
    slug: "meters-to-feet",
    name: "meters to feet",
    from: "m",
    to: "ft",
    tableValues: [1, 1.5, 1.6, 1.7, 1.75, 1.8, 2, 3, 5, 10],
    description:
      "Convert meters to decimal feet or feet and inches. Use live results, lists, CSV and loadable height references with full-value swaps and correct inch rounding.",
    formula: "feet = meters ÷ 0.3048",
    example: "A 2 m length equals 2 ÷ 0.3048 = approximately 6.561680 ft.",
    note: "The result uses decimal feet. The digits after the decimal represent a fraction of a foot. Multiply that fraction by 12 to express it as inches.",
    faq: [
      {
        question: "How many feet are in one meter?",
        answer:
          "One meter equals approximately 3.280839895 feet. The international foot is exactly 0.3048 meters, so dividing by 0.3048 gives the full conversion.",
      },
      {
        question: "How do I read a result in feet and inches?",
        answer:
          "For a positive length, keep the whole feet and multiply the remaining fraction by 12. A 1.8 m length is approximately 5.905512 ft, or 5 ft 10.866142 in. If rounded inches reach 12, carry one foot.",
      },
    ],
  },
  {
    category: "pressure",
    slug: "psi-to-bar",
    name: "psi to bar",
    from: "psi",
    to: "bar",
    tableValues: [1, 10, 30, 32, 35, 40, 100],
    description:
      "Convert psi to bar for tire gauges and pressure specifications. Get instant results, practical examples, a common pressure table, and gauge-versus-absolute guidance.",
    formula: "bar ≈ psi × 0.0689475729317",
    example:
      "A reading of 35 psi is approximately 35 × 0.0689475729317 = 2.413165 bar.",
    note: "One bar is exactly 100,000 pascals. The psi factor uses the international pound-force and inch definitions. The formula above shows a rounded factor, while the calculator retains the full stored factor.",
    faq: [
      {
        question: "What is 32 psi in bar?",
        answer:
          "32 psi is approximately 2.206322 bar. At two decimal places, the displayed result is 2.21 bar.",
      },
      {
        question:
          "Does converting psi to bar change a gauge reading into absolute pressure?",
        answer:
          "The pressure reference stays the same during unit conversion. A gauge reading converted to bar remains a gauge reading. Converting to absolute pressure also requires the applicable atmospheric pressure.",
      },
    ],
  },
  {
    category: "pressure",
    slug: "kpa-to-psi",
    name: "kPa to psi",
    from: "kpa",
    to: "psi",
    tableValues: [1, 50, 100, 200, 220, 250, 300],
    description:
      "Convert kPa to psi with live results, lists, CSV and a loadable reference table. Learn Pa versus kPa and keep gauge and absolute pressure readings distinct.",
    formula: "psi ≈ kPa × 0.145037737730",
    example:
      "A 200 kPa pressure is approximately 200 × 0.145037737730 = 29.007548 psi.",
    note: "A kilopascal is exactly 1,000 pascals. The psi result depends on force per square inch. Keep the same gauge or absolute reference when comparing equipment specifications.",
    faq: [
      {
        question: "What is 220 kPa in psi?",
        answer:
          "220 kPa is approximately 31.908302 psi. At one decimal place it is 31.9 psi.",
      },
      {
        question: "How does kPa differ from Pa?",
        answer:
          "The prefix kilo means one thousand, so 1 kPa equals exactly 1,000 Pa. Entering a pascal value as kilopascals would make the converted pressure 1,000 times too large.",
      },
    ],
  },
  {
    category: "pressure",
    slug: "psi-to-kpa",
    name: "psi to kPa",
    from: "psi",
    to: "kpa",
    tableValues: [1, 10, 20, 30, 32, 35, 40],
    description:
      "Convert psi to kPa with live results, lists, CSV and reference values. Follow signed pressure differences and distinguish psig from psia in a worked example.",
    formula: "kPa ≈ psi × 6.89475729317",
    example:
      "A reading of 32 psi equals approximately 32 × 6.89475729317 = 220.632233 kPa.",
    note: "The output is in kilopascals. Multiply a kPa result by 1,000 if a specification calls for pascals. Display rounding does not change the conversion factor used by the calculator.",
    faq: [
      {
        question: "What is 35 psi in kPa?",
        answer:
          "35 psi equals approximately 241.316505 kPa. Rounded to a whole kilopascal, that is 241 kPa.",
      },
      {
        question: "Can I convert a pressure difference from psi to kPa?",
        answer:
          "Yes. A pressure difference uses the same multiplicative factor. A difference of 10 psi is approximately 68.947573 kPa. When subtracting two readings first, make sure they use the same pressure reference.",
      },
    ],
  },
  {
    category: "length",
    slug: "km-to-miles",
    name: "km to miles",
    from: "km",
    to: "mi",
    tableValues: [1, 5, 10, 20, 21.0975, 42.195, 50, 100],
    description:
      "Convert kilometers to miles, compare 5K, 10K and marathon distances, or convert a list. Copy results or CSV using the full international mile factor.",
    formula: "miles = kilometers ÷ 1.609344",
    example:
      "A 5 km route measures 5 ÷ 1.609344 = approximately 3.106856 miles.",
    note: "This tool uses the international statute mile, defined as exactly 1.609344 km. Nautical miles use a different definition of exactly 1.852 km.",
    faq: [
      {
        question: "How many miles are in one kilometer?",
        answer:
          "One kilometer is approximately 0.6213711922 international miles. Divide the kilometer value by 1.609344 for the conversion.",
      },
      {
        question: "How many miles is a 5K?",
        answer:
          "A 5K distance is 5 kilometers, which is approximately 3.106856 miles. A distance of exactly 3 international miles is 4.828032 km.",
      },
    ],
  },
  {
    category: "pressure",
    slug: "bar-to-psi",
    name: "bar to psi",
    from: "bar",
    to: "psi",
    tableValues: [1, 1.5, 2, 2.2, 2.5, 3, 6, 10],
    description:
      "Convert bar to psi for pressure gauges, tire labels, and compressed-air specifications. Includes a clear formula, useful reference values, and practical pressure examples.",
    formula: "psi ≈ bar × 14.5037737730",
    example:
      "A pressure of 2.5 bar is approximately 2.5 × 14.5037737730 = 36.259434 psi.",
    note: "A bar is exactly 100,000 pascals. The displayed formula rounds the psi factor for readability. Calculations retain the stored unit factors and preserve the source pressure reference.",
    faq: [
      {
        question: "What is 2.2 bar in psi?",
        answer:
          "2.2 bar equals approximately 31.908302 psi. At one decimal place, the displayed result is 31.9 psi.",
      },
      {
        question: "Is bar the same unit as a standard atmosphere?",
        answer:
          "A bar equals exactly 100,000 Pa. A standard atmosphere equals exactly 101,325 Pa, or 1.01325 bar. The two units have slightly different magnitudes.",
      },
    ],
  },
  {
    category: "weight",
    slug: "ounces-to-grams",
    name: "ounces to grams",
    from: "oz",
    to: "g",
    tableValues: [0.5, 1, 2, 4, 8, 12, 16],
    description:
      "Convert weight ounces to grams with live results, lists, CSV and package examples. Compare avoirdupois, troy and fluid-ounce labels before choosing the input.",
    formula: "grams = ounces × 28.349523125",
    example: "An 8 oz mass equals 8 × 28.349523125 = 226.796185 g.",
    note: "Ounces here are avoirdupois units of mass. A fluid ounce measures volume and requires the substance’s density to convert to grams. Precious-metal weights may use troy ounces.",
    faq: [
      {
        question: "How many grams are in an ounce?",
        answer:
          "One avoirdupois ounce equals exactly 28.349523125 grams. One troy ounce equals 31.1034768 grams.",
      },
      {
        question: "Can I use a fluid-ounce label as the input?",
        answer:
          "The source must be a mass in ounces. A label marked fl oz gives volume. To obtain grams from that volume, identify the fluid-ounce system and the density of the substance.",
      },
    ],
  },
  {
    category: "length",
    slug: "inches-to-mm",
    name: "inches to mm",
    from: "inch",
    to: "mm",
    tableValues: [0.125, 0.25, 0.5, 1, 2, 6, 12],
    description:
      "Convert inches to mm with decimal, fraction or mixed-number input. Type 1/8 or 1 1/4 directly, check the formula and tolerance examples, or export decimal lists.",
    formula: "millimeters = inches × 25.4",
    example: "A 0.5 inch thickness equals 0.5 × 25.4 = 12.7 mm.",
    note: "One international inch is exactly 25.4 millimeters. The main input parses fractions directly; lists use decimal numbers. Retain sufficient precision for the specified tolerance.",
    faq: [
      {
        question: "How many millimeters are in one inch?",
        answer:
          "One international inch equals exactly 25.4 mm. Multiply any inch dimension by 25.4 to express the same length in millimeters.",
      },
      {
        question: "What is ⅛ inch in millimeters?",
        answer:
          "⅛ inch is 0.125 inch. Multiplying 0.125 by 25.4 gives exactly 3.175 mm.",
      },
    ],
  },
  {
    category: "area",
    slug: "square-feet-to-square-meters",
    name: "square feet to square meters",
    from: "ft2",
    to: "m2",
    tableValues: [1, 10, 100, 250, 500, 1000, 2000],
    description:
      "Convert square feet to square meters with a live calculator, loadable area table and CSV. See measured floor examples, the squared factor and when to round totals.",
    formula: "square meters = square feet × 0.09290304",
    example: "An area of 100 ft² equals 100 × 0.09290304 = 9.290304 m².",
    note: "The factor is the square of the international foot-to-meter factor, 0.3048. For a rectangular room, first multiply its length and width in feet to obtain square feet.",
    faq: [
      {
        question: "How many square meters are in one square foot?",
        answer:
          "One square foot equals exactly 0.09290304 square meters using the international foot definition.",
      },
      {
        question: "Why does this use 0.09290304 instead of 0.3048?",
        answer:
          "Area has two length dimensions. Squaring 0.3048 gives 0.09290304, so a square-foot area needs the squared factor. The factor 0.3048 applies to a single length in feet.",
      },
    ],
  },
  {
    category: "area",
    slug: "square-meters-to-square-feet",
    name: "square meters to square feet",
    from: "m2",
    to: "ft2",
    tableValues: [1, 5, 10, 20, 50, 100, 200],
    description:
      "Convert square meters to square feet with a live calculator, area lists and loadable table. Compare floor-area records and avoid rounding room totals too early.",
    formula: "square feet = square meters ÷ 0.09290304",
    example:
      "A 20 m² room has an area of 20 ÷ 0.09290304 = approximately 215.278208 ft².",
    note: "This converts an area already measured in square meters. To find a rectangular room’s area from dimensions in meters, multiply its length by its width before converting.",
    faq: [
      {
        question: "How many square feet are in one square meter?",
        answer:
          "One square meter is approximately 10.7639104167 square feet. Divide square meters by the exact factor 0.09290304.",
      },
      {
        question: "Does 10 square meters mean a room is 10 meters long?",
        answer:
          "Square meters describe area. A 2 m by 5 m rectangle has an area of 10 m². Many different lengths and widths can produce the same area.",
      },
    ],
  },
  {
    category: "area",
    slug: "acres-to-square-feet",
    name: "acres to square feet",
    from: "acre",
    to: "ft2",
    tableValues: [0.1, 0.25, 0.5, 1, 2, 2.5, 5],
    description:
      "Convert acres to square feet for lot sizes and land-area comparisons. Use the exact 43,560 ft² per acre definition with fractional-acre examples and a reference table.",
    formula: "square feet = acres × 43,560",
    example: "A quarter-acre area equals 0.25 × 43,560 = 10,890 ft².",
    note: "The acre used here is defined through the international foot. This unit conversion preserves the area supplied by the source record and does not determine a parcel’s shape or boundaries.",
    faq: [
      {
        question: "How many square feet are in one acre?",
        answer:
          "One international acre equals exactly 43,560 square feet. Multiply the number of acres by 43,560 to get square feet.",
      },
      {
        question: "How many square feet are in half an acre?",
        answer:
          "Half an acre is 0.5 acre. Multiplying 0.5 by 43,560 gives exactly 21,780 square feet.",
      },
    ],
  },
  {
    category: "area",
    slug: "square-feet-to-acres",
    name: "square feet to acres",
    from: "ft2",
    to: "acre",
    tableValues: [1000, 5000, 10000, 10890, 21780, 43560, 87120],
    description:
      "Convert square feet to acres for land and lot-area records. Includes the exact divide-by-43,560 formula, practical examples, and useful fractional-acre values.",
    formula: "acres = square feet ÷ 43,560",
    example: "An area of 10,890 ft² equals 10,890 ÷ 43,560 = 0.25 acre.",
    note: "Use an area in square feet as the input. A boundary length or perimeter in feet needs additional shape information before it can be used to calculate an area.",
    faq: [
      {
        question: "How many acres are 10,000 square feet?",
        answer:
          "10,000 square feet is approximately 0.2295684114 acre. Divide 10,000 by 43,560, then round the final result to the required precision.",
      },
      {
        question: "Can I use the length of a lot boundary as the input?",
        answer:
          "A boundary length measures one dimension. You need an area in square feet. For a rectangle, multiply length by width in feet, then divide that square-foot area by 43,560.",
      },
    ],
  },
  {
    category: "length",
    slug: "miles-to-km",
    name: "miles to km",
    from: "mi",
    to: "km",
    tableValues: [1, 3, 5, 10, 13.1, 26.2, 50, 100],
    description:
      "Convert miles to kilometers, including lists and CSV. Compare 13.1 and 26.2 miles with standard race distances using the full international mile factor.",
    formula: "kilometers = miles × 1.609344",
    example: "A distance of 10 miles equals 10 × 1.609344 = 16.09344 km.",
    note: "The Miles option uses the international statute mile, exactly 1.609344 km. A nautical mile is exactly 1.852 km and needs its own factor.",
    faq: [
      {
        question: "How many kilometers are in one mile?",
        answer:
          "One international statute mile equals exactly 1.609344 kilometers. Multiply the mile value by 1.609344 to express the same distance in kilometers.",
      },
      {
        question: "Is 26.2 miles exactly the official marathon distance?",
        answer:
          "26.2 miles equals 42.1648128 km. The official marathon distance is 42.195 km, approximately 26.218757 miles. The familiar 26.2-mile description is rounded.",
      },
    ],
  },
  {
    category: "volume",
    slug: "cubic-yards-to-cubic-feet",
    name: "cubic yards to cubic feet",
    from: "yd3",
    to: "ft3",
    tableValues: [0.25, 0.5, 1, 1.5, 2, 3, 5, 10],
    description:
      "Convert cubic yards to cubic feet for soil, mulch, concrete, and bag-volume comparisons. Includes the exact factor of 27, practical examples, and a common reference table.",
    formula: "cubic feet = cubic yards × 27",
    example: "A volume of 2 yd³ equals 2 × 27 = 54 ft³.",
    note: "A cubic yard is the volume of a cube with sides of one yard. Since a yard is three feet, the volume factor is 3 × 3 × 3 = 27. The conversion applies to the stated volume of any material.",
    faq: [
      {
        question: "Why are there 27 cubic feet in a cubic yard?",
        answer:
          "A yard is 3 feet. A cube one yard on each side has a volume of 3 × 3 × 3 = 27 cubic feet.",
      },
      {
        question: "How many cubic feet are in half a cubic yard?",
        answer:
          "Half a cubic yard is 0.5 yd³. Multiplying 0.5 by 27 gives exactly 13.5 ft³.",
      },
    ],
  },
  {
    category: "length",
    slug: "cm-to-feet-and-inches",
    name: "cm to feet and inches",
    from: "cm",
    to: "ft",
    presentation: "height",
    tableValues: [150, 160, 165, 170, 175, 180, 190.5],
    description:
      "Convert cm to feet and inches with a live height calculator and loadable height table. Learn inch rounding and how a combined height differs from decimal feet.",
    formula:
      "total inches = centimeters ÷ 2.54; whole feet = floor(total inches ÷ 12); remaining inches = total inches − whole feet × 12",
    example:
      "180 cm equals approximately 70.866142 total inches, giving 5 ft and 10.866142 in.",
    note: "The decimal-place setting applies to the remaining inches. A rounded remainder of 12 inches carries into the next whole foot. The calculator handles nonnegative heights.",
    faq: [
      {
        question: "What is 180 cm in feet and inches?",
        answer:
          "180 cm is approximately 5 ft 10.866142 in. Rounded to the nearest whole inch, it is 5 ft 11 in.",
      },
      {
        question: "How is this different from a result in decimal feet?",
        answer:
          "A decimal-foot result expresses the fraction as part of a foot. For feet and inches, multiply that fractional foot by 12. For example, 5.5 decimal feet equals 5 ft 6 in.",
      },
    ],
  },
  {
    category: "length",
    slug: "feet-and-inches-to-cm",
    name: "feet and inches to cm",
    from: "ft",
    to: "cm",
    presentation: "height",
    tableValues: [4.5, 5, 5.5, 5.75, 6, 6.25, 6.5],
    description:
      "Convert feet and inches to cm using separate inputs and loadable examples. Supports decimal inches and explains 5.5 feet versus 5 feet 5 inches.",
    formula: "centimeters = (whole feet × 30.48) + (inches × 2.54)",
    example: "5 ft 6 in equals (5 × 30.48) + (6 × 2.54) = 167.64 cm.",
    note: "Enter whole feet in the Feet field and decimal inches in the Inches field. A fraction such as ½ inch is entered as 0.5. Enter 0 in an unused field.",
    faq: [
      {
        question: "What is 5 feet 6 inches in cm?",
        answer:
          "5 ft 6 in equals exactly 167.64 cm. The calculation is 5 × 30.48 + 6 × 2.54.",
      },
      {
        question: "Can I enter more than 11 inches?",
        answer:
          "Yes. Additional inches are included in the total height. For example, 5 ft 15 in equals 6 ft 3 in, or 190.5 cm. Swapping to the combination display normalizes the result.",
      },
    ],
  },
  {
    category: "volume",
    slug: "ml-to-us-fl-oz",
    name: "mL to US fl oz",
    from: "ml",
    to: "floz",
    tableValues: [1, 5, 15, 30, 50, 100, 150, 250, 500, 1000],
    description:
      "Convert mL to US fluid ounces with live results, lists, CSV and loadable references. Compare US and Imperial definitions and retain original volume records.",
    formula: "US fluid ounces = milliliters ÷ 29.5735295625",
    example: "A 500 mL bottle holds 500 ÷ 29.5735295625 ≈ 16.907011 US fl oz.",
    note: "One US liquid gallon contains 128 US fluid ounces, so one US fluid ounce is exactly 29.5735295625 mL. An Imperial fluid ounce is 28.4130625 mL. Select Imperial fluid ounces in the calculator when your source uses the British definition.",
    faq: [
      {
        question: "Is 30 mL exactly 1 US fluid ounce?",
        answer:
          "30 mL is approximately 1.014421 US fl oz. One US fluid ounce is exactly 29.5735295625 mL, so 30 mL is a convenient rounded estimate.",
      },
      {
        question: "Does mL to oz mean volume ounces or weight ounces?",
        answer:
          "This page converts volume to US fluid ounces. Weight ounces measure mass, so converting milliliters to weight ounces requires the substance’s density. There is no single volume-to-mass factor for every liquid.",
      },
    ],
  },
  {
    category: "volume",
    slug: "us-fl-oz-to-ml",
    name: "US fl oz to mL",
    from: "floz",
    to: "ml",
    tableValues: [0.5, 1, 2, 4, 8, 12, 16, 20, 32, 128],
    description:
      "Convert US fluid ounces to mL with live results, lists, CSV and label examples. Compare Imperial volumes and keep rounded labels separate from original values.",
    formula: "milliliters = US fluid ounces × 29.5735295625",
    example: "A 12 US fl oz can contains 12 × 29.5735295625 = 354.88235475 mL.",
    note: "Read the unit printed on the container. US fluid ounces and Imperial fluid ounces have different volumes. This calculator starts with US fluid ounces and also offers a separate Imperial option in the unit selector.",
    faq: [
      {
        question: "How many mL are in 8 US fl oz?",
        answer:
          "8 US fl oz equals exactly 236.5882365 mL. That is one US customary cup. A 240 mL US legal cup used for nutrition labeling and a 250 mL metric cup are different measures.",
      },
      {
        question: "How do I convert Imperial fluid ounces to mL?",
        answer:
          "Choose Imperial fluid ounces as the source unit and Milliliters as the destination. Multiply by 28.4130625 instead of the US factor. For example, 20 Imperial fl oz equals 568.26125 mL.",
      },
    ],
  },
  {
    category: "temperature",
    slug: "celsius-to-kelvin",
    name: "Celsius to Kelvin",
    from: "c",
    to: "k",
    tableValues: [-273.15, -196.15, -40, 0, 20, 25, 37, 100],
    description:
      "Convert Celsius to Kelvin with live results, lists and CSV. Add exactly 273.15, load laboratory readings, and compare absolute readings with temperature changes.",
    formula: "K = °C + 273.15",
    example: "A reading of 25 °C equals 25 + 273.15 = 298.15 K.",
    note: "The Celsius–Kelvin offset is exactly 273.15. Use this offset for a temperature reading. A temperature difference of 10 °C is already a difference of 10 K and does not need an offset. This calculator converts absolute readings.",
    faq: [
      {
        question: "What is 25 Celsius in Kelvin?",
        answer:
          "25 °C equals 298.15 K. Add 273.15 to the Celsius reading. This is a common reference temperature in laboratory calculations.",
      },
      {
        question: "Do I add 273.15 to a Celsius temperature change?",
        answer:
          "A temperature change keeps the same numerical size in Celsius and kelvins. For example, heating from 20 °C to 30 °C is a rise of 10 °C or 10 K. Adding 273.15 converts each endpoint reading, not the difference.",
      },
    ],
  },
  {
    category: "temperature",
    slug: "kelvin-to-celsius",
    name: "Kelvin to Celsius",
    from: "k",
    to: "c",
    tableValues: [
      0, 1, 77, 233.15, 273, 273.15, 293.15, 298.15, 300, 310.15, 373.15,
    ],
    description:
      "Convert Kelvin to Celsius with live results, lists and CSV. Compare 273 K with 273.15 K, load scientific readings, and retain negative Celsius results.",
    formula: "°C = K − 273.15",
    example: "A reading of 300 K equals 300 − 273.15 = 26.85 °C.",
    note: "Kelvin uses the symbol K without a degree sign. Subtract 273.15 once when converting a Kelvin reading into Celsius. Positive Kelvin readings below 273.15 K have negative Celsius values.",
    faq: [
      {
        question: "What is 0 Kelvin in Celsius?",
        answer:
          "0 K equals exactly −273.15 °C, the absolute-zero boundary. The calculator accepts zero kelvin and rejects input below 0 K.",
      },
      {
        question: "Why can a positive Kelvin reading become negative Celsius?",
        answer:
          "The scales have different zero points. A reading below 273.15 K is below 0 °C even though its Kelvin value is positive. For example, 233.15 K equals −40 °C.",
      },
    ],
  },
  {
    category: "weight",
    slug: "grams-to-pounds",
    name: "grams to pounds",
    from: "g",
    to: "lb",
    tableValues: [1, 10, 100, 113.3980925, 226.796185, 250, 453.59237, 500, 1000, 2000],
    description:
      "Convert grams to decimal pounds or pounds and ounces. Adjust precision, copy results, convert a list to CSV, and explore worked mass-conversion examples.",
    formula: "pounds = grams ÷ 453.59237",
    example: "A 500 g package weighs 500 ÷ 453.59237 ≈ 1.102311 lb.",
    note: "This tool uses the international avoirdupois pound, defined as exactly 453.59237 grams. Its result is decimal pounds. A value of 1.5 lb means 1 lb 8 oz because one pound contains 16 weight ounces.",
    faq: [
      {
        question: "Is 500 grams one pound?",
        answer:
          "500 g is approximately 1.102311 lb. One pound is exactly 453.59237 g, so a 500 g package is about 46.41 g heavier than one pound.",
      },
      {
        question: "Does this conversion use troy pounds?",
        answer:
          "This calculator uses the avoirdupois pound found on ordinary product and shipping labels. A troy pound is a different mass unit. Check the stated unit system for specialist or historical measurements.",
      },
    ],
  },
  {
    category: "weight",
    slug: "pounds-to-grams",
    name: "pounds to grams",
    from: "lb",
    to: "g",
    tableValues: [0.25, 0.5, 0.75, 1, 1.5, 2, 2.2, 5, 10, 16],
    description:
      "Convert decimal pounds or pounds and ounces to grams. Use the exact 453.59237 factor, load fractional-pound examples, adjust precision, and copy results or CSV.",
    formula: "grams = pounds × 453.59237",
    example: "Half a pound equals 0.5 × 453.59237 = 226.796185 g.",
    note: "The labels lb and lbs both refer to pounds. Enter decimal pounds in the calculator. For a combined weight in pounds and ounces, divide the ounces by 16 and add that fraction to the pounds first.",
    faq: [
      {
        question: "How many grams are in one pound?",
        answer:
          "One international avoirdupois pound equals exactly 453.59237 g. For a rough estimate, 454 g is close to one pound, but the calculator uses the full definition.",
      },
      {
        question: "How do I convert 1 lb 8 oz to grams?",
        answer:
          "8 oz is half a pound, so 1 lb 8 oz is 1.5 lb. Enter 1.5 in the calculator to get 680.388555 g. Entering 1.8 would describe a different mass.",
      },
    ],
  },
];
export const toolUrl = (tool: Tool) => `/${tool.category}/${tool.slug}/`;

// Homepage order prioritizes US search demand in the supplied December 2026 Semrush exports, with related reverse directions grouped where useful.
const popularSlugs = [
  "cm-to-inches",
  "kg-to-lbs",
  "mm-to-inches",
  "celsius-to-fahrenheit",
  "fahrenheit-to-celsius",
  "lbs-to-kg",
  "meters-to-feet",
  "inches-to-cm",
  "km-to-miles",
  "ml-to-us-fl-oz",
  "us-fl-oz-to-ml",
  "grams-to-ounces",
  "grams-to-pounds",
  "pounds-to-grams",
  "inches-to-mm",
  "feet-to-meters",
  "liters-to-us-gallons",
  "miles-to-km",
  "us-gallons-to-liters",
  "bar-to-psi",
  "ounces-to-grams",
  "acres-to-square-feet",
  "square-feet-to-acres",
  "kpa-to-psi",
  "cm-to-feet-and-inches",
  "celsius-to-kelvin",
  "kelvin-to-celsius",
  "square-meters-to-square-feet",
  "cubic-feet-to-cubic-yards",
  "square-feet-to-square-meters",
  "feet-and-inches-to-cm",
  "psi-to-bar",
  "psi-to-kpa",
  "cubic-yards-to-cubic-feet",
];
export const popularTools = popularSlugs.map((slug) =>
  tools.find((tool) => tool.slug === slug)!,
);
