import type { CategoryId } from "./units";

// The category pages help readers choose an input format before opening a tool.
export const categoryGuides: Record<CategoryId, { intro: string; heading: string; advice: string }> = {
  length: {
    intro: "Choose units for a dimension, a height or a route distance. Use decimal values here, or pick a tool below for fractions or feet and inches.",
    heading: "How is the length written?",
    advice: "A height of 5 ft 6 in is 5.5 decimal feet because 6 inches make half a foot. A drawing marked 1/8 in means 3.175 mm because one inch equals exactly 25.4 mm. For a run labeled 5K, start with 5 kilometers.",
  },
  weight: {
    intro: "Convert a package weight, a recipe quantity or a scale reading. Choose a single unit here or use the pounds and ounces tools below.",
    heading: "Read the weight on the label",
    advice: "One pound equals exactly 0.45359237 kg. A parcel marked 2 lb 8 oz weighs 2.5 lb because there are 16 ounces in a pound. For a recipe, check whether the label says oz for weight or fl oz for volume. Converting between the two requires the ingredient’s density.",
  },
  temperature: {
    intro: "Convert a thermometer reading between Celsius, Fahrenheit and kelvin. Enter the temperature shown on the scale, including any minus sign.",
    heading: "A reading or a change in temperature?",
    advice: "The lowest possible reading is 0 K (−273.15 °C). Water at 20 °C reads 68 °F. If it warms to 30 °C, it reads 86 °F. The rise is 10 °C or 18 °F. For a temperature change, convert both readings here and subtract the results.",
  },
  volume: {
    intro: "Check a container label or convert a bulk volume. Choose US or Imperial units for liquid measures, or cubic units for fill and storage.",
    heading: "Which volume did you measure?",
    advice: "One US liquid gallon holds 3.785411784 liters. One Imperial gallon holds 4.54609 liters. For bulk materials, a cubic yard holds 27 cubic feet. If you only have a length, width and depth, calculate volume first.",
  },
  area: {
    intro: "Convert a measured floor area or land parcel. If your plan gives only lengths, use the square footage calculator below to find the area first.",
    heading: "Start with the measured area",
    advice: "A 10 ft by 12 ft room covers 120 ft². Multiply 120 by 0.09290304 to get 11.1483648 square meters. For a lot record, 10,890 ft² is a quarter acre. Keep usable floor area and total lot area separate when comparing properties.",
  },
  pressure: {
    intro: "Read a pressure gauge or equipment label in psi, bar, kPa, Pa or standard atmospheres. Match the source unit to the marking on the instrument.",
    heading: "Keep the same pressure reference",
    advice: "One bar equals 100,000 Pa. A tire gauge showing 32 psi reads about 2.21 bar or 221 kPa. All three are gauge readings. To compare with absolute pressure, you also need the local atmospheric pressure. For a pressure drop, convert the difference directly.",
  },
};

export const constructionGroups = [
  {
    title: "Dimensions and lumber",
    guide: "Start with surface area for a floor, volume for a space with depth, or board feet for rectangular lumber.",
    tools: ["square-footage", "cubic-yard", "board-foot"],
  },
  {
    title: "Concrete foundations and costs",
    guide: "Use the slab tool for concrete quantity and the cost tool for a quote. For footings and holes, choose the shape that matches the space you will fill.",
    tools: ["concrete-slab", "concrete-slab-cost", "concrete-footing", "concrete-tube", "post-hole-concrete"],
  },
  {
    title: "Walls and steps",
    guide: "Poured walls use net volume after openings. Block walls use face area and joint dimensions. The steps calculator assumes a solid stair profile on a flat base.",
    tools: ["concrete-wall", "concrete-block-wall", "concrete-steps"],
  },
  {
    title: "Fill and paving",
    guide: "Use the density for the material as measured. Check whether the supplier quotes loose or compacted material before converting a volume into tons.",
    tools: ["gravel", "sand", "asphalt", "asphalt-millings"],
  },
];
