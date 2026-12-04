import { sandTool, type SandTool } from "./sand";
import { millingsTool, type MillingsTool } from "./millings";
import { asphaltTool, type AsphaltTool } from "./asphalt";
import { geometryGuidance } from "./geometry-guidance";
import { concreteFormGuidance } from "./concrete-form-guidance";
import { wallGuidance } from "./wall-guidance";
import { gravelGuidance } from "./gravel-guidance";
import { foundationGuidance } from "./foundation-guidance";
import { slabGuidance } from "./slab-guidance";
import { boardFootTool, type BoardFootTool } from "./board-foot";
import type { SlabCostOptions } from "../lib/slab-cost";
import type { BlockWallOptions } from "../lib/block-wall";
import type { ConcreteOptions } from "../lib/concrete";
import type { GravelOptions } from "../lib/gravel";
import type { GeometryMode, GeometrySection } from "../lib/geometry";

export interface GeometryConstructionTool {
  slug: string;
  name: string;
  mode: GeometryMode;
  estimator?:
    | "gravel"
    | "concrete-slab"
    | "concrete-tube"
    | "concrete-footing"
    | "concrete-steps"
    | "concrete-post-hole"
    | "concrete-wall"
    | "block-wall"
    | "slab-cost";
  guidance?: { title: string; paragraphs: string[] };
  formulaHeading?: string;
  tableCaption?: string;
  tableNote?: string;
  sources?: { label: string; url: string }[];
  description: string;
  primaryKeyword: string;
  aliases: string[];
  introduction: string;
  steps: string[];
  formulas: { label: string; equation: string }[];
  note: string;
  cases: {
    title: string;
    context: string;
    explanation: string;
    sections: GeometrySection[];
    gravel?: GravelOptions;
    gravelMaterial?: string;
    concrete?: ConcreteOptions;
    slabProduct?: string;
    blocks?: BlockWallOptions;
    cost?: SlabCostOptions;
  }[];
  table: {
    label: string;
    sections: GeometrySection[];
    cost?: SlabCostOptions;
  }[];
  faqs: { question: string; answer: string }[];
  related: { label: string; url: string }[];
}
export const geometryConstructionTools: GeometryConstructionTool[] = [
  {
    slug: "square-footage-calculator",
    name: "Square Footage Calculator",
    mode: "area",
    primaryKeyword: "square footage calculator",
    aliases: [
      "calculate square footage",
      "how to calculate square footage",
      "how to calculate square footage of a room",
      "room square footage calculator",
      "triangle square footage calculator",
      "how to calculate circle square footage",
    ],
    description:
      "Calculate square footage from room dimensions. Add rectangular, triangular, or circular areas, combine multiple spaces, and see totals in square feet and square meters.",
    introduction:
      "Measure a room or a flat surface and calculate its area. Split an irregular outline into simple, non-overlapping shapes, add each shape below, and combine the areas. Each area can use its own length unit and quantity.",
    guidance: geometryGuidance.area,
    steps: [
      "Choose a shape. Enter length and width for a rectangle, base and perpendicular height for a triangle, or diameter for a circle.",
      "Select the unit used for that area's dimensions. Use decimal measurements: 5 ft 6 in is 5.5 feet or 66 inches.",
      "Add other non-overlapping areas. Use Quantity for identical shapes, then read the combined square-foot and square-meter results.",
      "Copy the total or adjust decimal places. Measure alcoves separately and avoid counting an overlapping space twice.",
    ],
    formulas: [
      { label: "Rectangle", equation: "area = length × width" },
      { label: "Triangle", equation: "area = base × perpendicular height ÷ 2" },
      { label: "Circle", equation: "area = π × (diameter ÷ 2)²" },
      {
        label: "Combined area",
        equation: "total area = sum of (each shape's area × quantity)",
      },
    ],
    note: "All dimensions are converted to feet before calculating square feet. One square foot is exactly 0.09290304 m². Triangle height must meet the base at a right angle. For a circle, enter the full diameter across the center. The total is geometric surface area. Flooring waste and local property-measurement rules require separate decisions.",
    cases: [
      {
        title: "A 12 ft × 10 ft room",
        context: "Measure a rectangular room as 12 feet long and 10 feet wide.",
        sections: [
          {
            shape: "rectangle",
            length: 12,
            width: 10,
            unit: "ft",
            quantity: 1,
          },
        ],
        explanation:
          "Multiply 12 by 10 to get 120 ft², or 11.1483648 m². This is the measured area before any flooring waste allowance.",
      },
      {
        title: "An L-shaped floor in two parts",
        context:
          "Divide an L-shaped outline into a 12 ft × 10 ft rectangle and a separate 6 ft × 4 ft rectangle.",
        sections: [
          {
            shape: "rectangle",
            length: 12,
            width: 10,
            unit: "ft",
            quantity: 1,
          },
          { shape: "rectangle", length: 6, width: 4, unit: "ft", quantity: 1 },
        ],
        explanation:
          "The two non-overlapping areas are 120 ft² and 24 ft². Add them to get 144 ft². Drawing the split first helps prevent double counting.",
      },
    ],
    table: [10, 12, 15, 20].map((length) => ({
      label: `${length} ft × 10 ft`,
      sections: [
        { shape: "rectangle", length, width: 10, unit: "ft", quantity: 1 },
      ],
    })),
    faqs: [
      {
        question: geometryGuidance.area.question,
        answer: geometryGuidance.area.answer,
      },
      {
        question: "How do I calculate the square footage of a room?",
        answer:
          "For a rectangular room, measure its length and width in feet and multiply them. A 12 ft by 10 ft room is 120 ft². Divide an irregular room into simple shapes and add their non-overlapping areas.",
      },
      {
        question: "How do I enter feet and inches for a room dimension?",
        answer:
          "Use decimal feet or select Inches as the dimension unit. A length of 5 feet 6 inches is 5.5 feet or 66 inches. A length of 5.6 feet represents a different measurement.",
      },
      {
        question: "Can I add rooms measured in different units?",
        answer:
          "Yes. Each area has its own dimension unit. The calculator converts each shape to square feet before adding it, then also displays square meters.",
      },
      {
        question: "Does this square footage total include flooring waste?",
        answer:
          "The result is measured geometric area. Add any cutting or waste allowance separately according to the material, layout, and supplier guidance. A room-area calculation also does not establish legally reportable living area.",
      },
    ],
    related: [
      {
        label: "Board Foot Calculator",
        url: "/construction/board-foot-calculator/",
      },
      {
        label: "Concrete Block Wall Calculator",
        url: "/construction/concrete-block-wall-calculator/",
      },
      {
        label: "Square feet to square meters",
        url: "/area/square-feet-to-square-meters/",
      },
      {
        label: "Square meters to square feet",
        url: "/area/square-meters-to-square-feet/",
      },
      { label: "Square feet to acres", url: "/area/square-feet-to-acres/" },
      {
        label: "Cubic Yard Calculator",
        url: "/construction/cubic-yard-calculator/",
      },
    ],
  },
  {
    slug: "cubic-yard-calculator",
    name: "Cubic Yard Calculator",
    mode: "volume",
    primaryKeyword: "cubic yard calculator",
    aliases: [
      "cubic yards calculator",
      "calculate cubic yards",
      "how to calculate cubic yards",
      "square feet to cubic yards calculator",
      "how to calculate cubic yards from square feet",
      "calculate cubic yards of dirt",
    ],
    description:
      "Calculate cubic yards from length, width, and depth, or from area and depth. Add multiple sections and see volume in cubic yards, cubic feet, and cubic meters.",
    introduction:
      "Find the geometric volume of a uniform-depth space from its dimensions or a known footprint area. Enter depth separately so you can use feet for a footprint and inches for depth. Add sections with different dimensions or depths to calculate the whole volume.",
    guidance: geometryGuidance.volume,
    steps: [
      "Choose Length × width × depth or Area × depth for each section. Enter the footprint dimensions or the known area.",
      "Choose the footprint unit, then enter depth and its own unit. For a 4-inch layer, enter 4 and select Inches for depth.",
      "Add more sections or use Quantity for identical volumes. The calculator sums all valid sections.",
      "Read or copy cubic yards, cubic feet, and cubic meters. Account for compaction, settlement, or ordering allowances separately for your material.",
    ],
    formulas: [
      {
        label: "Dimensions in feet",
        equation: "cubic yards = length (ft) × width (ft) × depth (ft) ÷ 27",
      },
      {
        label: "Depth in inches",
        equation: "cubic yards = length (ft) × width (ft) × depth (in) ÷ 324",
      },
      {
        label: "Known area",
        equation: "cubic yards = area (ft²) × depth (in) ÷ 324",
      },
      {
        label: "Combined volume",
        equation: "total volume = sum of (each section's volume × quantity)",
      },
    ],
    note: "The factor 324 is 12 inches per foot multiplied by 27 cubic feet per cubic yard. An area alone does not determine a volume: depth is required. One cubic yard equals 27 ft³ or exactly 0.764554857984 m³. These results describe geometric volume. Turning volume into material weight requires density.",
    cases: [
      {
        title: "A 12 ft × 10 ft area at 4 inches deep",
        context:
          "A rectangular space is 12 feet by 10 feet with a uniform depth of 4 inches.",
        sections: [
          {
            mode: "dimensions",
            length: 12,
            width: 10,
            unit: "ft",
            depth: 4,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
        explanation:
          "The volume is 12 × 10 × (4 ÷ 12) = 40 ft³. Divide by 27 to get approximately 1.481481 yd³. The dimensional calculation does not add an ordering allowance.",
      },
      {
        title: "200 ft² at 3 inches deep",
        context:
          "The footprint area is already known to be 200 ft². Use Area × depth mode with a 3-inch depth.",
        sections: [
          {
            mode: "area-depth",
            area: 200,
            areaUnit: "ft2",
            depth: 3,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
        explanation:
          "200 × (3 ÷ 12) gives 50 ft³, or approximately 1.851852 yd³. If the depth varies, divide the footprint into sections and enter each section's depth.",
      },
    ],
    table: [2, 3, 4, 6, 12].map((depth) => ({
      label: `100 ft² × ${depth} in`,
      sections: [
        {
          mode: "area-depth",
          area: 100,
          areaUnit: "ft2",
          depth,
          depthUnit: "inch",
          quantity: 1,
        },
      ],
    })),
    faqs: [
      {
        question: geometryGuidance.volume.question,
        answer: geometryGuidance.volume.answer,
      },
      {
        question: "How do I calculate cubic yards from dimensions?",
        answer:
          "Convert length, width, and depth to feet, multiply them, then divide by 27. If length and width are in feet and depth is in inches, divide their product by 324 instead.",
      },
      {
        question: "Can square feet be converted directly to cubic yards?",
        answer:
          "You must also know the depth. Square feet measure area, while cubic yards measure volume. At 3 inches deep, 100 ft² is approximately 0.925926 yd³. At 6 inches deep, the same area is approximately 1.851852 yd³.",
      },
      {
        question: "Can I calculate cubic yards of dirt with this tool?",
        answer:
          "Yes, for a space with measured dimensions or area and a known depth. This gives geometric volume. Loose, compacted, and in-place soil can occupy different volumes, so apply the appropriate material allowance separately.",
      },
      {
        question: "How many tons does this cubic-yard result weigh?",
        answer:
          "Weight depends on the material's bulk density and moisture. There is no single tons-per-cubic-yard factor for all materials. Multiply volume by an appropriate density and identify whether tons means US short tons or metric tonnes.",
      },
    ],
    related: [
      {
        label: "Board Foot Calculator",
        url: "/construction/board-foot-calculator/",
      },
      {
        label: "Concrete Slab Calculator",
        url: "/construction/concrete-slab-calculator/",
      },
      { label: "Gravel Calculator", url: "/construction/gravel-calculator/" },
      {
        label: "Cubic feet to cubic yards",
        url: "/volume/cubic-feet-to-cubic-yards/",
      },
      {
        label: "Cubic yards to cubic feet",
        url: "/volume/cubic-yards-to-cubic-feet/",
      },
      {
        label: "Square Footage Calculator",
        url: "/construction/square-footage-calculator/",
      },
      { label: "All volume units", url: "/volume/" },
    ],
  },
  {
    slug: "gravel-calculator",
    name: "Gravel Calculator",
    mode: "volume",
    estimator: "gravel",
    primaryKeyword: "gravel calculator",
    aliases: [
      "pea gravel calculator",
      "gravel driveway calculator",
      "driveway gravel calculator",
      "gravel calculator tons",
      "gravel tonnage calculator",
      "how to calculate how much gravel i need",
      "how much gravel do i need calculator",
      "gravel cost calculator",
      "gravel coverage calculator",
      "gravel weight to volume calculator",
    ],
    description:
      "Estimate gravel volume, weight, material cost and area covered. Convert known weight using matching supplier density, or plan an order from measured sections.",
    introduction:
      "Estimate landscaping gravel for a measured footprint and depth. Combine sections of the same material, then use its bulk density to estimate weight. Choose the general reference example or enter supplier density for pea gravel, driveway aggregate, or another material. Calculate separate batches when materials have different densities.",
    guidance: gravelGuidance,
    steps: [
      "Enter each section’s length, width, and depth, or choose Area × depth when the footprint is already known. Select depth units separately.",
      "Choose a material and confirm its bulk density and unit. The general reference starts at 1,680 kg/m³. Pea gravel, driveway aggregate, and custom selections require your supplier’s density.",
      "Optionally enter a volume allowance from 0% to 100%. The allowance increases the volume and estimated weight together. Keep 0% for measured geometric volume.",
      "Read cubic yards, cubic feet, cubic meters, US short tons, and metric tonnes. To estimate material cost, enter a USD price and choose the matching price basis.",
      "Choose Known net weight to convert a weight-based requirement to volume, or Available gravel to find area covered from usable stock and intended depth. These tasks start with blank density. Coverage from volume needs no density and applies no purchasing allowance or quote.",
    ],
    formulaHeading: "Gravel volume and weight formulas",
    formulas: [
      {
        label: "Measured volume",
        equation: "volume (yd³) = area (ft²) × depth (in) ÷ 324",
      },
      {
        label: "Volume with allowance",
        equation:
          "estimated volume = measured volume × (1 + allowance % ÷ 100)",
      },
      {
        label: "Mass from bulk density",
        equation: "mass (kg) = estimated volume (m³) × bulk density (kg/m³)",
      },
      {
        label: "Clearly labeled tons",
        equation:
          "US short tons = mass (kg) ÷ 907.18474; metric tonnes = mass (kg) ÷ 1,000",
      },
      {
        label: "Optional material cost",
        equation: "cost = estimated amount × entered price for that same unit",
      },
      {label:"Known weight to volume",equation:"volume = known weight ÷ matching bulk density; a US short ton is 2,000 lb and a metric tonne is 1,000 kg"},
      {label:"Existing-stock coverage",equation:"area covered = usable stock volume ÷ intended layer depth; stock volume = stock weight ÷ matching bulk density when using weight"},
    ],
    note: "The initial 1,680 kg/m³ comes from the metric starting density in Fick Supply’s public gravel calculator. It is an editable reference example. Bulk density includes spaces between particles and varies with grading, moisture, and loose or compacted condition. Use a supplier value that matches your project. A percentage allowance is a planning adjustment and does not model compaction. Cost is material-only and excludes delivery, labor, and tax.",
    sources: [
      {
        label: "Fick Supply gravel calculator — starting-density reference",
        url: "https://ficksupply.com/gravel-calculator/",
      },
    ],
    cases: [
      {
        title: "A 20 ft × 10 ft gravel area, 4 inches deep",
        gravelMaterial: "reference",
        context:
          "A driveway section has a 200 ft² footprint. Use a 4-inch depth, the reference density of 1,680 kg/m³, and no added allowance.",
        sections: [
          {
            mode: "dimensions",
            unit: "ft",
            length: 20,
            width: 10,
            depth: 4,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
        explanation:
          "The measured volume is approximately 2.469136 yd³, or 1.887790 m³. Multiplying by the reference density gives about 3,171.4868 kg. The weight estimate changes when the supplier’s bulk density changes.",
      },
      {
        title: "A pea gravel example with supplier density and a quoted rate",
        gravelMaterial: "pea",
        context:
          "Suppose a supplier gives a bulk density of 1,600 kg/m³ for a pea gravel product. Cover 10 m² at 5 cm deep and apply an illustrative 10% volume allowance. For the quote example, enter $50.00 per metric tonne; this is not a market rate.",
        sections: [
          {
            mode: "area-depth",
            area: 10,
            areaUnit: "m2",
            depth: 5,
            depthUnit: "cm",
            quantity: 1,
          },
        ],
        gravel: {
          density: 1600,
          densityUnit: "kg-m3",
          allowancePercent: 10,
          unitPrice: 50,
          priceBasis: "tonne",
        },
        explanation:
          "The measured volume is 0.5 m³. With the example allowance it becomes 0.55 m³ and an estimated 880 kg, or 0.88 metric tonnes. At the illustrative $50.00 per metric tonne, the material-only estimate is $44.00. These example inputs are not universal pea gravel density, compaction recommendations or market prices.",
      },
    ],
    table: [
      {
        label: "100 ft² × 1 in",
        sections: [
          {
            mode: "area-depth",
            area: 100,
            areaUnit: "ft2",
            depth: 1,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
      },
      {
        label: "100 ft² × 2 in",
        sections: [
          {
            mode: "area-depth",
            area: 100,
            areaUnit: "ft2",
            depth: 2,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
      },
      {
        label: "100 ft² × 3 in",
        sections: [
          {
            mode: "area-depth",
            area: 100,
            areaUnit: "ft2",
            depth: 3,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
      },
      {
        label: "100 ft² × 4 in",
        sections: [
          {
            mode: "area-depth",
            area: 100,
            areaUnit: "ft2",
            depth: 4,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
      },
      {
        label: "100 ft² × 6 in",
        sections: [
          {
            mode: "area-depth",
            area: 100,
            areaUnit: "ft2",
            depth: 6,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
      },
      {
        label: "100 ft² × 12 in",
        sections: [
          {
            mode: "area-depth",
            area: 100,
            areaUnit: "ft2",
            depth: 12,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
      },
    ],
    tableCaption:
      "100 ft² at common depths, using 1,680 kg/m³ and 0% allowance",
    tableNote:
      "Weight uses the reference density only. Confirm your product’s bulk density before ordering.",
    faqs: [
      { question: gravelGuidance.question, answer: gravelGuidance.answer },
      {question:"How much area does a cubic yard of gravel cover?",answer:"One cubic yard is 27 ft³. Divide that volume by the intended layer depth in feet. At an illustrative 2-inch depth, 27 ÷ (2/12) = 162 ft² before losses or changes in material state. Use Available gravel for your actual usable stock and depth. The example is not a depth recommendation."},
      {question:"How many cubic yards are in a US short ton of gravel?",answer:"Volume depends on matching bulk density. At a hypothetical 100 lb/ft³, a US short ton (2,000 lb) occupies 20 ft³, or about 0.740741 yd³. Choose Known net weight and enter your supplier’s density. A metric tonne is 1,000 kg and is a different mass unit; there is no universal tons-to-yards factor."},
      {question:"Does an allowance increase the gravel I already have?",answer:"No. The Available gravel task uses existing usable stock and ignores purchasing allowance and quote controls. A purchasing allowance increases an order requirement in the dimensions or known-net-weight task. Stock coverage assumes the entered volume or density matches the intended layer state and does not infer compaction or losses."},
      {
        question: "How much gravel do I need for a driveway?",
        answer:
          "Measure the footprint and planned gravel depth, then calculate volume. A 20 ft by 10 ft area at 4 inches deep is about 2.469136 yd³ before any allowance. Weight requires the product’s bulk density. Appropriate layer depths and compaction depend on the project specification.",
      },
      {
        question: "What density should I use for pea gravel?",
        answer:
          "Use the supplier’s bulk density for the specific product and moisture or compaction condition. Choose Pea gravel in this calculator and enter that value. The tool does not assume that all pea gravel has the same density.",
      },
      {
        question: "Are gravel tons and metric tonnes the same?",
        answer:
          "One US short ton is 2,000 lb, equal to exactly 907.18474 kg. One metric tonne is 1,000 kg. This calculator displays both with explicit labels. Match the unit used in your supplier’s quote.",
      },
      {
        question:
          "Does the gravel allowance calculate compaction automatically?",
        answer:
          "The allowance multiplies geometric volume by a percentage you enter. It does not infer a compaction factor or change the selected density. If dimensions describe compacted material, use supplier guidance to relate that volume to delivered loose volume and its matching bulk density.",
      },
      {
        question: "What is included in the gravel cost estimate?",
        answer:
          "It multiplies the estimated volume or weight by your entered USD material price. Choose per cubic yard, per US short ton, or per metric tonne to match the quote. Delivery, labor, tax, minimum orders, and supplier rounding are excluded.",
      },
    ],
    related: [
      { label: "Sand Calculator", url: "/construction/sand-calculator/" },
      { label: "Asphalt Millings Calculator", url: "/construction/asphalt-millings-calculator/" },
      { label: "Asphalt Calculator", url: "/construction/asphalt-calculator/" },
      {
        label: "Cubic Yard Calculator",
        url: "/construction/cubic-yard-calculator/",
      },
      {
        label: "Square Footage Calculator",
        url: "/construction/square-footage-calculator/",
      },
      {
        label: "Cubic yards to cubic feet",
        url: "/volume/cubic-yards-to-cubic-feet/",
      },
      {
        label: "Pounds to kilograms",
        url: "/weight/lbs-to-kg/",
      },
    ],
  },
  {
    slug: "concrete-slab-calculator",
    name: "Concrete Slab Calculator",
    mode: "volume",
    estimator: "concrete-slab",
    primaryKeyword: "concrete slab calculator",
    aliases: [
      "slab concrete calculator",
      "concrete pad calculator",
      "concrete slab volume calculator",
      "concrete slab yardage calculator",
      "how to calculate concrete for a slab",
      "10x10 concrete slab calculator",
      "4 inch concrete slab calculator",
      "6 inch concrete slab calculator",
    ],
    description:
      "Calculate concrete for a rectangular slab or pad from length, width, and thickness. Add slabs, adjust volume allowance, and estimate bags using your product’s mixed yield.",
    introduction:
      "Estimate concrete quantity for flat rectangular slabs or pads using the dimensions specified for your project. Enter thickness separately from the footprint dimensions. Combine non-overlapping slabs, then choose ready-mix volume or packaged concrete mix with a stated yield per bag.",
    guidance: slabGuidance.quantity,
    steps: [
      "Enter slab length, width, and thickness with their units. If the footprint area is known, select Area × depth and enter the area and thickness.",
      "Add separate slabs or use Quantity for identical pads. Keep thickened edges or other extra concrete volumes separate from the basic uniform slab calculation.",
      "Set a volume allowance from 0% to 100% according to your project. The calculator starts at 0% and shows both measured and adjusted volume.",
      "For packaged premix, choose a documented product example or enter the mixed-concrete volume per bag from your label. Bags round up to whole units. For ready-mix, select volume-only mode and apply the supplier’s order increment separately.",
    ],
    formulaHeading: "Concrete slab volume and bag formulas",
    formulas: [
      {
        label: "Slab dimensions",
        equation:
          "volume (yd³) = length (ft) × width (ft) × thickness (in) ÷ 324",
      },
      {
        label: "Known slab area",
        equation: "volume (yd³) = area (ft²) × thickness (in) ÷ 324",
      },
      {
        label: "Allowance",
        equation:
          "estimated volume = total measured volume × (1 + allowance % ÷ 100)",
      },
      {
        label: "Packaged concrete mix",
        equation:
          "bags = round up (estimated mixed-concrete volume ÷ mixed yield per bag)",
      },
    ],
    note: "This quantity calculator uses the slab thickness you supply. It does not determine structural thickness, reinforcement, sub-base design, or load capacity. The QUIKRETE Concrete Mix No. 1101 technical data lists approximate yields of 0.60 ft³ for its 80 lb bag and 0.45 ft³ for its 60 lb bag. These product examples are editable. Bag weight alone does not establish yield for another mix. Bag counts use unrounded input measurements and round up to whole bags, while volume displays can be rounded.",
    sources: [
      {
        label:
          "QUIKRETE Concrete Mix No. 1101 technical data — yield examples (PDF)",
        url: "https://www.quikrete.com/pdfs/data_sheet-concrete%20mix%201101.pdf",
      },
    ],
    cases: [
      {
        title: "A 10 ft × 10 ft slab, 4 inches thick",
        slabProduct: "quikrete-80",
        context:
          "Calculate one 100 ft² slab at a specified 4-inch thickness. Use 0% allowance and the 0.60 ft³-per-bag product example.",
        sections: [
          {
            mode: "dimensions",
            unit: "ft",
            length: 10,
            width: 10,
            depth: 4,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
        explanation:
          "The measured volume is 33⅓ ft³, or approximately 1.234568 yd³. Dividing by the nominal 0.60 ft³ yield gives about 55.56 bags, so the estimated whole-bag count is 56.",
      },
      {
        title: "Two pads with a 5% example allowance",
        slabProduct: "quikrete-60",
        context:
          "Each pad is 6 ft × 4 ft × 4 in. Set Quantity to 2, add an illustrative 5% allowance, and use 0.45 ft³ of mixed concrete per bag.",
        sections: [
          {
            mode: "dimensions",
            unit: "ft",
            length: 6,
            width: 4,
            depth: 4,
            depthUnit: "inch",
            quantity: 2,
          },
        ],
        concrete: {
          allowancePercent: 5,
          bagYield: 0.45,
          bagYieldUnit: "ft3",
        },
        explanation:
          "The two pads total 16 ft³. Adding 5% gives 16.8 ft³. Divide by 0.45 and round up to get 38 bags. The allowance is an example input, not a prescribed percentage for every project.",
      },
    ],
    table: [
      {
        label: "10 ft × 10 ft × 3 in",
        sections: [
          {
            mode: "dimensions",
            unit: "ft",
            length: 10,
            width: 10,
            depth: 3,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
      },
      {
        label: "10 ft × 10 ft × 4 in",
        sections: [
          {
            mode: "dimensions",
            unit: "ft",
            length: 10,
            width: 10,
            depth: 4,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
      },
      {
        label: "10 ft × 10 ft × 5 in",
        sections: [
          {
            mode: "dimensions",
            unit: "ft",
            length: 10,
            width: 10,
            depth: 5,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
      },
      {
        label: "10 ft × 10 ft × 6 in",
        sections: [
          {
            mode: "dimensions",
            unit: "ft",
            length: 10,
            width: 10,
            depth: 6,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
      },
      {
        label: "10 ft × 10 ft × 8 in",
        sections: [
          {
            mode: "dimensions",
            unit: "ft",
            length: 10,
            width: 10,
            depth: 8,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
      },
    ],
    tableCaption:
      "A 10 ft × 10 ft slab, 0% allowance, nominal 0.60 ft³ yield per bag",
    tableNote:
      "Bag counts use the QUIKRETE No. 1101 80 lb yield example and round up. Confirm the yield printed on the product you purchase.",
    faqs: [
      {
        question: slabGuidance.quantity.question,
        answer: slabGuidance.quantity.answer,
      },
      {
        question:
          "How much concrete is needed for a 10×10 slab at 4 inches thick?",
        answer:
          "The measured volume is 33⅓ ft³, approximately 1.234568 yd³ or 0.943895 m³. At a nominal yield of 0.60 ft³ per bag, round up to 56 bags before adding any project allowance.",
      },
      {
        question: "How does changing slab thickness affect concrete quantity?",
        answer:
          "Volume changes in direct proportion to thickness when the footprint stays the same. A 10 ft × 10 ft slab at 6 inches uses 50 ft³, compared with 33⅓ ft³ at 4 inches. The calculator uses the thickness you enter and does not choose a structural design.",
      },
      {
        question: "Can I use this for a rectangular concrete pad?",
        answer:
          "Yes. Enter the pad’s footprint and specified uniform thickness. Split an irregular pad into non-overlapping rectangles, and calculate extra volumes such as thickened edges separately so they are included once.",
      },
      {
        question:
          "Why do different concrete bags need different counts for the same slab?",
        answer:
          "Bag counts depend on mixed-concrete yield per bag. The cited QUIKRETE No. 1101 examples list about 0.60 ft³ per 80 lb bag and 0.45 ft³ per 60 lb bag. Other products can differ, so use the stated yield for the exact mix.",
      },
      {
        question:
          "Are bags of cement interchangeable with bags of concrete mix?",
        answer:
          "The bag estimate is for premixed concrete with a stated mixed-volume yield. Cement alone is a binder and requires other ingredients. A cement-only bag does not have the same yield as a bag of packaged concrete mix.",
      },
      {
        question:
          "Does the ready-mix estimate include delivery minimums or supplier rounding?",
        answer:
          "Ready-mix mode shows measured and allowance-adjusted volume. Delivery minimums, ordering increments, price, and local project requirements are not applied. Confirm those details with the supplier.",
      },
    ],
    related: [
      {
        label: "Concrete Slab Cost Calculator",
        url: "/construction/concrete-slab-cost-calculator/",
      },
      {
        label: "Concrete Wall Calculator",
        url: "/construction/concrete-wall-calculator/",
      },
      {
        label: "Concrete Steps Calculator",
        url: "/construction/concrete-steps-calculator/",
      },
      {
        label: "Concrete Footing Calculator",
        url: "/construction/concrete-footing-calculator/",
      },
      {
        label: "Concrete Tube Calculator",
        url: "/construction/concrete-tube-calculator/",
      },
      {
        label: "Cubic Yard Calculator",
        url: "/construction/cubic-yard-calculator/",
      },
      {
        label: "Square Footage Calculator",
        url: "/construction/square-footage-calculator/",
      },
      {
        label: "Gravel Calculator",
        url: "/construction/gravel-calculator/",
      },
      {
        label: "Cubic feet to cubic yards",
        url: "/volume/cubic-feet-to-cubic-yards/",
      },
    ],
  },
  {
    slug: "concrete-tube-calculator",
    name: "Concrete Tube Calculator",
    mode: "volume",
    estimator: "concrete-tube",
    primaryKeyword: "concrete tube calculator",
    aliases: [
      "concrete sonotube calculator",
      "sonotube concrete calculator",
      "concrete cylinder calculator",
      "concrete pier calculator",
      "concrete column calculator",
      "round concrete footing calculator",
      "concrete for round tubes",
    ],
    description:
      "Calculate concrete for round tubes, cylindrical piers, and columns using inside diameter, filled height, and quantity. Estimate volume, allowance, and bags from product yield.",
    introduction:
      "Estimate the concrete needed to fill solid round forms. Enter the clear inside diameter and actual filled height for each group of identical cylinders. Add another group for a different diameter or height. Use the ready-mix option for volume only or a stated product yield to estimate packaged mix bags.",
    guidance: concreteFormGuidance.tube,
    steps: [
      "Enter the inside diameter and its unit. Use the fill diameter from the form specification or a measurement, rather than including the form wall.",
      "Enter the filled height with its own unit and the quantity of identical forms. Add a new tube group when dimensions differ.",
      "Choose a project-specific volume allowance if needed. The starting value is 0%, and measured volume is shown separately.",
      "Choose ready-mix volume or bagged mix. For bags, use the mixed-concrete yield printed on the exact product; the combined quantity rounds up once to whole bags.",
    ],
    formulaHeading: "Round concrete form formulas",
    formulas: [
      {
        label: "One solid cylinder",
        equation: "volume = π × (inside diameter ÷ 2)² × filled height",
      },
      {
        label: "Inch diameter and foot height",
        equation: "volume (ft³) = π × diameter (in)² × height (ft) ÷ 576",
      },
      {
        label: "Multiple forms",
        equation: "total volume = sum of (each cylinder volume × quantity)",
      },
      {
        label: "Allowance and bags",
        equation:
          "bags = round up (total volume × (1 + allowance % ÷ 100) ÷ mixed yield per bag)",
      },
    ],
    note: "Use consistent units in the cylinder formula. One cubic yard contains 27 cubic feet. Volume changes with the square of the diameter: doubling diameter makes four times the volume when height and quantity stay fixed. This is a solid cylindrical-fill estimate. Bell-shaped bases, separate pads, hollow cores, and other shapes require their own volumes. Form size, embedment, reinforcement, and load capacity follow the project design.",
    sources: [
      {
        label:
          "QUIKRETE Concrete Mix No. 1101 technical data — nominal bag yield examples (PDF)",
        url: "https://www.quikrete.com/pdfs/data_sheet-concrete%20mix%201101.pdf",
      },
    ],
    cases: [
      {
        title: "Four 12-inch forms filled 4 feet high",
        slabProduct: "quikrete-80",
        context:
          "Each solid round form has a 12-inch inside diameter and a 4-foot filled height. Enter Quantity 4, no allowance, and the nominal 0.60 ft³-per-bag example.",
        sections: [
          {
            mode: "cylinder",
            diameter: 12,
            unit: "inch",
            depth: 4,
            depthUnit: "ft",
            quantity: 4,
          },
        ],
        explanation:
          "Each cylinder holds π ft³. Four hold approximately 12.566371 ft³, or 0.465421 yd³. At the nominal 0.60 ft³ yield, the combined estimate rounds up to 21 bags.",
      },
      {
        title: "Two 24-inch piers with an example allowance",
        slabProduct: "quikrete-60",
        context:
          "Each cylinder has a 24-inch inside diameter and a filled height of 3 feet. Use Quantity 2, an illustrative 5% volume allowance, and 0.45 ft³ mixed yield per bag.",
        sections: [
          {
            mode: "cylinder",
            diameter: 24,
            unit: "inch",
            depth: 3,
            depthUnit: "ft",
            quantity: 2,
          },
        ],
        concrete: {
          allowancePercent: 5,
          bagYield: 0.45,
          bagYieldUnit: "ft3",
        },
        explanation:
          "The measured volume is 6π ft³, approximately 18.849556 ft³. With the example allowance it is about 19.792034 ft³. Dividing by the nominal bag yield and rounding up gives 44 bags.",
      },
    ],
    table: [
      {
        label: "8 in × 4 ft high",
        sections: [
          {
            mode: "cylinder",
            diameter: 8,
            unit: "inch",
            depth: 4,
            depthUnit: "ft",
            quantity: 1,
          },
        ],
      },
      {
        label: "10 in × 4 ft high",
        sections: [
          {
            mode: "cylinder",
            diameter: 10,
            unit: "inch",
            depth: 4,
            depthUnit: "ft",
            quantity: 1,
          },
        ],
      },
      {
        label: "12 in × 4 ft high",
        sections: [
          {
            mode: "cylinder",
            diameter: 12,
            unit: "inch",
            depth: 4,
            depthUnit: "ft",
            quantity: 1,
          },
        ],
      },
      {
        label: "16 in × 4 ft high",
        sections: [
          {
            mode: "cylinder",
            diameter: 16,
            unit: "inch",
            depth: 4,
            depthUnit: "ft",
            quantity: 1,
          },
        ],
      },
      {
        label: "18 in × 4 ft high",
        sections: [
          {
            mode: "cylinder",
            diameter: 18,
            unit: "inch",
            depth: 4,
            depthUnit: "ft",
            quantity: 1,
          },
        ],
      },
      {
        label: "24 in × 4 ft high",
        sections: [
          {
            mode: "cylinder",
            diameter: 24,
            unit: "inch",
            depth: 4,
            depthUnit: "ft",
            quantity: 1,
          },
        ],
      },
    ],
    tableCaption:
      "One solid round form, 4 ft filled height, 0% allowance and nominal 0.60 ft³ per bag",
    tableNote:
      "Diameters are inside fill dimensions. Bag estimates use the documented 80 lb product-yield example and round up.",
    faqs: [
      {
        question: concreteFormGuidance.tube.question,
        answer: concreteFormGuidance.tube.answer,
      },
      {
        question: "How much concrete fills a 12-inch tube 4 feet high?",
        answer:
          "A solid cylinder with a 12-inch inside diameter and 4-foot filled height holds π ft³, approximately 3.141593 ft³ or 0.116355 yd³. At a nominal yield of 0.60 ft³ per bag, round up to 6 bags before adding any allowance.",
      },
      {
        question: "Can I use this as a Sonotube concrete calculator?",
        answer:
          "Yes, when the form creates a solid round cylinder. Sonotube is a brand of concrete forms. Enter the specified inside fill diameter and filled height for your form. A bell-shaped base, pad, or other additional shape must be included separately.",
      },
      {
        question:
          "Should I enter inside or outside diameter for a concrete form?",
        answer:
          "Use the inside diameter of the space that will be filled. An outside measurement includes the form wall and can overestimate concrete. Confirm the actual fill dimensions when the nominal product size and measured opening differ.",
      },
      {
        question: "Can I add round piers with different sizes?",
        answer:
          "Yes. Put identical dimensions in one group and set its quantity. Add a separate group for each different diameter or filled height. The calculator combines their volumes before estimating total bags.",
      },
      {
        question: "Does this choose a footing diameter or depth for my load?",
        answer:
          "It calculates quantity from dimensions you supply. It does not determine footing diameter, embedment, reinforcement, bearing capacity, or frost requirements. Use the dimensions established for the project design.",
      },
      {
        question: "Does the tube calculation subtract a hollow core?",
        answer:
          "This tool estimates a solid cylindrical fill. If the concrete surrounds a hollow core, the core volume must be subtracted in a separate calculation. A tube-shaped form around a solid concrete pier is not itself a hollow concrete section.",
      },
    ],
    related: [
      {
        label: "Post Hole Concrete Calculator",
        url: "/construction/post-hole-concrete-calculator/",
      },
      {
        label: "Concrete Footing Calculator",
        url: "/construction/concrete-footing-calculator/",
      },
      {
        label: "Concrete Slab Calculator",
        url: "/construction/concrete-slab-calculator/",
      },
      {
        label: "Cubic Yard Calculator",
        url: "/construction/cubic-yard-calculator/",
      },
      {
        label: "Cubic feet to cubic yards",
        url: "/volume/cubic-feet-to-cubic-yards/",
      },
      {
        label: "Inches to centimeters",
        url: "/length/inches-to-cm/",
      },
    ],
  },
  {
    slug: "concrete-footing-calculator",
    name: "Concrete Footing Calculator",
    mode: "volume",
    estimator: "concrete-footing",
    primaryKeyword: "concrete footing calculator",
    aliases: [
      "continuous footing calculator",
      "strip footing calculator",
      "concrete strip footing calculator",
      "footing calculator concrete",
      "concrete footing volume calculator",
      "rectangular perimeter footing calculator",
    ],
    description:
      "Estimate concrete volume and bags for straight strip or rectangular perimeter footings. Enter specified width and thickness, choose separate units, and add footing groups.",
    introduction:
      "Calculate concrete quantity for specified strip-footing dimensions. Use straight runs with non-overlapping lengths, or choose rectangular perimeter mode and enter outside dimensions for a closed ring. Width and thickness each have their own unit selector. This tool estimates volume from a design you already have.",
    guidance: foundationGuidance.footing,
    steps: [
      "Choose Straight strip / run or Rectangular perimeter. For straight runs, enter the length that belongs only to that segment. For a closed rectangular ring, enter its outside length and outside width.",
      "Enter the footing band width and concrete thickness in their own units. Perimeter mode requires the band to leave a positive opening in the center.",
      "Use Quantity for identical footings or add groups for different dimensions. Avoid counting an intersection in two separate groups. A complete rectangular perimeter already includes its corners once.",
      "Choose an allowance if the project requires one. Then select ready-mix volume or packaged concrete mix with its labeled mixed yield per bag. Bag counts round up after all groups are combined.",
    ],
    formulaHeading: "Strip and perimeter footing quantity formulas",
    formulas: [
      {
        label: "Straight strip",
        equation: "volume = run length × footing width × concrete thickness",
      },
      {
        label: "Rectangular ring footprint",
        equation:
          "area = outside length × outside width − (outside length − 2 × band width) × (outside width − 2 × band width)",
      },
      {
        label: "Equivalent perimeter formula",
        equation:
          "area = 2 × band width × (outside length + outside width − 2 × band width)",
      },
      {
        label: "Footing volume and bags",
        equation:
          "adjusted volume = sum (footprint area × thickness × quantity) × (1 + allowance % ÷ 100); bags = round up (adjusted volume ÷ product yield)",
      },
    ],
    note: "Convert all dimensions to a consistent length unit before applying the formulas. Rectangular perimeter mode subtracts the inside opening and includes the four corner squares only once. It assumes a uniform footing width and thickness. Straight-run groups must be non-overlapping. This is a material quantity estimate. Footing dimensions, embedment, reinforcement, soil bearing capacity, and structural suitability follow the project design.",
    sources: [
      {
        label:
          "QUIKRETE Concrete Mix No. 1101 technical data — nominal bag yield examples (PDF)",
        url: "https://www.quikrete.com/pdfs/data_sheet-concrete%20mix%201101.pdf",
      },
    ],
    cases: [
      {
        title: "A 20-foot strip, 16 inches wide and 8 inches thick",
        slabProduct: "quikrete-80",
        context:
          "Use a specified 20 ft straight run with a 16 in band width and 8 in concrete thickness. Keep allowance at 0% and use the nominal 0.60 ft³ bag-yield example.",
        sections: [
          {
            mode: "strip",
            length: 20,
            unit: "ft",
            footingWidth: 16,
            footingWidthUnit: "inch",
            depth: 8,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
        explanation:
          "The measured volume is 20 × (16 ÷ 12) × (8 ÷ 12), approximately 17.777778 ft³ or 0.658436 yd³. Dividing by 0.60 ft³ per bag and rounding up gives 30 bags.",
      },
      {
        title: "A 30 ft × 20 ft outside perimeter",
        slabProduct: "quikrete-60",
        context:
          "Enter outside dimensions of 30 ft by 20 ft, a uniform 16 in band, and an 8 in thickness. For this example, add 5% allowance and use a nominal 0.45 ft³ mixed yield per bag.",
        sections: [
          {
            mode: "perimeter",
            length: 30,
            width: 20,
            unit: "ft",
            footingWidth: 16,
            footingWidthUnit: "inch",
            depth: 8,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
        concrete: {
          allowancePercent: 5,
          bagYield: 0.45,
          bagYieldUnit: "ft3",
        },
        explanation:
          "The ring footprint is approximately 126.222222 ft² after subtracting the opening. Measured volume is about 84.148148 ft³. The example allowance raises it to about 88.355556 ft³, giving 197 whole bags at the stated yield.",
      },
    ],
    table: [
      {
        label: "20 ft × 16 in × 6 in",
        sections: [
          {
            mode: "strip",
            length: 20,
            unit: "ft",
            footingWidth: 16,
            footingWidthUnit: "inch",
            depth: 6,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
      },
      {
        label: "20 ft × 16 in × 8 in",
        sections: [
          {
            mode: "strip",
            length: 20,
            unit: "ft",
            footingWidth: 16,
            footingWidthUnit: "inch",
            depth: 8,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
      },
      {
        label: "20 ft × 16 in × 10 in",
        sections: [
          {
            mode: "strip",
            length: 20,
            unit: "ft",
            footingWidth: 16,
            footingWidthUnit: "inch",
            depth: 10,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
      },
      {
        label: "20 ft × 16 in × 12 in",
        sections: [
          {
            mode: "strip",
            length: 20,
            unit: "ft",
            footingWidth: 16,
            footingWidthUnit: "inch",
            depth: 12,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
      },
    ],
    tableCaption:
      "Straight 20 ft run, 16 in width, 0% allowance, nominal 0.60 ft³ per bag",
    tableNote:
      "Thicknesses are illustrative inputs, not footing design recommendations. Bag counts use the cited product-yield example.",
    faqs: [
      ...foundationGuidance.footing.faqs,
      {
        question: "How do I calculate concrete for a strip footing?",
        answer:
          "Multiply the non-overlapping run length by the specified footing width and concrete thickness using consistent units. Divide cubic feet by 27 for cubic yards. A 20 ft run, 16 in wide and 8 in thick, is approximately 0.658436 yd³ before allowance.",
      },
      {
        question:
          "Should perimeter footing measurements be outside dimensions or centerline lengths?",
        answer:
          "The rectangular perimeter mode requires outside length and outside width. It subtracts the inner rectangle using the footing width. A straight-run length must instead represent the part assigned to that segment. Do not mix outside perimeter lengths with centerline formulas.",
      },
      {
        question:
          "Why does multiplying the outside perimeter by width overcount concrete?",
        answer:
          "At each rectangular corner, both full outside side lengths include the same corner square. For a uniform band, multiplying the outside perimeter by width overcounts four band-width squares. Perimeter mode removes that duplicate area before multiplying by thickness.",
      },
      {
        question: "What if my footing has T-junctions or different widths?",
        answer:
          "Use separate non-overlapping segments with their specified dimensions. Assign each shared intersection to one segment only. The closed rectangular mode assumes one uniform band width, so it does not automatically resolve T-junctions or irregular layouts.",
      },
      {
        question:
          "Does this calculate required footing size or soil bearing capacity?",
        answer:
          "It uses dimensions you enter to estimate concrete quantity. It does not determine required width, thickness, embedment, reinforcement, frost depth, or soil bearing capacity. Those values must come from the project design.",
      },
      {
        question: "Can this footing page calculate round concrete piers?",
        answer:
          "Use the linked Concrete Tube Calculator for solid round piers and cylindrical forms. Use the Concrete Slab Calculator for rectangular slabs or pads. This page focuses on straight strip and rectangular perimeter footing volumes.",
      },
    ],
    related: [
      {
        label: "Concrete Wall Calculator",
        url: "/construction/concrete-wall-calculator/",
      },
      {
        label: "Post Hole Concrete Calculator",
        url: "/construction/post-hole-concrete-calculator/",
      },
      {
        label: "Concrete Steps Calculator",
        url: "/construction/concrete-steps-calculator/",
      },
      {
        label: "Concrete Tube Calculator",
        url: "/construction/concrete-tube-calculator/",
      },
      {
        label: "Concrete Slab Calculator",
        url: "/construction/concrete-slab-calculator/",
      },
      {
        label: "Cubic Yard Calculator",
        url: "/construction/cubic-yard-calculator/",
      },
      {
        label: "Cubic feet to cubic yards",
        url: "/volume/cubic-feet-to-cubic-yards/",
      },
    ],
  },
  {
    slug: "concrete-steps-calculator",
    name: "Concrete Steps Calculator",
    mode: "volume",
    estimator: "concrete-steps",
    primaryKeyword: "concrete step calculator",
    aliases: [
      "concrete steps calculator",
      "concrete stair calculator",
      "concrete stairs calculator",
      "concrete staircase calculator",
      "concrete calculator for steps",
      "concrete calculator for stairs",
      "stairs concrete calculator",
    ],
    description:
      "Calculate concrete volume and bags for solid steps on a flat base. Enter filled tread count, flight width, tread depth and rise, with separate units and an optional allowance.",
    introduction:
      "Estimate the concrete needed for equal-width steps filled solid down to a flat base. Count the horizontal treads included in this pour, including the top tread. Each tread has the same depth and each successive tread is one rise taller. This model sums solid rectangular sections; it assumes no sloping underside, hollow core or fill material beneath the treads.",
    guidance: concreteFormGuidance.steps,
    steps: [
      "Count all filled treads in the flight, including its uppermost horizontal tread. A separate upper floor or landing outside this pour is not a filled tread. Check that the side profile matches the illustration.",
      "Enter the flight width across the steps, the horizontal depth of each tread, and the vertical rise per step. Each measurement has its own unit selector. Use the concrete fill dimensions from the project design.",
      "Use Quantity for identical flights. Add another flight for different dimensions; keep the groups separate and non-overlapping. Any extra landing, base slab or footing needs its own quantity calculation.",
      "Set any project-specific volume allowance, then choose ready-mix volume or packaged concrete using its labeled mixed yield per bag. Bags round up only after all flights are combined.",
    ],
    formulaHeading: "Solid concrete step volume formulas",
    formulas: [
      {
        label: "One filled tread section",
        equation:
          "section k volume = width × tread depth × (k × rise), for k = 1 to n",
      },
      {
        label: "One solid flight",
        equation: "volume = width × tread depth × rise × n × (n + 1) ÷ 2",
      },
      {
        label: "Dimensions in this model",
        equation:
          "total run = n × tread depth; total filled height = n × rise (top tread included)",
      },
      {
        label: "Combined volume and bags",
        equation:
          "adjusted volume = sum (flight volume × quantity) × (1 + allowance % ÷ 100); bags = round up (adjusted volume ÷ product yield)",
      },
    ],
    note: "Here n is the number of equal-depth filled treads, including the top one. The first tread is one rise above a common flat base and the last is n rises above it. The formula is a sum of rectangles, not a triangle approximation. Enter all dimensions in one consistent length unit when calculating by hand. Use separate calculations for additional landings, base slabs, footings, irregular treads, or a different underside profile. This estimates material quantity from specified dimensions; stair layout, reinforcement and code compliance follow the project design.",
    sources: [
      {
        label:
          "QUIKRETE Concrete Mix No. 1101 technical data — nominal bag yield examples (PDF)",
        url: "https://www.quikrete.com/pdfs/data_sheet-concrete%20mix%201101.pdf",
      },
    ],
    cases: [
      {
        title: "Three filled treads, 4 feet wide",
        slabProduct: "quikrete-80",
        context:
          "Count three horizontal treads including the top one. Each tread is 12 in deep with a 6 in rise. The flight is 4 ft wide and filled down to a flat base. Use 0% allowance and the nominal 0.60 ft³ bag-yield example.",
        sections: [
          {
            mode: "steps",
            width: 4,
            unit: "ft",
            treadCount: 3,
            treadDepth: 12,
            treadUnit: "inch",
            depth: 6,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
        explanation:
          "The three sections are 2, 4 and 6 ft³, totaling 12 ft³ or 0.444444 yd³. Total run is 3 ft and the top filled height is 18 in. At 0.60 ft³ per bag, the estimate is exactly 20 bags before any allowance.",
      },
      {
        title: "Four metric treads with a 5% allowance",
        slabProduct: "quikrete-60",
        context:
          "Use four filled treads, a 1.2 m flight width, a 300 mm tread depth and a 150 mm rise. Add 5% allowance and use the nominal 0.45 ft³ mixed-concrete yield example.",
        sections: [
          {
            mode: "steps",
            width: 1.2,
            unit: "m",
            treadCount: 4,
            treadDepth: 300,
            treadUnit: "mm",
            depth: 150,
            depthUnit: "mm",
            quantity: 1,
          },
        ],
        concrete: {
          allowancePercent: 5,
          bagYield: 0.45,
          bagYieldUnit: "ft3",
        },
        explanation:
          "The measured volume is 1.2 × 0.3 × 0.15 × (1 + 2 + 3 + 4) = 0.54 m³. Allowance raises the estimate to 0.567 m³, approximately 20.023417 ft³. Dividing by the stated yield and rounding up gives 45 whole bags.",
      },
    ],
    table: [
      {
        label: "2 filled treads",
        sections: [
          {
            mode: "steps",
            width: 4,
            unit: "ft",
            treadCount: 2,
            treadDepth: 12,
            treadUnit: "inch",
            depth: 6,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
      },
      {
        label: "3 filled treads",
        sections: [
          {
            mode: "steps",
            width: 4,
            unit: "ft",
            treadCount: 3,
            treadDepth: 12,
            treadUnit: "inch",
            depth: 6,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
      },
      {
        label: "4 filled treads",
        sections: [
          {
            mode: "steps",
            width: 4,
            unit: "ft",
            treadCount: 4,
            treadDepth: 12,
            treadUnit: "inch",
            depth: 6,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
      },
      {
        label: "5 filled treads",
        sections: [
          {
            mode: "steps",
            width: 4,
            unit: "ft",
            treadCount: 5,
            treadDepth: 12,
            treadUnit: "inch",
            depth: 6,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
      },
    ],
    tableCaption:
      "4 ft width, 12 in tread depth, 6 in rise; top tread included; 0% allowance; nominal 0.60 ft³ per bag",
    tableNote:
      "These dimensions illustrate the volume formula and are not stair design recommendations. Each flight is solid to a flat base. Bag counts use the cited product-yield example.",
    faqs: [
      {
        question: concreteFormGuidance.steps.question,
        answer: concreteFormGuidance.steps.answer,
      },
      {
        question: "How much concrete is needed for three solid steps?",
        answer:
          "For three filled treads, each 12 in deep with a 6 in rise, across a 4 ft width, the solid-fill volume is 12 ft³ or about 0.444444 yd³. This includes the top tread and assumes a flat base. At a nominal yield of 0.60 ft³ per bag, that is 20 bags before allowance.",
      },
      {
        question: "What does the filled tread count include?",
        answer:
          "Count each horizontal tread that belongs to the solid stepped block being poured, including the top tread. Do not count an upper floor or a separate landing outside that block. This model has n equal-depth treads, a total run of n times the tread depth, and a top height of n times the rise. If your drawing has a different side profile, split it into matching simple volumes.",
      },
      {
        question: "Why not use a triangle to estimate the concrete steps?",
        answer:
          "A solid stepped side profile is a series of rectangles. With n equal-depth treads, its height multipliers are 1 through n, which sum to n(n + 1)/2. A triangle using the same overall run and height omits the material above its slope and underestimates this model.",
      },
      {
        question:
          "Does this work for hollow, precast or suspended concrete stairs?",
        answer:
          "It assumes the entire stepped block is solid concrete to a flat base. Hollow precast units, suspended stair slabs with a sloping underside, and steps built over compacted fill have different concrete volumes. Use the actual section dimensions or the product specification for those forms.",
      },
      {
        question: "Are a landing, base slab and footing included?",
        answer:
          "Only the n equal-depth treads shown by the solid-fill model are included. A larger top landing, separate base slab, and foundations are additional volumes. The linked Slab and Footing Calculators can estimate matching rectangular or strip sections; keep any shared volume from being counted twice.",
      },
      {
        question: "Can this choose code-compliant stair dimensions?",
        answer:
          "This is a concrete quantity tool. It does not select rise, tread depth, width, reinforcement, foundations or handrail details. Enter the dimensions established for the project and check applicable design and building requirements.",
      },
    ],
    related: [
      {
        label: "Concrete Slab Calculator",
        url: "/construction/concrete-slab-calculator/",
      },
      {
        label: "Concrete Footing Calculator",
        url: "/construction/concrete-footing-calculator/",
      },
      {
        label: "Cubic Yard Calculator",
        url: "/construction/cubic-yard-calculator/",
      },
      {
        label: "Cubic feet to cubic yards",
        url: "/volume/cubic-feet-to-cubic-yards/",
      },
    ],
  },
  {
    slug: "post-hole-concrete-calculator",
    name: "Post Hole Concrete Calculator",
    mode: "volume",
    estimator: "concrete-post-hole",
    primaryKeyword: "post hole concrete calculator",
    aliases: [
      "concrete post hole calculator",
      "concrete calculator for post holes",
      "post hole calculator concrete",
      "fence post concrete calculator",
      "concrete calculator post hole",
      "how many bags of concrete per fence post calculator",
    ],
    description:
      "Calculate concrete around posts in round holes. Subtract actual round or rectangular post displacement, set fill depth and quantity, and estimate volume and bags.",
    introduction:
      "Estimate concrete fill around posts using a cylindrical hole and the outside post profile. Subtract only the post segment inside the concrete. Concrete fill depth is the height of concrete after excluding a gravel layer or other unfilled space; it may be shorter than the excavated hole. Each group can use separate units for hole diameter, fill depth, post size and post depth.",
    guidance: foundationGuidance.postHole,
    steps: [
      "Enter the actual round-hole diameter and concrete fill depth. Exclude any gravel layer from that depth. The model assumes a cylindrical hole with a uniform diameter.",
      "Choose a rectangular/square post, a round post, or no post. Enter measured outside dimensions, not a nominal lumber label. The post cross-section must fit strictly inside the round hole wherever it overlaps the concrete.",
      "Enter the length of post inside the concrete fill. This cannot exceed fill depth. For a concrete pad below the post, subtract only the post overlap above that pad. Use Quantity for identical holes and add groups for other sizes.",
      "Choose an allowance if needed, then select ready-mix volume or the labeled mixed-concrete yield per bag. All holes combine before the final bag count rounds up.",
    ],
    formulaHeading: "Post displacement and concrete fill formulas",
    formulas: [
      {
        label: "Round hole fill",
        equation:
          "hole volume = π × (hole diameter ÷ 2)² × concrete fill depth",
      },
      {
        label: "Rectangular post displacement",
        equation:
          "post volume = actual post width × actual post thickness × post depth in concrete",
      },
      {
        label: "Round post displacement",
        equation:
          "post volume = π × (outside post diameter ÷ 2)² × post depth in concrete",
      },
      {
        label: "Total volume and bags",
        equation:
          "net volume = sum ((hole volume − post volume) × quantity); adjusted volume = net volume × (1 + allowance % ÷ 100); bags = round up (adjusted volume ÷ product yield)",
      },
    ],
    note: "Convert all lengths to a consistent unit before using these formulas. Post depth in concrete is only the overlap with the fill, not the entire buried or above-ground post length. For a centered rectangular post, its diagonal must be smaller than the hole diameter; for a round post, its outside diameter must be smaller. These checks establish geometric fit only. They do not select a required concrete clearance, hole size, foundation depth or structural capacity. A hollow post displaces its full outside profile only when concrete does not enter its interior. Irregular holes, bell bases and changing post profiles require separate quantities.",
    sources: [
      {
        label:
          "QUIKRETE Concrete Mix No. 1101 technical data — nominal bag yield examples (PDF)",
        url: "https://www.quikrete.com/pdfs/data_sheet-concrete%20mix%201101.pdf",
      },
    ],
    cases: [
      {
        title: "One 12-inch hole around a measured 3.5-inch square post",
        slabProduct: "quikrete-80",
        context:
          "Use a 12 in cylindrical hole with 30 in of concrete fill. The actual post cross-section is 3.5 in × 3.5 in, and 30 in of post lies inside that fill. Use 0% allowance and the nominal 0.60 ft³ bag-yield example.",
        sections: [
          {
            mode: "post-hole",
            diameter: 12,
            unit: "inch",
            depth: 30,
            depthUnit: "inch",
            quantity: 1,
            postShape: "rectangle",
            postWidth: 3.5,
            postThickness: 3.5,
            postUnit: "inch",
            postDepth: 30,
            postDepthUnit: "inch",
          },
        ],
        explanation:
          "The hole holds about 1.963495 ft³ before displacement. The post occupies about 0.212674 ft³, leaving 1.750822 ft³ of concrete, or 0.064845 yd³. Divide by 0.60 ft³ and round up to 3 bags. These are illustrative dimensions, not hole-sizing guidance.",
      },
      {
        title: "Eight round posts with concrete below the post ends",
        slabProduct: "quikrete-60",
        context:
          "Each hole is 10 in in diameter with 30 in of concrete fill. A 4 in outside-diameter round post overlaps 24 in of the fill, leaving 6 in of concrete below it. For this example, use eight identical holes, 5% allowance and a nominal 0.45 ft³ mixed yield per bag.",
        sections: [
          {
            mode: "post-hole",
            diameter: 10,
            unit: "inch",
            depth: 30,
            depthUnit: "inch",
            quantity: 8,
            postShape: "round",
            postDiameter: 4,
            postUnit: "inch",
            postDepth: 24,
            postDepthUnit: "inch",
          },
        ],
        concrete: {
          allowancePercent: 5,
          bagYield: 0.45,
          bagYieldUnit: "ft3",
        },
        explanation:
          "For each hole, subtract the post cylinder over 24 in only. The eight net fills total about 9.512044 ft³. The example allowance raises this to 9.987647 ft³, or 0.369913 yd³, giving 23 whole bags at the stated yield. The bottom pad is an input in this example, not an automatic design requirement.",
      },
    ],
    table: [
      {
        label: "8 in hole",
        sections: [
          {
            mode: "post-hole",
            diameter: 8,
            unit: "inch",
            depth: 30,
            depthUnit: "inch",
            quantity: 1,
            postShape: "rectangle",
            postWidth: 3.5,
            postThickness: 3.5,
            postUnit: "inch",
            postDepth: 30,
            postDepthUnit: "inch",
          },
        ],
      },
      {
        label: "10 in hole",
        sections: [
          {
            mode: "post-hole",
            diameter: 10,
            unit: "inch",
            depth: 30,
            depthUnit: "inch",
            quantity: 1,
            postShape: "rectangle",
            postWidth: 3.5,
            postThickness: 3.5,
            postUnit: "inch",
            postDepth: 30,
            postDepthUnit: "inch",
          },
        ],
      },
      {
        label: "12 in hole",
        sections: [
          {
            mode: "post-hole",
            diameter: 12,
            unit: "inch",
            depth: 30,
            depthUnit: "inch",
            quantity: 1,
            postShape: "rectangle",
            postWidth: 3.5,
            postThickness: 3.5,
            postUnit: "inch",
            postDepth: 30,
            postDepthUnit: "inch",
          },
        ],
      },
      {
        label: "16 in hole",
        sections: [
          {
            mode: "post-hole",
            diameter: 16,
            unit: "inch",
            depth: 30,
            depthUnit: "inch",
            quantity: 1,
            postShape: "rectangle",
            postWidth: 3.5,
            postThickness: 3.5,
            postUnit: "inch",
            postDepth: 30,
            postDepthUnit: "inch",
          },
        ],
      },
    ],
    tableCaption:
      "One hole; 30 in fill; actual 3.5 in square post overlapping all 30 in; 0% allowance; nominal 0.60 ft³ per bag",
    tableNote:
      "Hole diameters are examples for comparing quantities, not installation recommendations. The measured post displaces concrete over the specified overlap only.",
    faqs: [
      ...foundationGuidance.postHole.faqs,
      {
        question: "How many bags of concrete does one fence post need?",
        answer:
          "It depends on the hole diameter, concrete fill depth, actual post size, overlap depth and product yield. For the example of a 12 in hole, 30 in fill, and a 3.5 in square post overlapping all 30 in, net concrete is about 1.750822 ft³. At a nominal 0.60 ft³ yield per bag, round up to 3 bags before allowance.",
      },
      {
        question: "Should I enter nominal or actual post dimensions?",
        answer:
          "Enter the measured outside dimensions of the part surrounded by concrete. A nominal lumber label does not reliably state its actual cross-section. The calculator uses the entered width and thickness directly and applies no automatic nominal-size adjustment.",
      },
      {
        question: "Do I include gravel in the concrete fill depth?",
        answer:
          "Exclude gravel and any other space that will not contain concrete. For example, if a specified 36 in hole has a 6 in gravel layer below the concrete, enter 30 in of concrete fill. Then enter only the post length inside that 30 in concrete zone as post depth in concrete.",
      },
      {
        question: "What if the post stops above the bottom of the concrete?",
        answer:
          "Enter the full concrete fill depth and a shorter post depth in concrete. The calculator subtracts displacement over that shorter overlap only, so the concrete below the post remains in the estimate. It does not add a bottom pad automatically.",
      },
      {
        question: "Why check the diagonal of a square or rectangular post?",
        answer:
          "A centered rectangular post fits in a round hole only when its corner-to-corner diagonal is smaller than the hole diameter. Checking width alone can miss the corners. This tool checks width² + thickness² against diameter² using consistent units. It does not determine the concrete clearance needed for an installation.",
      },
      {
        question: "Can I use this for hollow posts or irregular holes?",
        answer:
          "Use the outside post profile when the hollow interior is sealed from the pour. If concrete enters the post, subtract only the material that actually displaces it, using a separate calculation. This tool assumes a straight cylindrical hole and a uniform post profile; bell bases, cavities and irregular excavation need separate quantities.",
      },
    ],
    related: [
      {
        label: "Concrete Tube Calculator",
        url: "/construction/concrete-tube-calculator/",
      },
      {
        label: "Concrete Footing Calculator",
        url: "/construction/concrete-footing-calculator/",
      },
      {
        label: "Cubic Yard Calculator",
        url: "/construction/cubic-yard-calculator/",
      },
      {
        label: "Cubic feet to cubic yards",
        url: "/volume/cubic-feet-to-cubic-yards/",
      },
    ],
  },
  {
    slug: "concrete-wall-calculator",
    name: "Concrete Wall Calculator",
    mode: "volume",
    estimator: "concrete-wall",
    primaryKeyword: "concrete wall calculator",
    aliases: [
      "poured concrete wall calculator",
      "wall concrete calculator",
      "concrete calculator for walls",
      "concrete wall volume calculator",
      "concrete wall yardage calculator",
    ],
    description:
      "Estimate poured concrete for walls from length, height and thickness. Subtract door and window openings, combine wall groups, and calculate volume, allowance and bags.",
    introduction:
      "Calculate the material volume of rectangular poured-concrete wall segments. Start with the wall face, subtract rectangular through-openings, and multiply by the uniform wall thickness. Add wall groups for different dimensions. This tool estimates concrete volume; it does not count masonry blocks or choose a structural wall design.",
    guidance: wallGuidance.poured,
    steps: [
      "Enter the wall segment length and height in one unit, then select thickness in its own unit. Use non-overlapping segment lengths so corners and intersections are counted once.",
      "For each door or window opening, enter width, height and quantity. Openings must pass through the full thickness, fit within the wall face, and be non-overlapping. Their total area cannot exceed the wall face area.",
      "Set Quantity for identical walls with the same openings. Add another wall group when the face dimensions, thickness or opening schedule differ. Openings are defined per wall and repeat with its Quantity.",
      "Read the net concrete volume. Add any project-specific allowance, then choose ready-mix volume or bagged mix using the product label yield. The calculator combines all wall groups before rounding the total bags up.",
    ],
    formulaHeading: "Concrete wall volume with openings",
    formulas: [
      {
        label: "Wall face",
        equation: "gross face area = wall length × wall height",
      },
      {
        label: "Openings per wall",
        equation:
          "opening area = sum (opening width × opening height × opening quantity)",
      },
      {
        label: "Net wall concrete",
        equation:
          "net volume = (gross face area − opening area) × wall thickness × wall quantity",
      },
      {
        label: "Allowance and bags",
        equation:
          "adjusted volume = sum (net wall volumes) × (1 + allowance % ÷ 100); bags = round up (adjusted volume ÷ product yield)",
      },
    ],
    note: "Use one consistent length unit when calculating by hand. Every opening in this model removes concrete through the full uniform wall thickness. The tool checks individual opening dimensions and combined opening area, but does not position openings or detect overlapping rectangles. Confirm their layout from the project drawing. Wall group quantity repeats both the wall and its opening schedule. Foundation footings, floor slabs, pilasters, returns, tapers and partial-depth recesses need separate quantities. Wall thickness, reinforcement, loads and structural suitability follow the project design.",
    sources: [
      {
        label:
          "QUIKRETE Concrete Mix No. 1101 technical data — nominal bag yield examples (PDF)",
        url: "https://www.quikrete.com/pdfs/data_sheet-concrete%20mix%201101.pdf",
      },
    ],
    cases: [
      {
        title: "A 20 ft × 8 ft wall, 8 inches thick",
        slabProduct: "quikrete-80",
        context:
          "Use one rectangular wall segment with no openings. Length is 20 ft, height is 8 ft and uniform thickness is 8 in. Keep allowance at 0%.",
        sections: [
          {
            mode: "wall",
            length: 20,
            width: 8,
            unit: "ft",
            depth: 8,
            depthUnit: "inch",
            quantity: 1,
            openings: [],
          },
        ],
        explanation:
          "The face area is 160 ft². Multiply by 8/12 ft thickness for 106.666667 ft³, or 3.950617 yd³. At the cited nominal 0.60 ft³ mixed yield per bag, the comparison estimate is 178 bags. Ready-mix mode displays volume without bag inputs.",
      },
      {
        title: "One door and two windows in the same wall",
        slabProduct: "quikrete-60",
        context:
          "Start with the same 20 ft × 8 ft × 8 in wall. Subtract one 3 ft × 7 ft opening and two 3 ft × 4 ft openings. This example adds 5% allowance and uses a nominal 0.45 ft³ mixed yield per bag.",
        sections: [
          {
            mode: "wall",
            length: 20,
            width: 8,
            unit: "ft",
            depth: 8,
            depthUnit: "inch",
            quantity: 1,
            openings: [
              {
                width: 3,
                height: 7,
                unit: "ft",
                quantity: 1,
              },
              {
                width: 3,
                height: 4,
                unit: "ft",
                quantity: 2,
              },
            ],
          },
        ],
        concrete: {
          allowancePercent: 5,
          bagYield: 0.45,
          bagYieldUnit: "ft3",
        },
        explanation:
          "Openings remove 21 + 24 = 45 ft², leaving 115 ft² of wall face. Net volume is 76.666667 ft³. With the example allowance, the estimate becomes 80.5 ft³ or 2.981481 yd³. Rounding the combined quantity up at the stated bag yield gives 179 bags.",
      },
    ],
    table: [
      {
        label: "6 in thick",
        sections: [
          {
            mode: "wall",
            length: 20,
            width: 8,
            unit: "ft",
            depth: 6,
            depthUnit: "inch",
            quantity: 1,
            openings: [],
          },
        ],
      },
      {
        label: "8 in thick",
        sections: [
          {
            mode: "wall",
            length: 20,
            width: 8,
            unit: "ft",
            depth: 8,
            depthUnit: "inch",
            quantity: 1,
            openings: [],
          },
        ],
      },
      {
        label: "10 in thick",
        sections: [
          {
            mode: "wall",
            length: 20,
            width: 8,
            unit: "ft",
            depth: 10,
            depthUnit: "inch",
            quantity: 1,
            openings: [],
          },
        ],
      },
      {
        label: "12 in thick",
        sections: [
          {
            mode: "wall",
            length: 20,
            width: 8,
            unit: "ft",
            depth: 12,
            depthUnit: "inch",
            quantity: 1,
            openings: [],
          },
        ],
      },
    ],
    tableCaption:
      "One 20 ft × 8 ft wall, no openings, 0% allowance, nominal 0.60 ft³ per bag",
    tableNote:
      "Thicknesses are example inputs for comparing material quantities. They are not wall design recommendations. Bag quantities use the cited product-yield example.",
    faqs: [
      {
        question: wallGuidance.poured.question,
        answer: wallGuidance.poured.answer,
      },
      {
        question: "How much concrete is in a 20-foot wall?",
        answer:
          "Length alone is not enough; height and thickness also matter. A 20 ft long, 8 ft high wall that is 8 in thick contains about 3.950617 yd³ before openings or allowance. Enter the actual dimensions and subtract only the through-openings included in that wall.",
      },
      {
        question: "How do I subtract doors and windows from concrete volume?",
        answer:
          "Add each opening size with its quantity. The calculator subtracts their combined face area and multiplies the remainder by wall thickness. One 3 ft × 7 ft opening and two 3 ft × 4 ft openings remove 45 ft² of face area. Check that those rectangles are inside the wall and do not overlap.",
      },
      {
        question: "Does wall quantity repeat the openings too?",
        answer:
          "Yes. Openings are listed per wall. A wall group quantity of two repeats the wall dimensions and its complete opening schedule twice. Use a separate wall group if a second wall has different openings or dimensions.",
      },
      {
        question: "Can I subtract a shallow recess as an opening?",
        answer:
          "Opening rows assume a void through the full wall thickness. A shallow recess removes less material, so entering its whole face as a through-opening would over-deduct concrete. Calculate the recess volume separately from its actual depth.",
      },
      {
        question: "How should I measure wall corners and intersections?",
        answer:
          "Split the layout into non-overlapping rectangular wall segments. For example, when one segment includes a corner block, measure the adjacent segment from the inside face of that block rather than including it again. Do not add full outside lengths for every segment without resolving the shared corner volumes.",
      },
      {
        question:
          "Does this calculate blocks, footings or structural wall sizing?",
        answer:
          "It estimates poured-concrete wall material only. Block walls need a masonry-unit quantity calculation, and footings or slabs are additional concrete volumes. This tool does not choose wall thickness, reinforcement, load capacity, opening reinforcement or retaining-wall design.",
      },
    ],
    related: [
      {
        label: "Concrete Block Wall Calculator",
        url: "/construction/concrete-block-wall-calculator/",
      },
      {
        label: "Concrete Footing Calculator",
        url: "/construction/concrete-footing-calculator/",
      },
      {
        label: "Concrete Slab Calculator",
        url: "/construction/concrete-slab-calculator/",
      },
      {
        label: "Cubic Yard Calculator",
        url: "/construction/cubic-yard-calculator/",
      },
      {
        label: "Cubic feet to cubic yards",
        url: "/volume/cubic-feet-to-cubic-yards/",
      },
    ],
  },
  {
    slug: "concrete-block-wall-calculator",
    name: "Concrete Block Wall Calculator",
    mode: "area",
    estimator: "block-wall",
    primaryKeyword: "concrete block wall calculator",
    aliases: [
      "concrete block calculator",
      "cinder block calculator",
      "cinder block wall calculator",
      "concrete block quantity calculator",
      "concrete block wall cost calculator",
    ],
    description:
      "Estimate concrete blocks from net wall area, openings and block face dimensions. Use nominal modules or actual sizes plus joints, add allowance, and estimate block material cost.",
    introduction:
      "Estimate the number of concrete masonry units for a single-layer rectangular wall. Subtract non-overlapping door and window openings, divide net face area by the block coverage module, and apply your project allowance before rounding up. Choose a nominal module that includes joints, or actual block face dimensions with a joint thickness added once. The estimate is based on area rather than an exact course-by-course layout.",
    guidance: wallGuidance.block,
    steps: [
      "Enter the wall length and height, then add any rectangular door or window openings. Keep the openings inside the wall and non-overlapping. Quantity repeats one single-layer wall and its complete opening schedule.",
      "Choose Nominal module if your face dimensions already include joints. Choose Actual block to enter the block face and a separate joint thickness in the same selected unit. Switching the size basis clears the size fields so that the previous basis is not reused accidentally.",
      "Add wall groups for different wall dimensions or openings. All groups use the selected block coverage module. For identical wall layers, repeat the wall quantity; use separate groups when their opening schedules differ.",
      "Enter a project-specific block allowance if needed. Read the whole-block estimate and, optionally, enter a price per block for block material cost. Check the final order against bond patterns, cuts, special units and supplier pack sizes.",
    ],
    formulaHeading: "Block coverage and wall quantity formulas",
    formulas: [
      {
        label: "Net wall face area",
        equation:
          "net area = sum ((wall length × height − opening area per wall) × wall quantity)",
      },
      {
        label: "Nominal module coverage",
        equation:
          "coverage area per block = module length × module height (joints already included)",
      },
      {
        label: "Actual block plus joint",
        equation:
          "coverage area per block = (actual length + joint thickness) × (actual height + joint thickness)",
      },
      {
        label: "Whole blocks and material cost",
        equation:
          "blocks = round up (net area ÷ coverage area × (1 + allowance % ÷ 100)); block material cost = whole blocks × entered price per block",
      },
    ],
    note: "Convert all face dimensions to a consistent length unit before dividing areas. A 16 in × 8 in module covers 128 in², or 8/9 ft², so its area factor is 1.125 blocks per ft². An illustrative 15.625 in × 7.625 in specified face with 0.375 in joints gives that same module. Confirm the actual product dimensions and specified joint. The engine combines net areas and applies allowance before whole-block rounding. It does not model courses, cut reuse, bond patterns, special corner or lintel units, or supplier packs. Opening positions are not modeled; verify that they fit and do not overlap. Mortar, grout, reinforcement and structural design are separate tasks.",
    sources: [
      {
        label:
          "CMHA CMU-TEC-001 — Concrete Masonry Unit Shapes, Sizes, Properties, and Specifications; nominal and specified dimensions",
        url: "https://www.cmha.org/resource/cmu-tec-001/",
      },
    ],
    cases: [
      {
        title: "A 20 ft × 8 ft single-layer block wall",
        context:
          "Use a 20 ft by 8 ft wall without openings. Select a 16 in × 8 in nominal face module and 0% allowance. The module already includes the planned joints.",
        sections: [
          {
            shape: "wall",
            length: 20,
            width: 8,
            unit: "ft",
            quantity: 1,
            openings: [],
          },
        ],
        explanation:
          "The net area is 160 ft². Divide by 8/9 ft² per block, or multiply by 1.125, to get exactly 180 area-equivalent blocks. This is the whole-block area estimate before any allowance or special-unit layout adjustments.",
      },
      {
        title: "A wall with one door and two windows",
        context:
          "Subtract one 3 ft × 7 ft opening and two 3 ft × 4 ft openings from the same wall. Enter a 15.625 in × 7.625 in actual face and 0.375 in joints, with 5% allowance. For an illustrative material cost only, use an entered price of $2.35 per block.",
        sections: [
          {
            shape: "wall",
            length: 20,
            width: 8,
            unit: "ft",
            quantity: 1,
            openings: [
              {
                width: 3,
                height: 7,
                unit: "ft",
                quantity: 1,
              },
              {
                width: 3,
                height: 4,
                unit: "ft",
                quantity: 2,
              },
            ],
          },
        ],
        blocks: {
          basis: "actual",
          blockLength: 15.625,
          blockHeight: 7.625,
          unit: "inch",
          joint: 0.375,
          wastePercent: 5,
          unitPrice: 2.35,
        },
        explanation:
          "The openings remove 45 ft², leaving 115 ft². Actual face plus joint gives a 16 in × 8 in coverage module. The unrounded estimate is 129.375 blocks; with 5% allowance it is 135.84375. Round up once to 136 blocks, for $319.60 at the example price. The entered price is illustrative, not a market quote.",
      },
    ],
    table: [
      {
        label: "5 ft × 8 ft",
        sections: [
          {
            shape: "wall",
            length: 5,
            width: 8,
            unit: "ft",
            quantity: 1,
            openings: [],
          },
        ],
      },
      {
        label: "10 ft × 8 ft",
        sections: [
          {
            shape: "wall",
            length: 10,
            width: 8,
            unit: "ft",
            quantity: 1,
            openings: [],
          },
        ],
      },
      {
        label: "15 ft × 8 ft",
        sections: [
          {
            shape: "wall",
            length: 15,
            width: 8,
            unit: "ft",
            quantity: 1,
            openings: [],
          },
        ],
      },
      {
        label: "20 ft × 8 ft",
        sections: [
          {
            shape: "wall",
            length: 20,
            width: 8,
            unit: "ft",
            quantity: 1,
            openings: [],
          },
        ],
      },
    ],
    tableCaption:
      "One layer; no openings; 16 in × 8 in nominal module; 0% allowance",
    tableNote:
      "Whole blocks are rounded up from net face area. These counts do not resolve special units, cuts or supplier packaging.",
    faqs: [
      {
        question: wallGuidance.block.question,
        answer: wallGuidance.block.answer,
      },
      {
        question: "How many concrete blocks cover one square foot?",
        answer:
          "For a 16 in × 8 in nominal face module including joints, the coverage is 128 in² or 8/9 ft² per block. The area factor is therefore 1.125 blocks per ft². For example, 100 ft² corresponds to 112.5 area-equivalent blocks, rounded up to 113 before allowance. Other face modules have different factors.",
      },
      {
        question: "Should mortar joints be added to nominal block dimensions?",
        answer:
          "Do not add a joint again when the entered dimensions are the nominal coverage module. In actual-block mode, add the specified joint once to length and once to height. The example 15.625 in × 7.625 in face with 0.375 in joints produces a 16 in × 8 in module. Verify the product and layout dimensions being used.",
      },
      {
        question: "Are window openings deducted from the block estimate?",
        answer:
          "Yes. Enter rectangular openings with their dimensions and quantities for each wall. Their areas are subtracted before dividing by block coverage. Wall quantity repeats those openings too. The calculator checks size and total area, but does not place the openings or detect overlaps.",
      },
      {
        question: "Does block thickness change the face-area count?",
        answer:
          "With the same length-height face module, changing block thickness does not change the single-layer area count. It can change the selected product, strength, grout needs and price. For identical parallel layers, repeat the wall quantity; use separate groups if their openings differ.",
      },
      {
        question: "Why can an exact block layout differ from this estimate?",
        answer:
          "Bond patterns, wall ends, corners, cuts around openings, cut reuse and special lintel or corner units affect the order. This tool treats all net wall area as equivalent block coverage and rounds the combined estimate once. Use a layout or takeoff to determine the mix of full, half and special units.",
      },
      {
        question: "What does the block material cost include?",
        answer:
          "It multiplies the estimated whole-block quantity, including the entered allowance, by your price per block. It does not assume a local price and does not include mortar, grout, reinforcement, delivery, labor, tax or supplier pack rounding.",
      },
    ],
    related: [
      {
        label: "Concrete Wall Calculator — poured volume",
        url: "/construction/concrete-wall-calculator/",
      },
      {
        label: "Concrete Footing Calculator",
        url: "/construction/concrete-footing-calculator/",
      },
      {
        label: "Square Footage Calculator",
        url: "/construction/square-footage-calculator/",
      },
      {
        label: "Square feet to square meters",
        url: "/area/square-feet-to-square-meters/",
      },
    ],
  },
  {
    slug: "concrete-slab-cost-calculator",
    name: "Concrete Slab Cost Calculator",
    mode: "volume",
    estimator: "slab-cost",
    primaryKeyword: "concrete slab cost calculator",
    aliases: [
      "concrete pad cost calculator",
      "calculating concrete slab cost",
      "concrete slab calculator cost",
      "calculate cost of concrete slab",
      "cost of concrete slab calculator",
    ],
    description:
      "Estimate concrete slab cost from your quoted rates. Choose installed area pricing or itemized concrete and labor, then add excluded quote items and optional tax.",
    introduction:
      "Calculate a slab budget using prices from your own quote. Installed-rate mode multiplies measured slab area by a quoted price per square foot or square meter. Itemized mode separately prices ready-mix volume or whole bags and labor/finishing area. Other quoted costs and an optional added tax complete the estimate. No local material price or installation rate is assumed.",
    guidance: slabGuidance.cost,
    steps: [
      "Enter each non-overlapping slab using length, width and thickness, or measured area and thickness. Quantity repeats an identical slab. The tool calculates measured area and volume independently of the chosen pricing method.",
      "Choose Installed rate when the quoted area rate already covers the work you want priced. Enter that rate once; material and labor are not added again. Make sure the quote matches the entered thickness, finish and project scope.",
      "Choose Itemized for separate material and labor quotes. Select ready-mix price per cubic yard or cubic meter, or a price per bag with its labeled mixed yield. Set a volume allowance only for the material quantity. Labor and finishing use measured slab area.",
      "Enter other quoted costs only if they are excluded from the selected rates. Additional tax applies to the entire entered subtotal; leave it at 0% if already included or if that tax base does not match the quote. Copy the resulting breakdown or adjust quantity display precision.",
    ],
    formulaHeading: "Concrete slab quote and cost formulas",
    formulas: [
      {
        label: "Slab quantities",
        equation:
          "area = sum (length × width × quantity); volume = sum (slab area × thickness × quantity)",
      },
      {
        label: "Installed area quote",
        equation:
          "installed line = measured area × quoted installed rate; do not add separate material or labor lines",
      },
      {
        label: "Itemized material and labor",
        equation:
          "material line = allowed concrete volume × quoted volume rate, or whole bags × quoted bag price; labor line = measured area × quoted labor/finish rate",
      },
      {
        label: "Subtotal, added tax and total",
        equation:
          "subtotal = active quote lines + other quoted costs; added tax = subtotal × entered tax % ÷ 100; total = subtotal + added tax",
      },
    ],
    note: "Convert quantities to the units used in each quote before multiplying. Volume allowance affects itemized concrete only; it does not enlarge the measured slab area or an installed area quote. Bag counts use full inputs and round up after slabs combine. Cost lines round to the nearest cent, with half cents rounded up; additional tax rounds from the displayed subtotal. The tax input uses the entire entered subtotal and does not determine local tax rules. Minimum loads, delivery increments, supplier pack sizes and excluded work are not assumed. This is a budget calculation from entered quotes, not a live price or contractor bid.",
    sources: [
      {
        label:
          "QUIKRETE Concrete Mix No. 1101 technical data — nominal bag yield examples used in bag pricing (PDF)",
        url: "https://www.quikrete.com/pdfs/data_sheet-concrete%20mix%201101.pdf",
      },
    ],
    cases: [
      {
        title: "A 20 ft × 20 ft slab using an installed area quote",
        context:
          "Use a 4 in thickness and an illustrative quoted installed rate of $8.50/ft². Suppose $250 of other quoted work is excluded from that rate and a 5% additional tax on the entire subtotal applies to this example.",
        sections: [
          {
            mode: "dimensions",
            length: 20,
            width: 20,
            unit: "ft",
            depth: 4,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
        cost: {
          mode: "installed",
          installedRate: 8.5,
          installedUnit: "ft2",
          extras: 250,
          taxPercent: 5,
        },
        explanation:
          "The measured area is 400 ft² and volume is about 4.938272 yd³. The installed line is $3,400.00; other quoted costs bring the subtotal to $3,650.00. Added tax is $182.50, giving a total of $3,832.50. The example rate is not a local market quote.",
      },
      {
        title: "A 12 ft × 10 ft slab with itemized ready-mix and labor",
        context:
          "Use a 4 in slab thickness, 5% material-volume allowance, an illustrative $180/yd³ concrete quote, $4/ft² labor and finishing, $120 of other quoted costs and 5% additional tax on the subtotal.",
        sections: [
          {
            mode: "dimensions",
            length: 12,
            width: 10,
            unit: "ft",
            depth: 4,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
        cost: {
          mode: "itemized",
          supply: "ready-mix",
          materialRate: 180,
          materialVolumeUnit: "yd3",
          laborRate: 4,
          laborAreaUnit: "ft2",
          allowancePercent: 5,
          extras: 120,
          taxPercent: 5,
        },
        explanation:
          "Measured area is 120 ft² and volume is 40 ft³. Allowance raises material volume to 42 ft³, or 1.555556 yd³. Material costs $280.00 and labor/finishing costs $480.00. With the $120.00 extra line, subtotal is $880.00; added tax is $44.00, giving $924.00 total. The measured labor area remains 120 ft².",
      },
    ],
    table: [
      {
        label: "10 ft × 10 ft",
        sections: [
          {
            mode: "dimensions",
            length: 10,
            width: 10,
            unit: "ft",
            depth: 4,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
        cost: {
          mode: "installed",
          installedRate: 8.5,
          installedUnit: "ft2",
          extras: 0,
          taxPercent: 0,
        },
      },
      {
        label: "12 ft × 12 ft",
        sections: [
          {
            mode: "dimensions",
            length: 12,
            width: 12,
            unit: "ft",
            depth: 4,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
        cost: {
          mode: "installed",
          installedRate: 8.5,
          installedUnit: "ft2",
          extras: 0,
          taxPercent: 0,
        },
      },
      {
        label: "20 ft × 20 ft",
        sections: [
          {
            mode: "dimensions",
            length: 20,
            width: 20,
            unit: "ft",
            depth: 4,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
        cost: {
          mode: "installed",
          installedRate: 8.5,
          installedUnit: "ft2",
          extras: 0,
          taxPercent: 0,
        },
      },
      {
        label: "24 ft × 24 ft",
        sections: [
          {
            mode: "dimensions",
            length: 24,
            width: 24,
            unit: "ft",
            depth: 4,
            depthUnit: "inch",
            quantity: 1,
          },
        ],
        cost: {
          mode: "installed",
          installedRate: 8.5,
          installedUnit: "ft2",
          extras: 0,
          taxPercent: 0,
        },
      },
    ],
    tableCaption:
      "Illustrative installed rate $8.50/ft²; 4 in slab; no other costs or added tax",
    tableNote:
      "These totals show how a supplied area rate scales with size. They are not market prices. Thickness affects measured volume; the entered area rate must already match the project specification.",
    faqs: [
      {
        question: slabGuidance.cost.question,
        answer: slabGuidance.cost.answer,
      },
      {
        question:
          "Does this provide the current concrete slab price in my city?",
        answer:
          "No local rate is assumed or fetched. Enter a material or installation quote that matches your location, thickness, finish and work scope. The examples use illustrative prices to explain the math. Contractor quotes can differ in what they include.",
      },
      {
        question: "Which pricing method avoids counting labor twice?",
        answer:
          "Use Installed rate for an area quote that already includes the work being priced. This mode does not add the separate concrete or labor fields. Use Itemized when material and labor/finishing are separate quote lines. Put only excluded items in Other quoted costs.",
      },
      {
        question: "Does a material allowance increase labor area?",
        answer:
          "The allowance increases itemized concrete volume or required bags only. Labor and finishing still use measured slab area. Installed-rate mode uses measured area and ignores the hidden material allowance. A supplier order quantity and an installed area quote are different pricing bases.",
      },
      {
        question: "Can I estimate bagged concrete cost instead of ready-mix?",
        answer:
          "Yes. In Itemized mode choose bagged mix, enter the labeled mixed-concrete yield and your bag price. A 12 ft × 10 ft × 4 in slab with 5% volume allowance needs 42 ft³. At a nominal 0.60 ft³ yield per bag that is 70 whole bags. At an illustrative $7.50 per bag, the material line is $525.00 before other quote items or added tax.",
      },
      {
        question: "How should I use the added tax field?",
        answer:
          "The entered percentage is applied once to the entire displayed subtotal. Leave it at 0% if your quote already includes tax, if no added tax applies, or if the simplified tax base does not match the quote. The calculator does not select a jurisdiction or decide which costs are taxable.",
      },
      {
        question: "Are delivery, site preparation and reinforcement included?",
        answer:
          "Only when included in your entered rate or added as Other quoted costs. Minimum ready-mix loads, delivery increments, reinforcement, excavation, demolition, permits and finishing details are not priced automatically. Check the scope of each quoted line before combining them.",
      },
    ],
    related: [
      {
        label: "Concrete Slab Calculator — volume and bags",
        url: "/construction/concrete-slab-calculator/",
      },
      {
        label: "Concrete Footing Calculator",
        url: "/construction/concrete-footing-calculator/",
      },
      {
        label: "Cubic Yard Calculator",
        url: "/construction/cubic-yard-calculator/",
      },
      {
        label: "Cubic feet to cubic yards",
        url: "/volume/cubic-feet-to-cubic-yards/",
      },
    ],
  },
];
export type ConstructionTool = GeometryConstructionTool | BoardFootTool | AsphaltTool | MillingsTool | SandTool;
export const constructionTools: ConstructionTool[] = [
  ...geometryConstructionTools,
  boardFootTool,
  asphaltTool,
  millingsTool,
  sandTool,
];
export const constructionUrl = (tool: ConstructionTool) =>
  `/construction/${tool.slug}/`;
