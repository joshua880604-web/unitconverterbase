import { conversionGuidance } from "./conversion-guidance";
import type { TemperatureWorkflow } from "./temperature-reference";
export interface ToolContent {
  primaryKeyword: string;
  interactiveTable?: boolean;
  listValues?: number[];
  listNote?: string;
  guidance?: { title: string; paragraphs: string[] };
  gallonComparison?: { source: "liters" | "gallons"; values: number[] };
  pressureReference?: { gaugeValue: number };
  tirePressureGuide?: boolean;
  cubicVolumeGuide?: boolean;
  areaUnitGuide?: boolean;
  allowPoundsOunces?: boolean;
  poundRecordInput?: boolean;
  allowPoundsOuncesResult?: boolean;
  inchFormats?: boolean;
  poundFractionGuide?: boolean;
  raceDistanceGuide?: boolean;
  raceLabelGuide?: boolean;
  heightFormatGuide?: boolean;
  inchFractionGuide?: boolean;
  ounceDefinitionGuide?: boolean;
  gramOunceGuide?: boolean;
  feetMeterGuide?: boolean;
  fluidOunceGuide?: boolean;
  temperatureGuide?: TemperatureWorkflow;
  pageTitle?: string;
  heading?: string;
  summary?: string;
  aliases: string[];
  introduction: string;
  inputHint: string;
  steps: string[];
  quickValues: number[];
  cases: {
    title: string;
    value: number;
    poundsOunces?: { pounds: number; ounces: number };
    context: string;
    explanation: string;
  }[];
  extraFaq: { question: string; answer: string }[];
}

// Each entry owns one directional conversion intent. Questions and numeric examples
// are published on that tool's existing URL.
export const toolContent: Record<string, ToolContent> = {
  "cm-to-inches": {
    primaryKeyword: "cm to inches",
    aliases: [
      "cm to inch",
      "centimeters to inches",
      "centimetres to inches",
      "convert cm to inches",
      "cm to inches conversion",
    ],
    listValues: [10, 15, 30, 40],
    guidance: conversionGuidance.cm,
    introduction:
      "Use this calculator to read a metric product dimension in decimal inches. It works for a single length such as a shelf width, a package edge, or a clothing measurement. Convert each dimension separately when a product lists length, width, and height.",
    inputHint:
      "Enter a length in centimeters, such as 40. Decimal values are supported.",
    steps: [
      "Enter the centimeter measurement in Value to convert.",
      "Keep Centimeters as the source and Inches as the destination.",
      "Read the decimal-inch result. Adjust decimal places for your measurement, then copy it if needed.",
    ],
    quickValues: [10, 15, 18, 30, 40, 50],
    cases: [
      {
        title: "A 40 cm shelf",
        value: 40,
        context:
          "A shelf is listed as 40 cm wide. Convert that width to compare it with a space measured in inches.",
        explanation:
          "Measure the available clearance separately. A rounded product dimension can hide a small but important fit difference.",
      },
      {
        title: "A 15 cm package edge",
        value: 15,
        context:
          "One side of a package measures 15 cm. Convert this side before recording its dimensions in inches.",
        explanation:
          "Repeat the conversion for the other sides. A length conversion alone does not calculate package volume.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert several centimeter measurements together?",
        answer:
          "Yes. Open Convert a list, enter one plain number per line and use the selected units and decimal places above. The list converts each length separately and can copy the displayed results as CSV. Unit labels and grouping commas are not accepted in input lines.",
      },
      {
        question: "How many decimal places should I keep?",
        answer:
          "Choose precision based on the original measurement and the tolerance you need. A ruler marked in whole centimeters does not become more accurate when the inch result shows six decimal places. Keep extra digits during calculation and round the final result.",
      },
    ],
  },
  "inches-to-cm": {
    primaryKeyword: "inches to cm",
    interactiveTable: true,
    listValues: [1, 5.5, 12, 24],
    listNote:
      "Use one decimal inch length per line. Write 5.5 for 5½ inches; slash expressions and unit labels are not parsed. Rows remain separate, and CSV contains displayed centimeter lengths without screen aspect ratios, tolerance metadata or a total.",
    guidance: conversionGuidance.inchCentimeters,
    inchFractionGuide: true,
    aliases: [
      "inch to cm",
      "inches to centimeters",
      "inches to centimetres",
      "convert inches to cm",
    ],
    introduction:
      "Convert an inch measurement into centimeters for product specifications, fabric lengths, or screen diagonals. The calculator accepts decimal inches. Convert mixed fractions to decimals before entering them.",
    inputHint: "Enter decimal inches. For example, enter 5.5 for 5½ inches.",
    steps: [
      "Write the inch measurement as a decimal if it contains a fraction.",
      "Enter that number with Inches selected as the source and Centimeters as the destination.",
      "Read the centimeter result and choose the display precision you need.",
    ],
    quickValues: [1, 5.5, 12, 24, 36],
    cases: [
      {
        title: "A 5½-inch piece of fabric",
        value: 5.5,
        context:
          "A pattern specifies a length of 5½ inches. Enter 5.5 to express the same length in centimeters.",
        explanation:
          "The decimal portion 0.5 represents half an inch. Entering 5.05 would describe a different measurement.",
      },
      {
        title: "A 24-inch screen diagonal",
        value: 24,
        context:
          "A screen is advertised with a 24-inch diagonal. Convert its diagonal to centimeters.",
        explanation:
          "Screen width and height also depend on the aspect ratio. Use the manufacturer’s dimensions when checking desk clearance.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert a list of inch lengths to centimeters?",
        answer:
          "Yes. Convert a list accepts up to 50 plain numbers, one per line, with Inches and Centimeters selected. Express fractions as decimals first, such as 5.5 for 5½ inches. Copy CSV includes the input values and displayed results with unit headers. Each row is an independent length; screen aspect ratio, drawing tolerances and totals are not inferred.",
      },
      {
        question:
          "Does converting to centimeters improve measurement accuracy?",
        answer:
          "The factor of 2.54 is exact, but the original measurement still has its own uncertainty. A rounded inch dimension remains a rounded measurement after conversion. Match the final precision to the source measurement.",
      },
    ],
  },
  "mm-to-inches": {
    inchFormats: true,
    primaryKeyword: "mm to inches",
    aliases: [
      "mm to inch",
      "millimeters to inches",
      "millimetres to inches",
      "convert mm to inches",
      "mm to inches fraction",
      "mm to fractional inches",
      "mm to inches fraction calculator",
    ],
    listValues: [1, 6, 12, 25.4],
    guidance: conversionGuidance.mm,
    introduction:
      "Read metric dimensions as decimal inches or as a reduced fraction on a selected ruler grid. Fractional results show the represented millimeters and the difference from your original dimension, so you can check whether rounding fits the stated tolerance.",
    inputHint:
      "Enter millimeters, such as 6 or 25.4. Choose decimal inches or a fractional inch result with a ruler step.",
    steps: [
      "Enter the millimeter dimension from your drawing or measurement.",
      "Read Decimal inches, or choose Fractional inches and select the nearest 1/16, 1/32 or 1/64 inch.",
      "For a fraction, compare the signed millimeter difference with your allowed tolerance. Decimal places controls decimal displays and lists; the selected fraction step controls ruler rounding.",
    ],
    quickValues: [1, 3, 6, 10, 12, 25.4],
    cases: [
      {
        title: "A 6 mm sheet thickness",
        value: 6,
        context:
          "A sheet is specified as 6 mm thick. Convert the nominal thickness to compare it with an inch-based specification.",
        explanation:
          "Nominal thickness and manufacturing tolerance are separate. This calculation converts the stated dimension.",
      },
      {
        title: "A 25.4 mm reference length",
        value: 25.4,
        context: "A drawing gives a reference dimension of 25.4 mm.",
        explanation:
          "This is exactly one international inch. It is a useful check when switching the unit setting of measurement equipment.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert a list of millimeter dimensions to inches?",
        answer:
          "Yes. Open Convert a list and enter one plain numeric dimension per line. It uses the units and decimal places selected above, converts each dimension independently and can copy the displayed results as CSV. For small dimensions, select enough decimal places to retain the detail needed for your drawing.",
      },
      {
        question: "Can I replace a 6 mm part with a ¼-inch part?",
        answer:
          "A ¼-inch dimension is 6.35 mm, so it differs from 6 mm by 0.35 mm. Whether it fits depends on the part specification and allowable tolerance.",
      },
      {
        question: "How close is the nearest fractional inch result?",
        answer: "At the nearest 1/64 inch, the largest rounding distance is half that step: 1/128 inch, or 0.1984375 mm. A particular value can be closer: 6 mm rounds to 15/64 inch, which is 0.046875 mm smaller. Open Compare ruler steps to see 1/16, 1/32 and 1/64 results and their signed millimeter differences together. The allowed tolerance determines whether an approximation is usable.",
      },
      {
        question: "Do fractional results change Swap or the conversion list?",
        answer: "No. Swap uses the unrounded conversion of the original input, not the ruler fraction shown on screen. A shared calculation link also retains the original input and selected fraction step. Lists and CSV keep decimal results with their own inputs; fractional inch list input has a separate opt-in option when Inches is the source.",
      },
    ],
  },
  "feet-to-meters": {
    primaryKeyword: "feet to meters",
    interactiveTable: true,
    feetMeterGuide: true,
    listValues: [1, 5.5, 6, 10],
    listNote:
      "A feet list takes decimal feet: use 5.5 for 5 ft 6 in. Feet + inches applies to the main input only. Each row converts independently, and CSV contains displayed single-unit results without a total, area or height interpretation.",
    guidance: conversionGuidance.feetMeters,
    aliases: ["ft to m", "feet to metres", "convert feet to meters", "feet and inches to meters", "how to convert feet and inches to meters", "feet to meters formula", "how many meters in a foot", "5 feet 10 inches to meters", "6 feet 2 inches to meters"],
    introduction:
      "Convert an international-foot length to meters using decimal feet or separate feet-and-inches inputs. A 5 ft 6 in measurement can be entered as 5.5 decimal feet or as the two labeled parts.",
    inputHint: "Use decimal feet, or choose Feet + inches for separate fields. A length of 5 ft 6 in is 5.5 decimal feet.",
    steps: [
      "Choose Decimal feet for one number, or Feet + inches for whole feet and additional inches.",
      "Enter the measurement in the active fields. In compound mode, use decimal inches and enter 0 for an unused part.",
      "Read the meter result. Copy it, choose precision or swap units while retaining the unrounded length.",
    ],
    quickValues: [1, 3, 5.5, 6, 10],
    cases: [
      {
        title: "A 6 ft clearance",
        value: 6,
        context:
          "A clearance is marked as 6 ft. Convert it to meters for a metric drawing.",
        explanation:
          "For a clearance requirement, retain the full result when comparing it with a measured height.",
      },
      {
        title: "A 5 ft 6 in measurement",
        value: 5.5,
        context:
          "Convert 6 inches to 0.5 ft, then add 5 ft to get an input of 5.5.",
        explanation:
          "Feet and inches use a base of 12. The notation 5.6 ft does not represent 5 ft 6 in.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert a list of feet measurements to meters?",
        answer:
          "Yes. Convert a list accepts up to 50 plain decimal-foot numbers, one per line. Use 5.5 for 5 ft 6 in; the list does not parse compound strings or slash fractions. Copy CSV includes displayed values with unit headers. The main Feet + inches input is independent of the list, and neither workflow calculates floor area or a combined total.",
      },
      {
        question: "Is 5.5 feet the same as 5 feet 5 inches in meters?",
        answer:
          "5.5 decimal feet means 5 ft 6 in, exactly 1.6764 m. A length of 5 ft 5 in is 1.651 m. Use the separate Feet + inches fields to keep whole feet and remaining inches clear, or divide inches by 12 and add them to the whole feet first.",
      },
      {
        question: "Can I use this for old US survey-foot measurements?",
        answer:
          "This calculator uses the international foot. Historical US survey feet equal 1200/3937 meters per foot. Check the definition used by the original survey before converting its coordinates or distances.",
      },
    ],
  },
  "kg-to-lbs": {
    primaryKeyword: "kg to lbs",
    pageTitle: "Kg to Lbs Converter – Decimal Pounds or Pounds and Ounces",
    heading: "Kg to Lbs Converter",
    summary: "1 kg ≈ 2.2046226218 lb. Choose decimal pounds or pounds + ounces. For example, 2.5 lb = 2 lb 8 oz.",
    allowPoundsOuncesResult: true,
    interactiveTable: true,
    aliases: ["kg to lb", "kilograms to pounds", "convert kg to lbs", "kg to pounds and ounces", "kg to lbs and oz", "kg to lbs oz", "kilograms to pounds and ounces", "kg to lb and oz"],
    listValues: [23, 32, 60, 80],
    listNote: "Enter kilogram measurements as plain numbers, one per line. The list and CSV use the selected single-unit decimal result, independently of the main Pounds + ounces format. Each record remains separate; the list does not total weights or apply carrier billing increments.",
    guidance: conversionGuidance.kg,
    introduction:
      "Express a kilogram mass as decimal avoirdupois pounds or as whole pounds plus remaining weight ounces. Use the format requested by your record while keeping the original kilogram reading separate from its rounded display.",
    inputHint:
      "Enter kilograms, such as 23 for a bag or 80 for a weight record. With Pounds as the destination, choose Decimal pounds or Pounds + ounces.",
    steps: [
      "Enter the kilogram value with Kilograms selected as the source.",
      "Keep Pounds as the destination. Choose Decimal pounds or Pounds + ounces under Result format.",
      "Decimal places rounds the pound value or the remaining ounces respectively. Copy includes units. For a stated limit, compare values before rounding.",
    ],
    quickValues: [10, 23, 32, 60, 80, 100],
    cases: [
      {
        title: "A 23 kg checked bag",
        value: 23,
        context:
          "A bag has a measured mass of 23 kg. Express that reading in pounds.",
        explanation:
          "If your stated limit is 50 lb, a 23 kg reading is above it: 50 lb equals exactly 22.6796185 kg. Compare the measured value before display rounding, then follow the allowance and weighing procedure for your booking.",
      },
      {
        title: "An 80 kg weight record",
        value: 80,
        context:
          "A weight record is given as 80 kg. Convert it to pounds to compare records written in the other unit.",
        explanation:
          "Use Decimal pounds when the receiving form asks for one numeric pound value. If it asks for separate lb and oz fields, choose Pounds + ounces. Keep the original 80 kg reading and use the precision requested by the form; conversion does not increase the accuracy of the scale.",
      },
      {
        title: "A 12 kg packed parcel",
        value: 12,
        context:
          "A scale reads 12 kg for a parcel including its box and packing. Convert that measured mass to pounds for a shipment record.",
        explanation:
          "This is the packed mass, not the net contents alone. If only the contents were weighed, weigh the packed parcel before comparing a shipping limit. The converter changes the mass unit; any dimensional-weight calculation, billing increment or carrier rule remains a separate step.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert a list of kilogram measurements?",
        answer:
          "Yes. Convert a list accepts up to 50 plain numbers, one per line, and converts each separately using the selected unit pair. Choosing Pounds + ounces for the main result does not change the list's decimal pound values or CSV unit headers. The list does not total weights; changing decimal places updates its displayed results.",
      },
      {
        question: "How do I convert kg to pounds and ounces?",
        answer: "Keep Kilograms as the source and Pounds as the destination, then choose Pounds + ounces under Result format. The calculator divides kg by 0.45359237, keeps the whole pounds and multiplies the remaining fractional pound by 16. For example, 1 kg is about 2 lb 3.273962 oz. These are weight ounces, not fluid ounces.",
      },
      {
        question: "Why can rounded ounces add a pound to the result?",
        answer: "Sixteen ounces equal one pound. If the remaining ounce field rounds to 16, the display carries one pound and shows 0 oz. For example, 0.9071 kg displays as 2 lb 0 oz at two ounce decimal places, while the original mass is slightly below 2 lb. Swap and a shared calculation retain the original value; do not use a rounded label to decide a close weight-limit comparison.",
      },
      {
        question: "Should I round a luggage weight before comparing a limit?",
        answer:
          "Compare the unrounded converted value with the stated limit. For example, 23 kg is about 50.7063 lb, which is above a 50 lb limit even though both values may appear close when rounded. Check the carrier’s published allowance.",
      },
    ],
  },
  "lbs-to-kg": {
    primaryKeyword: "lbs to kg",
    poundRecordInput: true,
    interactiveTable: true,
    aliases: ["lb to kg", "lbs to kgs", "pounds to kg", "pound to kg", "pounds to kilograms", "pound to kilogram", "pounds to kilos", "lbs to kilos", "convert lbs to kg", "convert pounds to kilograms", "lbs to kg converter", "lbs to kg calculator", "pounds to kilograms converter", "lbs to kg formula", "pounds to kilograms formula", "lbs and oz to kg", "lb oz to kg", "pounds and ounces to kg", "pounds and ounces to kilograms", "how to convert pounds to kilograms", "7 lbs 13 oz to kg", "7 lb 13 oz to kg"],
    pageTitle: "Lbs to Kg Converter – Pounds and Ounces to Kilograms",
    heading: "Lbs to Kg Converter",
    summary: "1 lb = 0.45359237 kg. Convert decimal pounds or pounds + ounces to kilograms.",
    allowPoundsOunces: true,
    listValues: [10, 12, 50, 150],
    listNote:
      "Lists use the selected units. With Pounds as the source, each line is decimal pounds: 10.5 means 10 lb 8 oz. Pounds + ounces mode applies only to the single-value input above. Rows are independent; they are not added together.",
    guidance: conversionGuidance.lbs,
    introduction:
      "Convert an avoirdupois pound measurement to kilograms for a mass record, travel form or package specification. Enter decimal pounds or choose Pounds + ounces for a mixed-unit measurement. Both lb and lbs mean the same pound unit.",
    inputHint:
      "Enter decimal pounds, or choose Pounds + ounces. In decimal mode, 10 lb 8 oz is 10.5 lb, not 10.8 lb.",
    steps: [
      "Keep Pounds as the source and Kilograms as the destination. Enter decimal pounds, or choose Pounds + ounces and fill both parts, using 0 for an unused part.",
      "Read the kilogram result. In Pounds + ounces mode, the equation also shows the equivalent total decimal pounds.",
      "Choose decimal places and copy the result. For several separate readings, open Convert a list and enter one decimal-pound number per line.",
    ],
    quickValues: [8, 10, 12, 50, 100, 150],
    cases: [
      {
        title: "A 150 lb weight record",
        value: 150,
        context:
          "A record lists a mass of 150 lb. Convert it to kilograms for a metric form.",
        explanation:
          "The underlying conversion uses 0.45359237 kg per pound. Round the result to the precision requested by the form.",
      },
      {
        title: "A 10 lb 8 oz parcel",
        value: 10.5,
        poundsOunces: { pounds: 10, ounces: 8 },
        context:
          "Use the button to select Pounds + ounces and load 10 in the Pounds field and 8 in the Ounces field. Eight ounces are 8 ÷ 16 = 0.5 lb, giving 10.5 lb in total.",
        explanation:
          "The original 10 lb and 8 oz parts remain visible in the input and live equation. Entering 10.8 decimal pounds would describe a different mass. The button retains your decimal places and list text; lists still use decimal pounds, such as 10.5 for this parcel.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert a list of pounds to kilograms?",
        answer: "Yes. Open Convert a list and enter up to 50 plain numbers, one per line. With Pounds selected as the source, use decimal pounds, such as 10.5 for 10 lb 8 oz. The list follows the selected units and display precision, converts each row independently and copies results as CSV with unit headers. It does not add the readings or parse mixed-unit labels.",
      },
      {
        question: "Are lb and lbs different units?",
        answer: "No. Both refer here to the international avoirdupois pound of mass. The unit symbol is lb; lbs is a common informal plural spelling. The conversion factor is the same: exactly 0.45359237 kg per pound.",
      },
      {
        question: "Why is 10 lb 8 oz different from 10.8 lb?",
        answer: "There are 16 avoirdupois ounces in a pound. Eight ounces are 8 ÷ 16 = 0.5 lb, so 10 lb 8 oz is 10.5 lb and equals 4.762719885 kg. The decimal portion of 10.8 lb is 0.8 lb, equivalent to 12.8 oz. Use the separate pounds-and-ounces fields when your record has both units.",
      },
      {
        question: "Can I paste a record such as 7 lb 13 oz?",
        answer: "Yes. Open Paste a pounds + ounces record, enter 7 lb 13 oz and choose Load record or press Enter. It fills 7 and 13 in the separate fields, giving 7.8125 lb and 3.543690390625 kg before display rounding. The helper requires explicit lb/oz labels and leaves the current calculation intact if the record is invalid. Lists continue to use decimal pounds, such as 7.8125.",
      },
      {
        question: "Can I divide pounds by 2.2?",
        answer: "Dividing by 2.2 is a rough mental estimate. For example, 100 ÷ 2.2 is approximately 45.454545 kg, while the full conversion of 100 lb is 45.359237 kg. Use pounds × 0.45359237 for the exact unit factor, then round the final display as needed.",
      },
      {
        question: "How many decimal places should I use for a kilogram result?",
        answer: "Match the final display to the source measurement and the form or specification you are using. Keep the unrounded value during later arithmetic or limit comparisons. Extra decimal places do not improve the accuracy of the original scale, and the CSV includes the currently displayed precision.",
      },
      {
        question: "Can I enter pound-force in this calculator?",
        answer:
          "This tool converts avoirdupois pounds of mass. Pound-force is a force unit. To calculate mass from force, you also need gravitational acceleration and a force-to-mass calculation.",
      },
    ],
  },
  "grams-to-ounces": {
    primaryKeyword: "grams to ounces",
    interactiveTable: true,
    listValues: [28.349523125, 100, 250, 500],
    listNote:
      "Enter one gram mass per line. Results are total decimal avoirdupois ounces, not fluid ounces or a pounds-plus-ounces label. CSV uses displayed precision; keep the mass basis and enough digits for later recipe scaling or record comparisons.",
    guidance: conversionGuidance.gramOunces,
    gramOunceGuide: true,
    aliases: ["g to oz", "grams to oz", "convert grams to ounces"],
    introduction:
      "Convert a gram mass to avoirdupois ounces for ingredient weights or package measurements. This tool works with mass, so the same factor applies to every material weighed in these units.",
    inputHint:
      "Enter a mass in grams, such as 100 or 250. Results use weight ounces.",
    steps: [
      "Check that the source measurement is a mass in grams.",
      "Enter the value and keep Ounces as the destination.",
      "Read the decimal-ounce result. For a recipe, use the precision supported by your scale.",
    ],
    quickValues: [10, 28.349523125, 100, 250, 500],
    cases: [
      {
        title: "A 250 g ingredient weight",
        value: 250,
        context:
          "A recipe specifies 250 g of an ingredient weighed on a scale.",
        explanation:
          "This mass conversion works for flour, butter, and other ingredients. Measuring cups or fluid ounces requires volume information.",
      },
      {
        title: "A 100 g package",
        value: 100,
        context:
          "A product has a labeled net mass of 100 g. Express that mass in ounces.",
        explanation:
          "Net product mass excludes packaging. Use the total measured parcel mass when preparing shipping information.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert several gram masses to ounces and copy CSV?",
        answer:
          "Yes. Enter up to 50 plain gram numbers in Convert a list with Grams and Ounces selected. Each row converts independently to total decimal avoirdupois ounces. Copy CSV includes unit headers and the displayed precision. The list does not produce fluid-ounce volumes or split results into pounds and ounces; keep ingredient and net or gross package records consistent.",
      },
      {
        question: "How should I round ounces for a kitchen scale?",
        answer:
          "Use a display precision that your scale can measure. For example, a scale reading in 0.1 oz increments cannot reproduce a result to 0.001 oz. Keep the full converted value until the final weighing or recipe adjustment.",
      },
    ],
  },
  "celsius-to-fahrenheit": {
    primaryKeyword: "celsius to fahrenheit",
    aliases: ["c to f", "°c to °f", "convert celsius to fahrenheit"],
    listValues: [0, 20, 37, 100],
    guidance: conversionGuidance.temperature,
    listNote:
      "Temperature lists contain absolute readings, not temperature differences. Offsets apply to readings; a temperature change uses the scale factor alone.",
    introduction:
      "Convert an absolute Celsius temperature reading to Fahrenheit for weather, cooking, or measurement records. The scales have different zero points, so the formula includes both multiplication and an offset.",
    inputHint:
      "Enter a Celsius reading, such as 20. Negative temperatures are supported.",
    steps: [
      "Enter the Celsius temperature reading.",
      "Keep Celsius as the source and Fahrenheit as the destination.",
      "Read the Fahrenheit result. Use decimal places to control display rounding.",
    ],
    quickValues: [0, 20, 24, 30, 37, 180],
    cases: [
      {
        title: "A 30 °C weather reading",
        value: 30,
        context:
          "A forecast gives an air temperature of 30 °C. Convert the reading to Fahrenheit.",
        explanation:
          "Multiply 30 by 1.8, then add 32. Temperature alone does not account for humidity or wind effects.",
      },
      {
        title: "A 180 °C oven setting",
        value: 180,
        context: "A recipe gives an oven temperature of 180 °C.",
        explanation:
          "The result is 356 °F. Available oven settings, calibration, and fan adjustments are separate from the unit conversion.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert several Celsius readings at once?",
        answer:
          "Yes. Convert a list handles up to 50 absolute temperature readings, one number per line. It follows the selected units and display precision and copies results as CSV. If any value is below the selected source unit’s absolute-zero boundary, the list shows its line number and withholds all results until corrected. It does not convert temperature differences.",
      },
      {
        question: "Can I use the same formula for a temperature increase?",
        answer:
          "For a temperature change, multiply the Celsius difference by 1.8 without adding 32. An increase of 10 °C is an increase of 18 °F. The calculator on this page converts absolute temperature readings.",
      },
    ],
  },
  "fahrenheit-to-celsius": {
    primaryKeyword: "fahrenheit to celsius",
    aliases: ["f to c", "°f to °c", "convert fahrenheit to celsius", "fahrenheit to centigrade"],
    interactiveTable: true,
    listValues: [32, 77, 98.6, 350],
    listNote: "Use one absolute Fahrenheit reading per line with the default units. The list follows the selected units and precision; it does not convert temperature changes or parse unit labels. One reading below the source absolute-zero boundary withholds all rows. CSV includes displayed values and unit headers.",
    guidance: conversionGuidance.fahrenheitReadings,
    temperatureGuide: "fahrenheit-to-celsius",
    introduction:
      "Convert a Fahrenheit temperature reading into Celsius for forecasts, recipes, and recorded measurements. Subtract the Fahrenheit offset before applying the scale factor.",
    inputHint: "Enter a Fahrenheit reading, such as 80 or 98.6.",
    steps: [
      "Enter the Fahrenheit reading in Value to convert.",
      "Keep Fahrenheit as the source and Celsius as the destination.",
      "Read the Celsius result. Check that the input is an absolute reading when using this formula.",
    ],
    quickValues: [32, 68, 77, 80, 98.6, 212],
    cases: [
      {
        title: "An 80 °F forecast",
        value: 80,
        context:
          "A forecast displays 80 °F. Express the air temperature in Celsius.",
        explanation:
          "Subtract 32 to get 48, then multiply by 5/9. Rounding to one or two decimal places is usually sufficient for reading a forecast.",
      },
      {
        title: "A 350 °F oven setting",
        value: 350,
        context: "An oven recipe specifies a temperature of 350 °F.",
        explanation:
          "The converted reading is approximately 176.666667 °C. Choose an available oven setting according to the recipe and appliance instructions.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert a list of Fahrenheit readings to Celsius and copy CSV?",
        answer: "Yes. Enter up to 50 plain numbers, one per line, with Fahrenheit as the source and Celsius as the destination. Each row is an absolute reading and uses the selected precision. Copy CSV includes unit headers and displayed values. A source reading below −459.67 °F reports its line number and withholds all list results until corrected. For temperature differences, use the scale factor without the reading offset.",
      },
      {
        question: "What is the lowest Fahrenheit reading this tool accepts?",
        answer:
          "Absolute zero is −459.67 °F, equal to −273.15 °C or 0 K. The calculator accepts that boundary and rejects lower absolute temperature readings.",
      },
    ],
  },
  "liters-to-us-gallons": {
    primaryKeyword: "liters to gallons",
    aliases: [
      "liters to US gallons",
      "liters to gallon",
      "litres to gallons",
      "l to gal",
      "convert liters to gallons",
    ],
    listValues: [1, 10, 20, 50],
    listNote:
      "Every row uses the same selected units. US liquid gallons and Imperial gallons are different units; use a separate list for each system. Rows are converted independently, not added together.",
    guidance: conversionGuidance.liters,
    gallonComparison: { source: "liters", values: [1, 5, 10, 20, 50] },
    introduction:
      "Convert a liquid volume in liters into US liquid gallons for fuel or container capacity. The default result uses the US definition. Select Imperial gallons when your source specification uses that system.",
    inputHint: "Enter liters. The default destination is US liquid gallons.",
    steps: [
      "Enter the volume in liters.",
      "Confirm that the destination is US liquid gallons. Change it to Imperial gallons only when that is the required system.",
      "Read the gallon result and adjust decimal places as needed.",
    ],
    quickValues: [2, 3, 5, 10, 20, 50],
    cases: [
      {
        title: "A 50 L fuel volume",
        value: 50,
        context:
          "A fuel receipt lists 50 L. Express the purchased volume in US liquid gallons.",
        explanation:
          "This converts volume. A comparison of fuel costs also needs the price and, where applicable, a currency conversion.",
      },
      {
        title: "A 10 L container",
        value: 10,
        context: "A container has a nominal capacity of 10 L.",
        explanation:
          "Confirm whether its usable capacity differs from the nominal label. Always specify US or Imperial when communicating a gallon result.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert a list of liter volumes to US gallons?",
        answer:
          "Yes. Open Convert a list and enter up to 50 plain numbers, one per line. Select Liters as the source and US liquid gallons as the destination. The CSV includes the selected unit names and displayed precision. Selecting Imperial gallons recalculates every row with the Imperial factor; it does not identify the unit system of your original records.",
      },
      {
        question: "Why does another calculator give a different gallon result?",
        answer:
          "Check which gallon definition is selected. Divide liters by 3.785411784 for US liquid gallons or by 4.54609 for Imperial gallons. A 20 L volume is approximately 5.283441 US gallons or 4.399385 Imperial gallons.",
      },
    ],
  },
  "us-gallons-to-liters": {
    primaryKeyword: "gallons to liters",
    aliases: [
      "US gallons to liters",
      "gallon to liter",
      "gallons to litres",
      "gal to l",
      "convert gallons to liters",
    ],
    listValues: [1, 2.5, 5, 20],
    listNote:
      "All entries must use the selected source unit. Convert US liquid gallon records and Imperial gallon records in separate lists. The tool converts volume, not the mass or actual fill of a container.",
    guidance: conversionGuidance.gallons,
    gallonComparison: { source: "gallons", values: [1, 2.5, 5, 10, 20] },
    introduction:
      "Convert a US liquid gallon volume to liters for fuel, aquarium specifications, and storage containers. Check the gallon system on the original label before using the result.",
    inputHint:
      "Enter US liquid gallons. Select Imperial gallons if your label uses that definition.",
    steps: [
      "Check whether the original measurement uses US liquid or Imperial gallons.",
      "Enter the gallon value with the matching source unit selected.",
      "Keep Liters as the destination and read or copy the result.",
    ],
    quickValues: [1, 2, 5, 10, 20, 50],
    cases: [
      {
        title: "A 5 US gallon fuel purchase",
        value: 5,
        context: "A fuel purchase is measured as 5 US liquid gallons.",
        explanation:
          "Multiply by 3.785411784 to express the same liquid volume in liters. Fuel grade does not change this unit factor.",
      },
      {
        title: "A 20 US gallon aquarium label",
        value: 20,
        context:
          "An aquarium is labeled with a nominal capacity of 20 US gallons.",
        explanation:
          "Actual water volume may be lower because of the fill level, substrate, and decorations. Use measured water volume when a task depends on the amount of water present.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert several US gallon readings to liters at once?",
        answer:
          "Yes. Convert a list accepts up to 50 plain numeric readings with one per line, including decimal gallons. Keep US liquid gallons selected as the source and Liters as the destination. Copy CSV retains the original numeric input and displayed liter result with unit headers. Use a separate list with Imperial gallons selected for Imperial records.",
      },
      {
        question: "How many liters are in an Imperial gallon?",
        answer:
          "An Imperial gallon equals exactly 4.54609 liters. A US liquid gallon equals exactly 3.785411784 liters. Select the appropriate source unit before converting.",
      },
    ],
  },
  "cubic-feet-to-cubic-yards": {
    primaryKeyword: "cubic feet to cubic yards",
    aliases: [
      "cubic feet to cubic yard",
      "ft3 to yd3",
      "ft³ to yd³",
      "convert cubic feet to cubic yards",
    ],
    listValues: [9, 27, 30, 54],
    listNote:
      "Enter volumes already measured in the selected source unit. Rows are converted independently, without a total, bag count, waste factor or compaction adjustment. Keep the original volume precision until your final ordering calculation.",
    guidance: conversionGuidance.cubicFeet,
    cubicVolumeGuide: true,
    introduction:
      "Convert a volume already measured in cubic feet into cubic yards for soil, mulch, or concrete estimates. If you only have dimensions, calculate length × width × depth in feet first.",
    inputHint:
      "Enter a volume in cubic feet. Convert any depth in inches to feet before finding volume.",
    steps: [
      "Find the volume in cubic feet. For a rectangular space, multiply length, width, and depth in feet.",
      "Enter that cubic-foot value and keep Cubic yards as the destination.",
      "Read the result, then consider any separate waste, compaction, or ordering allowance for your material.",
    ],
    quickValues: [9, 27, 30, 54, 81, 100],
    cases: [
      {
        title: "A 10 ft by 6 ft bed, 6 inches deep",
        value: 30,
        context:
          "Convert 6 inches to 0.5 ft. The rectangular volume is 10 × 6 × 0.5 = 30 ft³.",
        explanation:
          "Divide 30 by 27 to express the geometric volume in cubic yards. Settling and material loss require separate allowances.",
      },
      {
        title: "Three 3 ft³ bags of material",
        value: 9,
        context:
          "Three bags each contain a labeled volume of 3 ft³, giving a combined labeled volume of 9 ft³.",
        explanation:
          "The result compares labeled bag volume with cubic-yard ordering units. Coverage depends on the depth at which the material is spread.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert a list of cubic-foot volumes to cubic yards?",
        answer:
          "Yes. Open Convert a list and enter up to 50 plain numbers, one per line, with Cubic feet as the source and Cubic yards as the destination. Each row uses the selected unit pair and precision. Copy CSV includes unit headers and the displayed results. The rows are not summed, and no waste or compaction adjustment is applied.",
      },
      {
        question: "Does this tell me how much extra material to order?",
        answer:
          "The result is the equivalent geometric volume. Waste, compaction, settling, and supplier order increments are separate considerations. Apply a project-specific allowance after calculating the volume.",
      },
    ],
  },
  "meters-to-feet": {
    primaryKeyword: "meters to feet",
    interactiveTable: true,
    feetMeterGuide: true,
    listValues: [1, 1.75, 1.8, 2],
    listNote:
      "Each row is a meter length and converts to the selected single target unit. Choosing Feet + inches changes only the main result; the list and CSV still use decimal feet. Retain sufficient precision before later arithmetic, and keep separate dimensions as separate records.",
    guidance: conversionGuidance.metersFeet,
    aliases: [
      "meter to feet",
      "metres to feet",
      "m to ft",
      "convert meters to feet",
      "meters to feet and inches",
      "meters to feet formula",
      "1.75 m in feet",
      "1.75m in feet",
      "1.8 m in feet",
      "1.80 m in feet",
      "how many feet in a meter",
    ],
    introduction:
      "Express a metric height, room dimension or measured distance in international feet. Choose decimal feet or a combination of whole feet and remaining inches; both formats retain the original length before display rounding.",
    inputHint:
      "Enter meters, such as 1.8 for a height. Results use decimal feet.",
    steps: [
      "Enter the length in meters. Decimal values such as 1.8 are supported.",
      "Keep Meters as the source and Feet as the destination.",
      "Read Decimal feet or choose Feet + inches under Result format. Adjust precision, copy the result or swap using the unrounded length.",
    ],
    quickValues: [1, 1.5, 1.8, 2, 3, 10],
    cases: [
      {
        title: "A 1.8 m height",
        value: 1.8,
        context:
          "A recorded height is 1.8 m. Express that length in decimal feet.",
        explanation:
          "The result is approximately 5.905512 ft. Its fractional foot is about 10.866142 inches, giving approximately 5 ft 10.87 in.",
      },
      {
        title: "A 3 m room dimension",
        value: 3,
        context:
          "A room measures 3 m along one wall. Convert that dimension for an inch-and-foot drawing.",
        explanation:
          "This converts one length. Multiply the room dimensions in a consistent unit when calculating floor area.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert meter lengths to feet in a list?",
        answer:
          "Yes. Enter up to 50 plain meter values, one per line, in Convert a list. Rows convert independently using the selected units and precision. With Feet selected, list results and Copy CSV use decimal feet even if the main result shows Feet + inches. The list does not add dimensions or calculate room area.",
      },
      {
        question: "Is one meter exactly three feet?",
        answer:
          "One meter is approximately 3.280839895 feet. Three international feet is exactly 0.9144 m, which is 0.0856 m shorter than one meter. Keep the full factor for calculations and round only the final display to the measurement's appropriate precision.",
      },
      {
        question: "Does this converter use the historical US survey foot?",
        answer:
          "It uses the international foot, defined as exactly 0.3048 m. Historical US survey feet use 1200/3937 m. Confirm the source definition when working with older survey records.",
      },
    ],
  },
  "psi-to-bar": {
    summary: "32 psi ≈ 2.20632 bar. Enter one reading or convert front and rear tire pressures as a list.",
    primaryKeyword: "psi to bar",
    interactiveTable: true,
    tirePressureGuide: true,
    aliases: ["pounds per square inch to bar", "convert psi to bar"],
    listValues: [30, 32, 35, 100],
    listNote:
      "Unit conversion preserves gauge, absolute or differential reference; it does not add atmospheric pressure. Keep records with different references in separate lists. CSV labels the units only, so record the pressure reference alongside the exported values.",
    guidance: conversionGuidance.psi,
    pressureReference: { gaugeValue: 32 },
    introduction:
      "Express a psi reading in bar when comparing tire gauges, air-system specifications, or pressure records. Identify whether each reading uses a gauge or absolute reference before comparing the results.",
    inputHint:
      "Enter a pressure in psi, such as 32. The pressure reference stays the same.",
    steps: [
      "Enter the numerical psi reading from the gauge or specification.",
      "Keep Pounds per square inch as the source and Bar as the destination.",
      "Read the result and choose a precision suitable for the gauge. Check the original recommended setting before adjusting equipment.",
    ],
    quickValues: [10, 30, 32, 35, 40, 100],
    cases: [
      {
        title: "A 32 psi tire-gauge reading",
        value: 32,
        context: "A gauge reports 32 psi. Express the measured reading in bar.",
        explanation:
          "The equivalent value is approximately 2.206322 bar. Use the vehicle manufacturer’s recommended pressure and specified measurement conditions when checking a tire.",
      },
      {
        title: "A 100 psi equipment rating",
        value: 100,
        context:
          "A component lists a pressure rating of 100 psi. Convert its numerical value to bar.",
        explanation:
          "Confirm the pressure reference, temperature conditions, and applicable rating standard before comparing it with another component.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert several psi readings to bar at once?",
        answer:
          "Yes. Open Convert a list and enter up to 50 plain numbers, one per line. It uses the selected units and display precision, and Copy CSV includes unit headers. Use a consistent pressure reference for the list and record whether the entries are gauge, absolute or pressure differences separately; neither the numeric input nor CSV units identify that reference automatically.",
      },
      {
        question: "Why do tire pressure charts show rounded bar values?",
        answer:
          "Charts often round to the resolution used by common gauges. For example, 30 psi is approximately 2.068427 bar, which rounds to 2.1 bar at one decimal place. Keep sufficient precision when comparing a measured value with a specified limit.",
      },
      {
        question: "Can I compare a warm psi reading with a cold bar specification?",
        answer:
          "Converting psi to bar changes the unit only. It does not correct a warm tire reading to cold conditions. Keep the reading's axle and measurement conditions, and follow the vehicle manufacturer's cold-pressure instructions when making the comparison. The tire-pressure walkthrough on this page shows separate front and rear records.",
      },
    ],
  },
  "kpa-to-psi": {
    primaryKeyword: "kpa to psi",
    interactiveTable: true,
    listValues: [100, 200, 220, 250],
    listNote:
      "Enter up to 50 plain numeric readings in the selected source unit, one per line. Keep gauge, absolute and differential records in separate lists. CSV includes units only and does not store the pressure reference or add atmospheric pressure.",
    guidance: conversionGuidance.kilopascals,
    pressureReference: { gaugeValue: 220 },
    aliases: [
      "kilopascals to psi",
      "kpa to pounds per square inch",
      "convert kpa to psi",
    ],
    introduction:
      "Read a kilopascal pressure in pounds per square inch when comparing a metric label with a psi gauge. This converter changes the unit while preserving the original pressure reference.",
    inputHint:
      "Enter kilopascals, such as 220. Confirm that the label says kPa.",
    steps: [
      "Read the pressure value and confirm that it is expressed in kilopascals.",
      "Enter the value with Kilopascals as the source and Pounds per square inch as the destination.",
      "Read or copy the psi result. Round to a precision supported by your gauge or record.",
    ],
    quickValues: [50, 100, 200, 220, 250, 300],
    cases: [
      {
        title: "A 220 kPa pressure label",
        value: 220,
        context:
          "A label gives a pressure value of 220 kPa. Convert it for a gauge that displays psi.",
        explanation:
          "The equivalent pressure is approximately 31.908302 psi. Check the manufacturer’s specified operating and measurement conditions.",
      },
      {
        title: "A 100 kPa instrument reading",
        value: 100,
        context:
          "A pressure instrument records a value of 100 kPa. Express the reading in psi for another report.",
        explanation:
          "Record whether this is gauge or absolute pressure alongside the number. Changing the unit does not supply that reference information.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert a list of kPa readings to psi?",
        answer:
          "Yes. Convert a list accepts up to 50 plain numbers, one per line. Select Kilopascals and Pounds per square inch, then choose precision or Copy CSV. Keep gauge, absolute and differential records separate and retain their reference labels with your records: CSV contains the unit names, not the pressure reference. Signed readings keep their sign without an atmospheric offset.",
      },
      {
        question: "Does 100 kPa equal one standard atmosphere?",
        answer:
          "One standard atmosphere is exactly 101.325 kPa. A reading of 100 kPa is slightly lower and equals approximately 14.503774 psi.",
      },
    ],
  },
  "psi-to-kpa": {
    summary: "32 psi ≈ 220.632 kPa. A gauge reading stays a gauge reading when you change the unit.",
    primaryKeyword: "psi to kpa",
    interactiveTable: true,
    listValues: [30, 32, 35, 40],
    listNote:
      "Use readings with one pressure reference and one source unit per list. Signed readings and pressure differences convert without an offset; negative absolute pressure is physically invalid. CSV labels units only, so retain gauge, absolute or differential context separately.",
    guidance: conversionGuidance.psiKilopascals,
    pressureReference: { gaugeValue: 32 },
    aliases: [
      "psi to kilopascals",
      "pounds per square inch to kpa",
      "convert psi to kpa",
    ],
    introduction:
      "Convert a psi gauge reading or specification into kilopascals for metric documentation. Distinguish the pressure unit from the gauge or absolute reference used by the original measurement.",
    inputHint: "Enter psi, such as 35. The result is in kilopascals (kPa).",
    steps: [
      "Enter the psi value from the source measurement.",
      "Keep Pounds per square inch as the source and Kilopascals as the destination.",
      "Read the kilopascal result, then select the display precision required for your record.",
    ],
    quickValues: [1, 10, 20, 30, 32, 35],
    cases: [
      {
        title: "A 35 psi gauge reading",
        value: 35,
        context:
          "A gauge displays 35 psi. Express that reading in kilopascals.",
        explanation:
          "The equivalent value is approximately 241.316505 kPa. Preserve the measurement reference and conditions when recording it.",
      },
      {
        title: "A 10 psi pressure difference",
        value: 10,
        context:
          "Two measurements with the same reference differ by 10 psi. Convert that difference to kilopascals.",
        explanation:
          "The same factor applies to differences, giving approximately 68.947573 kPa. Both original readings must use consistent units and references before subtraction.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert several psi readings to kPa and copy CSV?",
        answer:
          "Yes. Open Convert a list, choose Pounds per square inch and Kilopascals, then enter up to 50 plain numbers on separate lines. Copy CSV exports the displayed readings with unit headers. Use a consistent pressure reference, retain that reference separately and choose sufficient precision before later arithmetic. The list does not calculate a pressure drop or add atmospheric pressure.",
      },
      {
        question: "Does converting psig to kPa make the result absolute pressure?",
        answer:
          "No. A psig reading becomes kPa gauge; a psia reading becomes kPa absolute. Changing from gauge to absolute also requires the applicable ambient pressure. The fixed worked example assumes one standard atmosphere, while actual ambient pressure varies. Neither the main numeric converter nor the list infers a pressure reference.",
      },
      {
        question: "How should I record a rounded kilopascal result?",
        answer:
          "Match the precision to the original measurement and the instrument resolution. For example, 32 psi is approximately 220.632233 kPa, which rounds to 221 kPa when recording whole kilopascals.",
      },
    ],
  },
  "km-to-miles": {
    summary: "5 km ≈ 3.10686 miles. Enter a measured route distance or compare 5K, 10K and marathon distances below.",
    primaryKeyword: "km to miles",
    raceDistanceGuide: true,
    interactiveTable: true,
    listValues: [5, 10, 21.0975, 42.195],
    listNote:
      "Enter recorded distances in the selected source unit, one plain number per line. Each row converts separately; the list does not add route legs, calculate pace or find a route. CSV contains the displayed rounded results with explicit distance-unit headers.",
    guidance: conversionGuidance.kilometers,
    aliases: [
      "kilometers to miles",
      "kilometres to miles",
      "kilometer to mile",
      "convert km to miles",
      "how many miles is a 5k",
      "5k in miles",
      "5k to miles",
      "10k in miles",
      "half marathon in miles",
      "how many miles is a half marathon",
      "marathon in miles",
      "how many miles is 42.195 km",
    ],
    introduction:
      "Express a metric route or recorded distance in international miles. Use the distance already measured along the route. A change of distance units preserves the route length and its original measurement uncertainty.",
    inputHint:
      "Enter kilometers, such as 5 for a 5K route. The result uses statute miles.",
    steps: [
      "Enter the distance in kilometers. Decimal distances such as 42.195 are supported.",
      "Keep Kilometers as the source and Miles as the destination.",
      "Read the mile result. Adjust decimal places to match the precision needed for the distance record.",
    ],
    quickValues: [1, 5, 10, 20, 42.195, 100],
    cases: [
      {
        title: "A 5 km running route",
        value: 5,
        context:
          "A measured running route is 5 km long. Express the distance in miles for a training record.",
        explanation:
          "The converted distance is approximately 3.106856 miles. Time and pace require additional information about the run.",
      },
      {
        title: "A 100 km road distance",
        value: 100,
        context:
          "A road itinerary lists a distance of 100 km. Convert that value to international miles.",
        explanation:
          "The result is approximately 62.137119 miles. The distance supplied by a route planner may already be rounded.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert a list of kilometer distances to miles?",
        answer:
          "Yes. Open Convert a list, keep Kilometers as the source and Miles as the destination, and enter up to 50 plain numbers on separate lines. Blank lines are ignored. Choose decimal places before Copy CSV to export the displayed results with distance-unit headers. Each distance converts independently; route legs are not added together.",
      },
      {
        question: "How many miles is a half marathon?",
        answer:
          "The standard half-marathon distance is 21.0975 km, approximately 13.109379 international miles. The common 13.1-mile label is rounded. The running-distance reference loads 21.0975 km into this calculator; the mile-to-kilometer page compares the rounded mile label separately.",
      },
      {
        question: "How many miles are in a marathon?",
        answer:
          "The standard marathon distance is 42.195 km, approximately 26.218757 international miles. Enter 42.195 or use the Marathon reference button. A recorded value of 26.2 miles is a shorter rounded label and converts to 42.1648128 km.",
      },
      {
        question: "Does this result use nautical miles?",
        answer:
          "The Miles option uses international statute miles. For nautical miles, divide kilometers by 1.852. Check the unit definition when reading marine or aviation distances.",
      },
    ],
  },
  "bar-to-psi": {
    primaryKeyword: "bar to psi",
    interactiveTable: true,
    tirePressureGuide: true,
    aliases: [
      "bars to psi",
      "bar to pounds per square inch",
      "convert bar to psi",
      "bar to psi tire pressure",
      "bar to psi chart",
    ],
    listValues: [1, 2.2, 2.5, 6],
    listNote:
      "A bar(g) reading stays gauge pressure and a bar(a) reading stays absolute pressure after conversion. The list does not apply an atmospheric offset or identify a reading’s reference. Add the reference to your records; CSV headers contain units only.",
    guidance: conversionGuidance.bar,
    pressureReference: { gaugeValue: 2.5 },
    introduction:
      "Express a bar pressure value in pounds per square inch when comparing a metric pressure label with a psi gauge. Preserve the gauge or absolute reference when carrying a converted value into a specification.",
    inputHint:
      "Enter a pressure in bar, such as 2.5. The pressure reference stays the same.",
    steps: [
      "Read the numerical bar value from the label, gauge, or specification.",
      "Enter the value with Bar as the source and Pounds per square inch as the destination.",
      "Read or copy the psi result, then select display precision appropriate to the original measurement.",
    ],
    quickValues: [1, 2, 2.2, 2.5, 3, 6],
    cases: [
      {
        title: "A 2.5 bar pressure label",
        value: 2.5,
        context:
          "A label specifies a pressure of 2.5 bar. Express that value in psi for a gauge display.",
        explanation:
          "The equivalent pressure is approximately 36.259434 psi. Follow the manufacturer’s specified measurement and operating conditions when applying the result.",
      },
      {
        title: "A 6 bar compressed-air value",
        value: 6,
        context:
          "A compressed-air specification lists a pressure of 6 bar. Convert its numerical value to psi.",
        explanation:
          "The equivalent value is approximately 87.022643 psi. Check that the equipment ratings use the same pressure reference and operating conditions.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert a list of bar measurements to psi?",
        answer:
          "Yes. Enter up to 50 plain numeric readings in Convert a list with Bar selected as the source and Pounds per square inch as the destination. Each row is converted independently with the same unit pair and current precision. Keep gauge and absolute records separate and document the reference with your CSV. Display rounding changes the exported result text, not the underlying factor.",
      },
      {
        question:
          "How do I convert an absolute bar value to an absolute psi value?",
        answer:
          "Select Bar to Pounds per square inch and enter the absolute pressure value. The converted value remains absolute. A separate gauge-to-absolute calculation requires the applicable atmospheric pressure.",
      },
      {
        question: "Where do I find the bar value for my tires?",
        answer:
          "Use the vehicle's tire-information label or owner's manual and select the entry for the correct tire size, axle and load condition. Convert that bar value to psi while keeping the specified cold conditions. The maximum pressure on the tire sidewall does not replace the vehicle's recommended inflation pressure.",
      },
    ],
  },
  "ounces-to-grams": {
    primaryKeyword: "ounces to grams",
    interactiveTable: true,
    listValues: [1, 2, 4, 8, 16],
    listNote:
      "Enter avoirdupois weight ounces as plain numbers, one per line. Do not mix in troy ounces, fluid ounces or pound-and-ounce labels. Each row converts separately, and CSV contains the displayed mass values with unit headers.",
    guidance: conversionGuidance.weightOunces,
    ounceDefinitionGuide: true,
    aliases: [
      "oz to grams",
      "oz to g",
      "ounce to gram",
      "convert ounces to grams",
    ],
    introduction:
      "Express an avoirdupois ounce mass in grams when using a metric kitchen scale, reading product weights, or preparing a package record. Confirm that the original label describes mass before entering the number.",
    inputHint:
      "Enter weight ounces, such as 8. Fluid ounces require a volume-to-mass calculation.",
    steps: [
      "Check that the source unit is an avoirdupois ounce of mass.",
      "Enter the number of ounces and keep Grams as the destination.",
      "Read the gram result. Use a display precision supported by your scale or specification.",
    ],
    quickValues: [0.5, 1, 2, 4, 8, 16],
    cases: [
      {
        title: "An 8 oz ingredient weight",
        value: 8,
        context:
          "A recipe lists an ingredient mass of 8 oz. Express the amount in grams for a metric scale.",
        explanation:
          "The exact converted mass is 226.796185 g. Round to a practical scale reading after completing any recipe scaling.",
      },
      {
        title: "A 16 oz package mass",
        value: 16,
        context:
          "A package has a stated mass of 16 avoirdupois ounces. Convert that mass to grams.",
        explanation:
          "Sixteen avoirdupois ounces equal one pound, so the converted mass is exactly 453.59237 g. Include packaging when the task requires gross parcel mass.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert a list of weight ounces to grams?",
        answer:
          "Yes. Open Convert a list, select Ounces and Grams and enter up to 50 plain decimal numbers on separate lines. The source is avoirdupois mass. Copy CSV contains the displayed rounded results with unit headers. Keep fluid ounces and troy ounces out of this list; combine any pounds-and-ounces label into total ounces first.",
      },
      {
        question: "How can I handle a package marked in pounds and ounces?",
        answer:
          "Multiply the whole pounds by 16 and add the additional ounces before using this tool. A mass of 1 lb 8 oz is 24 oz, which equals 680.388555 g. The package example can load 24 oz directly; the linked Pounds to Grams page also supports separate pounds and ounces fields.",
      },
    ],
  },
  "inches-to-mm": {
    summary: "1/8 inch = 0.125 inch = 3.175 mm. Enter a decimal, a fraction or a mixed length such as 1 1/4.",
    inchFormats: true,
    primaryKeyword: "inches to mm",
    interactiveTable: true,
    listValues: [0.125, 0.25, 0.375, 1.25],
    listNote:
      "Each row is a separate dimension. CSV includes the entered notation and displayed decimal lengths, without drawing tolerances or a total.",
    guidance: conversionGuidance.decimalInches,
    inchFractionGuide: true,
    aliases: [
      "inch to mm",
      "inches to millimeters",
      "inches to millimetres",
      "in to mm",
      "convert inches to mm",
      "fractional inches to mm",
      "inch fractions to mm",
      "fraction inches to mm converter",
    ],
    introduction:
      "Read an inch-based dimension in millimeters. The main input accepts decimal inches, slash fractions such as 1/8, mixed numbers such as 1 1/4, and common fraction symbols such as ½. The output precision should reflect the original dimension and tolerance.",
    inputHint: "Enter decimal inches, 1/8, 1 1/4, or a common fraction symbol such as ½. Do not include unit labels. Enable Inch fractions separately in Convert a list for fractional rows.",
    steps: [
      "Enter decimal inches or type a fraction such as 1/8. For a mixed number, separate the whole part with a space, such as 1 1/4.",
      "Keep Inches as the source and Millimeters as the destination. Fractions are parsed as measurements, not arithmetic expressions.",
      "Read the millimeter result. Check the original tolerance before rounding a technical dimension.",
    ],
    quickValues: [0.125, 0.25, 0.5, 1, 2, 12],
    cases: [
      {
        title: "A ½-inch material thickness",
        value: 0.5,
        context:
          "A material specification gives a thickness of ½ inch. Enter ½, 1/2 or its decimal equivalent 0.5 in the main input.",
        explanation:
          "The exact equivalent dimension is 12.7 mm. Actual material thickness can vary according to its stated tolerance and manufacturing process.",
      },
      {
        title: "A ⅛-inch drawing dimension",
        value: 0.125,
        context:
          "A drawing calls for a ⅛-inch dimension. Enter ⅛ or 1/8 in the main input; use the decimal equivalent 0.125 in a conversion list.",
        explanation:
          "The exact converted dimension is 3.175 mm. Rounding that to 3 mm changes the stated dimension by 0.175 mm.",
      },
    ],
    extraFaq: [
      {
        question: "Can I paste fractional inch measurements into a millimeter conversion list?",
        answer:
          "Yes. Open Convert a list with Inches and Millimeters selected, then enable Inch fractions. Paste up to 50 dimensions, one per line: 1/8, 1 1/4, ½ and decimal values can be mixed. A malformed row blocks the whole list and reports its original line number. Copy CSV retains input notation and displayed decimal results; import its source column as text in a spreadsheet to preserve fraction strings. Unit labels and drawing-tolerance expressions are rejected.",
      },
      {
        question: "Can I enter 1/8 or 1 1/4 inches directly?",
        answer: "Yes, in the main input with Inches selected. Enter 1/8 for 3.175 mm or 1 1/4 for 31.75 mm. Common symbols such as ½ also work. A mixed number uses a space, not a plus sign or a hyphen. Do not append unit labels. For several dimensions, enable the separate Inch fractions option in Convert a list.",
      },
      {
        question:
          "Will every fraction of an inch give a whole number of millimeters?",
        answer:
          "Many common fractions produce fractional millimeters. For example, ¼ inch equals 6.35 mm and ⅜ inch equals 9.525 mm. Preserve those decimal digits when the dimensional tolerance requires them.",
      },
    ],
  },
  "square-feet-to-square-meters": {
    primaryKeyword: "square feet to square meters",
    pageTitle: "Square Feet to Square Meters Converter | Unit Converter Base",
    heading: "Square Feet to Square Meters Converter",
    summary: "1 ft² = 0.09290304 m². Enter a total area in square feet (sq ft or sqft) to convert it to square meters.",
    interactiveTable: true,
    aliases: [
      "sq ft to sq m",
      "sqft to sqm",
      "sqft into sqmeter",
      "ft2 to m2",
      "ft² to m²",
      "square feet to square metres",
      "convert square feet to square meters",
    ],
    listValues: [100, 250, 500, 1000],
    listNote:
      "Enter recorded areas, not room lengths. Each row uses the selected area units and display precision independently. The list does not total rooms, add waste or convert prices per unit area; CSV contains the displayed results and unit headers.",
    guidance: conversionGuidance.squareFeet,
    areaUnitGuide: true,
    introduction:
      "Express a floor or land area recorded in square feet in square meters. If your starting information is a room’s length and width, find the square-foot area first using dimensions measured in feet.",
    inputHint:
      "Enter an area, not a side length: 100 means 100 ft². A 10 ft × 12 ft room has an area of 120 ft².",
    steps: [
      "Confirm the source measurement is an area in square feet. For a rectangle, multiply its length and width in feet.",
      "Enter the square-foot value and keep Square meters as the destination.",
      "Read the metric area. Match the display precision to the original measurements.",
    ],
    quickValues: [10, 100, 250, 500, 1000, 2000],
    cases: [
      {
        title: "A 10 ft by 10 ft floor",
        value: 100,
        context:
          "A rectangular floor measures 10 ft along each side. Its area is 10 × 10 = 100 ft².",
        explanation:
          "The exact converted area is 9.290304 m². Any flooring purchase allowance is a separate calculation based on the installation plan.",
      },
      {
        title: "A 1,000 ft² area record",
        value: 1000,
        context:
          "A property record lists an area of 1,000 ft². Express the same stated area in square meters.",
        explanation:
          "The conversion gives 92.90304 m². Keep the record’s definition of measured area when comparing it with another document.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert a list of square-foot areas to square meters?",
        answer:
          "Yes. Open Convert a list and enter up to 50 plain numbers, one per line, with Square feet as the source and Square meters as the destination. Each row converts independently using the selected precision, and Copy CSV includes explicit area-unit headers. Calculate room areas from dimensions first; the list does not add the rows or apply a flooring allowance.",
      },
      {
        question: "Can I convert an irregular floor with this tool?",
        answer:
          "Enter its area in square feet after calculating it. For a shape made from rectangles, calculate each section’s length times width and add the section areas before converting.",
      },
      {
        question: "Can I work out room dimensions from a converted area?",
        answer:
          "Area alone does not determine length and width. A 12 ft by 10 ft rectangle and a 20 ft by 6 ft rectangle both cover 120 ft², or exactly 11.1483648 m². Use the actual measured dimensions; taking the square root gives a side length only when the area is known to be square.",
      },
    ],
  },
  "square-meters-to-square-feet": {
    primaryKeyword: "square meters to square feet",
    pageTitle: "Square Meters to Square Feet Converter | Unit Converter Base",
    heading: "Square Meters to Square Feet Converter",
    summary: "1 m² ≈ 10.7639104167 ft². Enter a total area in square meters (m² or sqm) to convert it to square feet.",
    interactiveTable: true,
    aliases: [
      "square metres to square feet",
      "sq m to sq ft",
      "sqm to sqft",
      "m2 to ft2",
      "m² to ft²",
      "convert square meters to square feet",
    ],
    listValues: [1, 10, 20, 50],
    listNote:
      "Use one measured area per line with a consistent measurement convention. Changing units does not turn gross area into usable area. CSV includes displayed area values only, without purchase allowances, package rounding or a room total.",
    guidance: conversionGuidance.squareMeters,
    areaUnitGuide: true,
    introduction:
      "Read a metric floor-area measurement in square feet for apartment listings, room plans, or space comparisons. The calculator accepts the total area, so length and width measurements need to be multiplied first.",
    inputHint:
      "Enter an area in square meters, such as 20 for a 4 m × 5 m room.",
    steps: [
      "Obtain the area in square meters. Multiply length by width for a rectangle measured in meters.",
      "Enter the area with Square meters as the source and Square feet as the destination.",
      "Read the square-foot result and choose a display precision suitable for the source measurement.",
    ],
    quickValues: [1, 5, 10, 20, 50, 100],
    cases: [
      {
        title: "A 4 m by 5 m room",
        value: 20,
        context:
          "A rectangular room measures 4 m by 5 m, giving an area of 20 m².",
        explanation:
          "The equivalent area is approximately 215.278208 ft². The converted area alone does not specify the room’s length or width in feet.",
      },
      {
        title: "A 50 m² floor plan",
        value: 50,
        context:
          "A floor plan states that its measured area is 50 m². Convert that recorded area to square feet.",
        explanation:
          "The result is approximately 538.195521 ft². Compare floor-area records that use the same measurement convention.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert several square-meter measurements to square feet together?",
        answer:
          "Yes. Convert a list accepts up to 50 plain numeric areas, including decimals, one per line. Select Square meters as the source and Square feet as the destination. Copy CSV preserves each original numeric input and its displayed converted area with unit headers. The tool retains the source measurement convention and does not infer room dimensions or a total.",
      },
      {
        question: "How should I round a converted floor area?",
        answer:
          "Add the original non-overlapping areas and convert the total before final rounding. For example, two 1 m² sections total approximately 21.53 ft² at two decimal places. Rounding each section first to 10.76 ft² and then adding gives 21.52 ft². The list converts rows independently without summing them; extra display digits do not improve measurement accuracy.",
      },
    ],
  },
  "acres-to-square-feet": {
    primaryKeyword: "acres to square feet",
    aliases: [
      "acre to square feet",
      "acres to sq ft",
      "acres to sqft",
      "ac to ft2",
      "convert acres to square feet",
    ],
    introduction:
      "Express a land area recorded in acres in square feet. Enter fractional acres as decimal values, such as 0.25 for a quarter acre or 0.5 for half an acre.",
    inputHint: "Enter decimal acres, such as 0.25 for a quarter acre.",
    steps: [
      "Write a fractional-acre measurement as a decimal. For example, divide 1 by 4 to get 0.25.",
      "Enter that value with Acres as the source and Square feet as the destination.",
      "Read the square-foot area. Retain the source record’s measurement precision and unit definition.",
    ],
    quickValues: [0.1, 0.25, 0.5, 1, 2, 5],
    cases: [
      {
        title: "A quarter-acre lot area",
        value: 0.25,
        context:
          "A record gives a lot area as ¼ acre. Enter 0.25 to express the same area in square feet.",
        explanation:
          "The area is exactly 10,890 ft² under the international-acre definition. Different parcel shapes can have this same area.",
      },
      {
        title: "A 2.5-acre land record",
        value: 2.5,
        context:
          "A land-area record states 2.5 acres. Multiply that value by 43,560.",
        explanation:
          "The resulting area is 108,900 ft². Check the original record’s unit definition when working with historical survey data.",
      },
    ],
    extraFaq: [
      {
        question: "Does an acre have a fixed side length?",
        answer:
          "An acre specifies area. A rectangle 66 ft by 660 ft has an area of one acre, and many other dimensions produce the same 43,560 ft² area.",
      },
    ],
  },
  "square-feet-to-acres": {
    primaryKeyword: "square feet to acres",
    aliases: [
      "sq ft to acres",
      "sqft to acres",
      "ft2 to acres",
      "ft² to acres",
      "convert square feet to acres",
    ],
    introduction:
      "Express a measured square-foot area as a fraction or multiple of an international acre. Use the total area from the source measurement before applying the division by 43,560.",
    inputHint: "Enter an area in square feet, such as 10,890 written as 10890.",
    steps: [
      "Find the total area in square feet. Calculate each section separately if your shape is made of several rectangles.",
      "Enter the total with Square feet as the source and Acres as the destination.",
      "Read the acreage. Choose enough decimal places to represent a small fraction of an acre.",
    ],
    quickValues: [1000, 5000, 10000, 10890, 21780, 43560],
    cases: [
      {
        title: "A 10,890 ft² lot area",
        value: 10890,
        context:
          "A recorded lot area is 10,890 ft². Divide it by the acre factor of 43,560.",
        explanation:
          "The converted value is exactly 0.25 acre. This is an area conversion of the supplied record.",
      },
      {
        title: "A 5,000 ft² measured area",
        value: 5000,
        context:
          "A measured area totals 5,000 ft². Express that area as decimal acres.",
        explanation:
          "The result is approximately 0.114784 acre. Preserve the unrounded value when adding it to other converted areas.",
      },
    ],
    extraFaq: [
      {
        question: "How does the tool display a very small acreage?",
        answer:
          "If the selected decimal-place setting would round a nonzero acreage to zero, the calculator uses scientific notation. For example, one square foot is approximately 2.2957e-5 acre at the default precision. Increase the precision setting when you need additional digits.",
      },
    ],
  },
  "miles-to-km": {
    primaryKeyword: "miles to km",
    pageTitle: "Miles to Km Converter – Road and Race Distances",
    heading: "Miles to Kilometers Converter",
    summary: "1 mile = 1.609344 km. Enter a distance in miles to get kilometers; adjust decimal places or convert a list.",
    raceLabelGuide: true,
    interactiveTable: true,
    listValues: [1, 3, 13.1, 26.2],
    listNote:
      "Use decimal statute-mile distances with Miles selected as the source. A rounded label such as 26.2 miles stays 26.2 miles; it is not replaced by an official race distance. The list converts rows separately and Copy CSV exports the displayed precision, without totaling a trip or estimating travel time.",
    guidance: conversionGuidance.miles,
    aliases: [
      "mile to km",
      "miles to kilometers",
      "miles to kilometres",
      "mi to km",
      "convert miles to km",
      "how many kilometers is 13.1 miles",
      "is 26.2 miles exactly 42.195 km",
    ],
    introduction:
      "Express a road, walking, or recorded distance in kilometers when the source is measured in international miles. Use the stated route distance as the input and retain its original precision when reporting the converted value.",
    inputHint:
      "Enter statute miles, such as 3 or 50. Decimal mile values are supported.",
    steps: [
      "Check that the source distance uses international statute miles.",
      "Enter the mile value and keep Kilometers as the destination.",
      "Read the kilometer result, then choose display precision suitable for the source distance.",
    ],
    quickValues: [1, 3, 6, 10, 26.2, 100],
    cases: [
      {
        title: "A 3-mile walking route",
        value: 3,
        context:
          "A measured walking route is 3 miles long. Express the distance in kilometers for a metric distance record.",
        explanation:
          "The equivalent distance is exactly 4.828032 km. A rounded route label still carries the measurement precision of its source.",
      },
      {
        title: "A 50-mile itinerary",
        value: 50,
        context:
          "A travel itinerary lists a road distance of 50 miles. Convert that value to kilometers.",
        explanation:
          "The equivalent distance is exactly 80.4672 km. Calculating travel time also requires information about speed and the route conditions.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert several mile distances to kilometers at once?",
        answer:
          "Yes. Open Convert a list with Miles as the source and Kilometers as the destination. Enter up to 50 plain numbers, one per line, without mile labels or grouping commas. Each row uses the full international-mile factor before display rounding. Copy CSV includes the displayed results and unit headers; it does not total your trip legs.",
      },
      {
        question: "Can I enter nautical miles in this tool?",
        answer:
          "The Miles option represents statute miles. For a nautical-mile source, multiply the value by 1.852 to obtain kilometers. Confirm the unit when reading marine or aviation distances.",
      },
      {
        question: "Is 13.1 miles exactly a half marathon?",
        answer:
          "13.1 international miles is exactly 21.0824064 km, which is 15.0936 m shorter than the standard half-marathon distance of 21.0975 km. Convert 13.1 as entered when that is your recorded distance. The comparison can instead load the full mile value corresponding to the standard event distance.",
      },
    ],
  },
  "cubic-yards-to-cubic-feet": {
    primaryKeyword: "cubic yards to cubic feet",
    aliases: [
      "cubic yard to cubic feet",
      "cubic yards to cubic foot",
      "yd3 to ft3",
      "yd³ to ft³",
      "convert cubic yards to cubic feet",
    ],
    listValues: [0.25, 0.5, 1, 2],
    listNote:
      "Use one recorded volume per line, with all entries in the selected source unit. This converts volume only; bag counts, coverage depth, material density and ordering allowances are separate calculations. CSV contains the displayed precision.",
    guidance: conversionGuidance.cubicYards,
    cubicVolumeGuide: true,
    introduction:
      "Express a bulk volume in cubic feet when the original order or record uses cubic yards. This helps compare a bulk volume with labeled bag sizes or measurements recorded in cubic feet.",
    inputHint: "Enter a volume in cubic yards, such as 0.5 or 2.",
    steps: [
      "Obtain the volume in cubic yards. Write a fractional value such as half a yard as 0.5 cubic yard.",
      "Enter the value with Cubic yards as the source and Cubic feet as the destination.",
      "Read the cubic-foot result. Perform any bag-count, coverage, or material-allowance calculation separately.",
    ],
    quickValues: [0.25, 0.5, 1, 2, 3, 5],
    cases: [
      {
        title: "Comparing one cubic yard with 3 ft³ bags",
        value: 1,
        context:
          "A bulk volume is listed as 1 yd³. Convert it to cubic feet before comparing it with bags labeled 3 ft³.",
        explanation:
          "One cubic yard is 27 ft³. Dividing 27 by a labeled bag volume of 3 ft³ gives nine bags for the same nominal volume.",
      },
      {
        title: "A 2 yd³ volume record",
        value: 2,
        context:
          "A material order lists a volume of 2 yd³. Express that volume in cubic feet for a placement calculation.",
        explanation:
          "The volume is 54 ft³. At a uniform depth of 0.5 ft, that geometric volume covers 54 ÷ 0.5 = 108 ft² before separate material allowances.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert several cubic-yard quantities to cubic feet together?",
        answer:
          "Yes. Convert a list accepts up to 50 plain numbers, one per line, including decimal quantities such as 0.5 cubic yard. Keep Cubic yards as the source and Cubic feet as the destination. It converts every row independently and copies the displayed results as CSV with unit headers. It does not round to full bags or infer a material weight.",
      },
      {
        question: "Can I turn this cubic-foot result into a material weight?",
        answer:
          "Volume-to-weight calculations also require the material’s bulk density and a defined weight unit. Moisture and compaction can affect bulk density. Use suitable material data after converting the volume.",
      },
    ],
  },
  "cm-to-feet-and-inches": {
    summary: "190.5 cm = 6 ft 3 in. Enter a height in centimeters to see whole feet and the remaining inches.",
    primaryKeyword: "cm to feet and inches",
    interactiveTable: true,
    heightFormatGuide: true,
    guidance: conversionGuidance.heightCentimeters,
    aliases: [
      "centimeters to feet and inches",
      "centimetres to feet and inches",
      "cm to ft and in",
      "convert cm to feet and inches",
      "190.5 cm in feet",
      "190.5cm in feet",
    ],
    introduction:
      "Read a centimeter height as a combination of whole feet and remaining inches. This calculator displays both parts together and carries a rounded 12-inch remainder into the next foot.",
    inputHint:
      "Enter a nonnegative height in centimeters. Results show whole feet and remaining inches.",
    steps: [
      "Enter the height in centimeters.",
      "Keep Feet and inches as the destination and read both parts of the result.",
      "Choose 0 decimal places for the nearest whole inch or more places for decimal inches. Swap units to carry the same height into the feet-and-inches input fields.",
    ],
    quickValues: [150, 160, 170, 175, 180, 190.5],
    cases: [
      {
        title: "A height recorded as 180 cm",
        value: 180,
        context:
          "A height record gives 180 cm. Divide by 2.54 to find the total inches, then separate the whole feet.",
        explanation:
          "The result is approximately 5 ft 10.866142 in. At whole-inch precision, the displayed measurement rounds to 5 ft 11 in.",
      },
      {
        title: "A height recorded as 190.5 cm",
        value: 190.5,
        context:
          "A measurement is 190.5 cm. Express it in whole feet and remaining inches.",
        explanation:
          "The measurement equals 75 total inches, which is 6 ft 3 in, or 6.25 decimal feet. The remaining inches stay below 12 in a normalized combination; 6.3 decimal feet would describe a different height.",
      },
    ],
    extraFaq: [
      {
        question: "Does swapping a rounded height use the rounded inch label?",
        answer:
          "Swap uses the height from the input fields before display rounding. For example, 180 cm can display as 5 ft 11 in at zero decimal places, but swapping keeps the original 180 cm. Typing 5 ft 11 in as a new record gives 180.34 cm instead.",
      },
    ],
  },
  "feet-and-inches-to-cm": {
    primaryKeyword: "feet and inches to cm",
    interactiveTable: true,
    heightFormatGuide: true,
    guidance: conversionGuidance.heightFeet,
    aliases: [
      "feet and inches to centimeters",
      "feet and inches to centimetres",
      "ft and in to cm",
      "feet inches to cm",
      "convert feet and inches to cm",
    ],
    introduction:
      "Enter a height using separate whole-foot and inch values to obtain centimeters. The inch field accepts decimals, so measurements such as 5 ft 6.5 in can be converted directly.",
    inputHint:
      "Use whole feet and decimal inches. Enter 0 for an unused field.",
    steps: [
      "Enter the whole number of feet in the Feet field.",
      "Enter the additional inches, using a decimal for a fraction. Enter 0 in either field when that part is unused.",
      "Read the centimeter result. Adjust decimal places, copy the result, or swap units to display the same height in normalized feet and inches.",
    ],
    quickValues: [4.5, 5, 5.5, 5.75, 6, 6.25],
    cases: [
      {
        title: "A 5 ft 6 in height",
        value: 5.5,
        context:
          "Enter 5 in the Feet field and 6 in the Inches field. Each foot contributes 30.48 cm and each inch contributes 2.54 cm.",
        explanation:
          "The resulting height is 167.64 cm. The table expresses the source measurement as a feet-and-inches combination.",
      },
      {
        title: "A 6 ft 3 in height",
        value: 6.25,
        context:
          "Enter 6 whole feet and 3 additional inches. The total is 75 inches.",
        explanation:
          "Multiplying 75 by 2.54 gives 190.5 cm. Entering 6.3 as a decimal-foot value would describe a different height.",
      },
    ],
    extraFaq: [
      {
        question: "How do I enter half an inch?",
        answer:
          "Enter 0.5 in the Inches field. For a height of 5 ft 6½ in, enter 5 feet and 6.5 inches to get 168.91 cm.",
      },
      {
        question: "Is 5.5 feet the same as 5 feet 5 inches?",
        answer:
          "5.5 decimal feet equals 5 ft 6 in, or 167.64 cm. A record of 5 ft 5 in equals 165.1 cm. In this calculator use whole feet and separate inches; the height-format reference can load either record without asking you to type a decimal into the Feet field.",
      },
    ],
  },
  "ml-to-us-fl-oz": {
    primaryKeyword: "ml to us fl oz",
    interactiveTable: true,
    listValues: [30, 100, 250, 500],
    listNote:
      "Enter one mL volume per line. All rows use the selected fluid-ounce definition; choose US or Imperial explicitly and keep different source systems separate. CSV includes displayed values and unit headers. These are volume conversions, not weight-ounce or density calculations.",
    guidance: conversionGuidance.millilitersFluid,
    fluidOunceGuide: true,
    aliases: [
      "ml to oz",
      "ml to ounces",
      "ml to fl oz",
      "milliliters to fluid ounces",
      "millilitres to fluid ounces",
      "convert ml to oz",
      "ml to oz conversion",
      "ml to us fluid ounces",
    ],
    introduction:
      "Read a metric liquid volume in US fluid ounces when comparing drink containers, travel bottles, or recipe quantities. The result uses the US liquid definition. Check the label before converting a product that may use Imperial measures.",
    inputHint:
      "Enter milliliters. The default result uses US fluid ounces, a unit of volume.",
    steps: [
      "Enter the liquid volume in milliliters, such as 500 for a 500 mL bottle.",
      "Keep Milliliters as the source and US fluid ounces as the destination. Choose Imperial fluid ounces if that is the definition on your label.",
      "Read the volume result and choose the decimal places you need. Copy the result together with its unit.",
    ],
    quickValues: [5, 30, 100, 150, 250, 500],
    cases: [
      {
        title: "A 500 mL drink bottle",
        value: 500,
        context:
          "A bottle lists its capacity as 500 mL. Convert that capacity to compare it with US drink sizes.",
        explanation:
          "The capacity is about 16.907 US fl oz. It is larger than 16 US fl oz, which equals 473.176473 mL.",
      },
      {
        title: "A 100 mL travel container",
        value: 100,
        context:
          "A small container is labeled 100 mL. Express its nominal volume in US fluid ounces.",
        explanation:
          "The result is about 3.3814 US fl oz. Travel rules may publish rounded equivalents and their own container limits. Use the limit stated by the relevant authority.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert a list of mL volumes to US fluid ounces?",
        answer:
          "Yes. Convert a list accepts up to 50 plain mL numbers, one per line. Select Milliliters and US fluid ounces, then adjust precision or Copy CSV. Choose Imperial fluid ounces as the destination when that definition is needed. Each row is independent, and CSV includes the selected units and displayed precision without estimating mass or combining the rows.",
      },
      {
        question:
          "Why do some 500 mL labels say 16.9 fl oz and others 17.6 fl oz?",
        answer:
          "500 mL is about 16.907 US fl oz or 17.598 Imperial fl oz. Those rounded labels use different fluid-ounce definitions. Select the matching system before comparing values.",
      },
    ],
  },
  "us-fl-oz-to-ml": {
    primaryKeyword: "us fl oz to ml",
    interactiveTable: true,
    listValues: [1, 2, 8, 12, 16],
    listNote:
      "Use one numeric fluid-ounce volume per line and select the matching source definition. US and Imperial fluid ounces are different volumes. Keep them in separate lists; CSV records the selected unit names and displayed values, not a source system inferred from the numbers.",
    guidance: conversionGuidance.fluidMilliliters,
    fluidOunceGuide: true,
    aliases: [
      "oz to ml",
      "ounces to ml",
      "fl oz to ml",
      "fluid ounces to milliliters",
      "fluid ounces to millilitres",
      "us fluid ounces to ml",
      "convert oz to ml",
    ],
    introduction:
      "Express a US fluid-ounce volume in milliliters for a beverage, a liquid ingredient, or a container specification. Use the fl oz marking to confirm the amount is a volume. A plain oz weight label requires a mass conversion instead.",
    inputHint:
      "Enter US fluid ounces. For an Imperial label, change the source unit to Imperial fluid ounces.",
    steps: [
      "Confirm the fluid-ounce definition on the label. Keep US fluid ounces selected for a US measurement, or choose Imperial fluid ounces when that definition is specified.",
      "Enter the volume as a number. For half a US fluid ounce, enter 0.5.",
      "Keep Milliliters as the destination, then read or copy the result. Round the final amount to the resolution of your measuring vessel.",
    ],
    quickValues: [1, 2, 4, 8, 12, 16],
    cases: [
      {
        title: "A 12 US fl oz drink can",
        value: 12,
        context:
          "A drink can is labeled 12 US fl oz. Find the equivalent capacity in milliliters.",
        explanation:
          "The exact conversion is 354.88235475 mL. A package may show 355 mL because its metric label is rounded.",
      },
      {
        title: "2 US fl oz of a liquid ingredient",
        value: 2,
        context:
          "A recipe calls for 2 US fl oz of a liquid. Convert the volume before measuring it in a graduated metric vessel.",
        explanation:
          "The volume is 59.147059125 mL. If the recipe lists 2 oz by weight, use mass units or a scale. Ingredient density connects mass with volume.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert several US fluid-ounce volumes to mL and copy CSV?",
        answer:
          "Yes. Enter up to 50 plain numbers in Convert a list with US fluid ounces and Milliliters selected. Copy CSV exports the displayed mL results with explicit unit headers. For Imperial labels, select Imperial fluid ounces as the source and use a separate list. The input does not infer the fluid-ounce system, density or actual container contents.",
      },
      {
        question:
          "Why does a 16 fl oz container have different mL values in the US and UK?",
        answer:
          "16 US fl oz equals 473.176473 mL. The same number of Imperial fluid ounces equals 454.609 mL. US and Imperial fluid ounces are different units, so the numerical ounce count alone does not identify the volume.",
      },
    ],
  },
  "celsius-to-kelvin": {
    primaryKeyword: "celsius to kelvin",
    interactiveTable: true,
    listValues: [0, 20, 25, 100],
    listNote: "Enter absolute Celsius readings, not changes or gas-law ratios. Each line follows the selected source and destination units; Kelvin source values must be nonnegative. CSV exports the displayed precision with explicit units. Keep original readings for later calculations.",
    guidance: conversionGuidance.celsiusKelvinReadings,
    temperatureGuide: "celsius-to-kelvin",
    aliases: [
      "c to k",
      "°c to k",
      "centigrade to kelvin",
      "convert celsius to kelvin",
      "celsius to kelvin conversion",
    ],
    introduction:
      "Translate a Celsius thermometer reading into Kelvin for a scientific record or a calculation that requires absolute temperature. Adding the fixed offset changes the zero point while preserving the size of each scale interval.",
    inputHint:
      "Enter a Celsius reading at or above −273.15 °C. This converts a reading, not a temperature difference.",
    steps: [
      "Enter the absolute Celsius reading from the thermometer or record. Negative Celsius values are valid down to −273.15 °C.",
      "Keep Celsius as the source and Kelvin as the destination. The calculator adds 273.15.",
      "Read or copy the result in K. Keep unrounded values for later calculations and choose display precision that fits your measurement.",
    ],
    quickValues: [-273.15, -40, 0, 20, 25, 37],
    cases: [
      {
        title: "A laboratory reading of 25 °C",
        value: 25,
        context:
          "A sample is recorded at 25 °C, and a gas-law calculation requires the absolute temperature in kelvins.",
        explanation:
          "The input temperature becomes 298.15 K. Use the Kelvin value when the equation requires an absolute temperature.",
      },
      {
        title: "A cold-chamber reading of −40 °C",
        value: -40,
        context:
          "A test chamber reports −40 °C. Convert that same reading to Kelvin for the test record.",
        explanation:
          "Adding 273.15 gives 233.15 K. A negative Celsius value can represent a positive absolute temperature.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert several Celsius readings to Kelvin together?",
        answer: "Yes. Convert a list accepts up to 50 plain numeric readings with Celsius and Kelvin selected. It applies the exact 273.15 offset separately to each reading and can copy the displayed results as CSV. Below −273.15 °C, the list reports the source line and withholds all results. Changes such as a rise of 10 °C are a different quantity and do not need that offset.",
      },
      {
        question: "Why must gas-law calculations use Kelvin?",
        answer:
          "Gas-law temperature ratios and terms such as PV = nRT use temperature measured from absolute zero. A Celsius reading includes an offset, so substituting it directly changes the ratio. For example, 20 °C and 40 °C correspond to 293.15 K and 313.15 K. The second absolute temperature is not twice the first.",
      },
    ],
  },
  "kelvin-to-celsius": {
    primaryKeyword: "kelvin to celsius",
    interactiveTable: true,
    listValues: [0, 77, 273, 273.15, 300],
    listNote: "Use one nonnegative absolute Kelvin reading per line with the default units. The list follows the selected unit pair and precision. Zero kelvin is valid; negative Kelvin readings withhold all results. CSV contains displayed Celsius readings, not temperature changes or inferred instrument corrections.",
    guidance: conversionGuidance.kelvinCelsiusReadings,
    temperatureGuide: "kelvin-to-celsius",
    aliases: [
      "k to c",
      "k to °c",
      "kelvin to centigrade",
      "convert kelvin to celsius",
      "kelvin to celsius conversion",
    ],
    introduction:
      "Read a scientific or instrument temperature in Celsius by moving the zero point from absolute zero to the Celsius reference. This is useful when comparing Kelvin-based data with a Celsius thermometer or a test specification.",
    inputHint:
      "Enter a Kelvin reading of 0 K or higher. The result may be negative in Celsius.",
    steps: [
      "Enter the Kelvin reading as a number. Use 0 for absolute zero.",
      "Keep Kelvin as the source and Celsius as the destination. The calculator subtracts 273.15.",
      "Read the Celsius result, including its sign. Adjust display precision and copy the value together with the °C unit if needed.",
    ],
    quickValues: [0, 77, 273.15, 298.15, 300, 373.15],
    cases: [
      {
        title: "An instrument reading of 300 K",
        value: 300,
        context:
          "An instrument displays 300 K. Express the reading in Celsius for a measurement log.",
        explanation:
          "Subtracting 273.15 gives 26.85 °C. The temperature is the same physical reading expressed on another scale.",
      },
      {
        title: "A cryogenic test reading of 77 K",
        value: 77,
        context:
          "A cryogenic test display shows 77 K. Convert the reported number to Celsius.",
        explanation:
          "The equivalent is −196.15 °C. Keep the negative sign when copying the Celsius value into a report.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert a Kelvin data list to Celsius and export CSV?",
        answer: "Yes. Enter up to 50 plain Kelvin numbers with Kelvin and Celsius selected. Every row is an absolute reading; subtract 273.15 from each. Zero K becomes −273.15 °C. A negative Kelvin row reports its line number and withholds the full list until corrected. Copy CSV includes selected unit headers and the displayed precision, so retain enough digits for later work.",
      },
      {
        question: "Does 273 K equal 0 °C?",
        answer:
          "273 K equals −0.15 °C. Exactly 0 °C corresponds to 273.15 K. Using 273 as the offset gives a rough classroom approximation with a 0.15-degree difference.",
      },
    ],
  },
  "grams-to-pounds": {
    summary: "1,000 g ≈ 2.20462 lb. Choose decimal pounds or split the weight into 2 lb and about 3.274 oz.",
    primaryKeyword: "grams to pounds",
    allowPoundsOuncesResult: true,
    interactiveTable: true,
    listValues: [100, 250, 500, 1000],
    listNote:
      "Enter gram measurements as plain numbers, one per line. Each record converts independently to the selected single unit; choosing a pounds + ounces main result does not change this list or CSV. Copy CSV includes unit headers and displayed precision. The list does not add ingredient amounts or apply shipping increments.",
    guidance: conversionGuidance.gramsToPounds,
    aliases: [
      "g to lb",
      "g to lbs",
      "grams to lbs",
      "gram to pound",
      "convert grams to pounds",
      "100g to pounds",
      "grams to pounds and ounces",
      "grams to pounds and oz",
      "convert grams to pounds and ounces",
    ],
    introduction:
      "Read a gram-based mass as decimal pounds or as whole pounds plus remaining weight ounces. Use the format that matches your package record, recipe or specification. For a parcel, include the packaging when the shipping limit applies to the entire package.",
    inputHint:
      "Enter grams, such as 500. With Pounds as the destination, choose decimal pounds or pounds + ounces. Both use avoirdupois mass units.",
    steps: [
      "Enter the mass in grams from your scale or label. Use the same basis, such as net or packed mass, when comparing two measurements.",
      "Keep Grams as the source and Pounds as the destination. The calculator divides by 453.59237.",
      "Choose Decimal pounds or Pounds + ounces under Result format. Decimal places applies to the pound value or the remaining ounces respectively. Copy includes the displayed units.",
    ],
    quickValues: [100, 250, 453.59237, 500, 1000, 2000],
    cases: [
      {
        title: "A 500 g package",
        value: 500,
        context:
          "A small package has a measured packed mass of 500 g. Express that same packed mass in pounds.",
        explanation:
          "The package weighs about 1.102311 decimal pounds. Choose Pounds + ounces to split the fractional pound into remaining weight ounces; the fractional digits alone are not an ounce amount.",
      },
      {
        title: "A 250 g ingredient portion",
        value: 250,
        context:
          "A recipe specifies 250 g of an ingredient, while a comparison chart uses pounds by weight.",
        explanation:
          "The portion is approximately 0.551156 lb. A mass conversion is independent of ingredient density. Measuring this amount in cups would require additional information about the ingredient.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert a list of gram measurements to pounds?",
        answer:
          "Yes. Open Convert a list, keep Grams as the source and Pounds as the destination, and enter up to 50 plain numbers on separate lines. Copy CSV exports the displayed decimal-pound results with unit headers, independently of the main result format. Each record converts independently; the list does not add their masses or apply package billing rules.",
      },
      {
        question: "Can I show grams as pounds and ounces?",
        answer:
          "Yes. With Pounds as the destination, choose Pounds + ounces under Result format. A 500 g mass is approximately 1 lb 1.636981 oz at six decimal places. One pound contains 16 avoirdupois ounces; a rounded 16 oz carries into the next pound. Copy includes both unit labels. Decimal pounds remains available, while list results and CSV always use the selected single unit.",
      },
      {
        question: "Does 1.5 decimal pounds mean 1 pound 5 ounces?",
        answer:
          "1.5 lb means 1 lb plus half a pound, which is 8 oz because there are 16 avoirdupois ounces per pound. The mixed result is 1 lb 8 oz. Whole pounds and remaining ounces are displayed separately; these are weight ounces, not fluid ounces.",
      },
      {
        question:
          "Should I round a gram-to-pound result before comparing a weight limit?",
        answer:
          "Compare using the unrounded converted amount when possible, then apply the specific limit or carrier rounding rule. Display rounding can hide a small excess. The number of displayed digits also does not increase the accuracy of the original scale reading.",
      },
    ],
  },
  "pounds-to-grams": {
    primaryKeyword: "pounds to grams",
    allowPoundsOunces: true,
    interactiveTable: true,
    poundFractionGuide: true,
    listValues: [0.25, 0.5, 1, 1.5],
    listNote:
      "Use decimal pounds: ¼ lb is 0.25, ½ lb is 0.5 and 1 lb 8 oz is 1.5. Enter one plain number per line without fraction marks, lb labels or grouping commas. Each row converts separately; Copy CSV exports displayed results with units and does not total the masses.",
    guidance: conversionGuidance.poundsToGrams,
    aliases: [
      "lb to g",
      "lbs to g",
      "lbs to grams",
      "pound to gram",
      "convert pounds to grams",
      "1/4 pound in grams",
      "half a pound in grams",
      "1 and a half pounds in grams",
      "pounds and ounces to grams",
      "lb oz to grams",
      "lbs and oz to grams",
    ],
    introduction:
      "Express a pound-based ingredient amount or product mass in grams for a metric kitchen scale or a specification sheet. Choose Decimal pounds for a single number or Pounds + ounces to enter a mixed-unit label in separate fields.",
    inputHint:
      "Enter decimal pounds, or choose Pounds + ounces and enter the two parts separately. For example, 1 lb 8 oz is the same mass as 1.5 decimal pounds.",
    steps: [
      "Choose Decimal pounds for a single value, or Pounds + ounces for separate whole-pound and ounce fields. Use 0 for an unused part.",
      "Enter the resulting number with Pounds selected as the source and Grams as the destination.",
      "Read the gram result. Choose a final amount that matches the resolution of your scale and copy the value if needed.",
    ],
    quickValues: [0.25, 0.5, 1, 2, 5, 10],
    cases: [
      {
        title: "Half a pound in a recipe",
        value: 0.5,
        context:
          "A recipe calls for half a pound of an ingredient by weight. Convert the amount for a scale that reads grams.",
        explanation:
          "The exact conversion is 226.796185 g. A scale that reads whole grams would show about 227 g. The conversion factor remains exact even when the scale has a coarser resolution.",
      },
      {
        title: "A 5 lb bag",
        value: 5,
        context:
          "A product bag lists a net mass of 5 lb. Convert the labeled net mass to grams.",
        explanation:
          "The labeled amount converts to 2,267.96185 g. Packaging adds mass, so a packed shipping weight can differ from the net contents printed on the bag.",
      },
    ],
    extraFaq: [
      {
        question: "Can I convert several pound amounts to grams together?",
        answer:
          "Yes. Open Convert a list with Pounds as the source and Grams as the destination. Enter up to 50 decimal numbers on separate lines, such as 0.25 for a quarter pound. Each row uses the full 453.59237 factor before display rounding. Copy CSV includes the displayed results and unit headers; it does not total the rows.",
      },
      {
        question: "How do I enter a quarter pound or one and a half pounds?",
        answer:
          "Enter 0.25 for ¼ lb and 1.5 for 1½ lb. These convert to 113.3980925 g and 680.388555 g respectively. The Fractional pound inputs buttons load decimal values. Decimal input and list rows use plain numbers rather than 1/4 or mixed-fraction text; Pounds + ounces uses separate whole-pound and decimal-ounce fields.",
      },
      {
        question: "Can I enter pounds and ounces directly to get grams?",
        answer:
          "Yes. With Pounds as the source, choose Pounds + ounces. Enter nonnegative whole pounds and a nonnegative ounce amount, using 0 for an unused part. Decimal ounces and amounts of 16 oz or more are included in the total. For example, 1 lb 8 oz equals 1.5 lb and converts to 680.388555 g. The list continues to use decimal pounds rather than mixed-unit text.",
      },
      {
        question: "Can I use pounds to grams for a fluid-ounce recipe amount?",
        answer:
          "This tool converts mass. A fluid ounce measures volume, and its mass depends on the ingredient’s density. For a liquid volume label, use a fluid-ounce volume conversion or weigh the ingredient as directed by the recipe.",
      },
    ],
  },
};
