import type { GeometryMode, GeometrySection } from "../lib/geometry";

export interface ConstructionTool {
  slug: string;
  name: string;
  mode: GeometryMode;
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
  }[];
  table: { label: string; sections: GeometrySection[] }[];
  faqs: { question: string; answer: string }[];
  related: { label: string; url: string }[];
}
export const constructionTools: ConstructionTool[] = [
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
];
export const constructionUrl = (tool: ConstructionTool) =>
  `/construction/${tool.slug}/`;
