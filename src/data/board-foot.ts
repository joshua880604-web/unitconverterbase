import type { BoardFootRow } from "../lib/board-foot";
export interface BoardFootTool {
  slug: string;
  name: string;
  estimator: "board-foot";
  mode: "board-foot";
  primaryKeyword: string;
  aliases: string[];
  description: string;
  introduction: string;
  steps: string[];
  formulas: { label: string; equation: string }[];
  formulaNote: string;
  dimensionGuide: string[];
  cases: {
    title: string;
    context: string;
    explanation: string;
    boards: BoardFootRow[];
  }[];
  table: { label: string; board: BoardFootRow }[];
  faqs: { question: string; answer: string }[];
  related: { label: string; url: string }[];
}
export const defaultBoard: BoardFootRow = {
  thickness: 1,
  thicknessUnit: "inch",
  width: 8,
  widthUnit: "inch",
  length: 6,
  lengthUnit: "ft",
  quantity: 1,
};
export const boardFootTool: BoardFootTool = {
  slug: "board-foot-calculator",
  name: "Board Foot Calculator",
  estimator: "board-foot",
  mode: "board-foot",
  primaryKeyword: "board foot calculator",
  aliases: [
    "board feet calculator",
    "lumber board foot calculator",
    "board foot calculator lumber",
    "board foot lumber calculator",
    "board foot calculator for lumber",
    "wood board foot calculator",
    "board foot price calculator",
    "price per board foot calculator",
    "board foot cost calculator",
    "cost per board foot calculator",
    "calculate price per board foot",
    "how to calculate board foot",
    "how to calculate board foot measure",
    "how is board foot calculated",
    "how do you calculate a board foot of lumber",
    "how to calculate board foot of lumber",
    "board foot calculator formula",
    "board foot calculation formula",
    "board foot calculator chart",
  ],
  description:
    "Calculate board feet for lumber from thickness, width, length and quantity. Combine board sizes, use mixed units, and estimate cost from your price per board foot.",
  introduction:
    "Build a lumber list and calculate its volume in board feet. One board foot is 144 cubic inches: the volume of a board 1 inch thick, 12 inches wide and 1 foot long. Enter the dimensions used for your measurement or supplier’s quote, then add other sizes to the same list.",
  steps: [
    "Enter the thickness, width and length of one board. Choose each dimension’s unit independently. Use decimal measurements: 1¼ inches is 1.25 inches; 6 ft 6 in is 6.5 feet or 78 inches.",
    "Enter the number of identical pieces. Add another board size for boards with different dimensions or prices. Each row shows the per-piece volume and the row volume.",
    "Optionally enter your quoted USD price per board foot for each row. A blank price means not quoted, while 0 means a quoted zero cost. All rows need a price before an entire-list cost is shown.",
    "Read the combined board feet and volume. Adjust displayed decimal places, copy the list, or load an example below. No cutting waste, tax, delivery or supplier tally rounding is added automatically.",
  ],
  formulas: [
    {
      label: "Thickness and width in inches, length in feet",
      equation:
        "BF = thickness (in) × width (in) × length (ft) × quantity ÷ 12",
    },
    {
      label: "All dimensions in inches",
      equation:
        "BF = thickness (in) × width (in) × length (in) × quantity ÷ 144",
    },
    {
      label: "Lumber cost from your quote",
      equation: "line cost = line board feet × entered USD price per BF",
    },
  ],
  formulaNote:
    "One BF is exactly 144 in³, 1/12 ft³, or 0.002359737216 m³. Supported dimensions are converted using full unit factors. Volumes are added before display rounding. Each priced line uses the unrounded volume and rounds half up to cents; the cost total adds those rounded line costs. Display precision changes neither the inputs nor the cost.",
  dimensionGuide: [
    "A board’s size label and its finished measurements can differ. Enter measured sizes to calculate physical volume. If you are checking a supplier’s price, ask which thickness, width, length and tally conventions the quote uses. The calculator does not substitute dressed dimensions or round lengths to a supplier’s billing increment.",
    "Quarter notation describes rough thickness: 4/4 = 1 in, 5/4 = 1.25 in, 6/4 = 1.5 in and 8/4 = 2 in. A finished board may be thinner. For irregular live-edge boards, an entered rectangle is only an approximation; agree on a measurement basis before comparing prices.",
  ],
  cases: [
    {
      title: "One 1 in × 8 in × 6 ft board",
      context:
        "Use the entered dimensions 1 inch thick, 8 inches wide and 6 feet long, with Quantity 1.",
      boards: [{ ...defaultBoard }],
      explanation:
        "Multiply 1 × 8 × 6 ÷ 12 = 4 board feet. The board has a volume of ⅓ cubic foot. With no price entered, the calculator shows volume without inventing a cost.",
    },
    {
      title: "A two-size lumber order with entered prices",
      context:
        "Enter five boards at 1 in × 6 in × 8 ft and an illustrative $4.50/BF, plus two boards at 1.5 in × 8 in × 6 ft and $6.00/BF.",
      boards: [
        { ...defaultBoard, width: 6, length: 8, quantity: 5, price: 4.5 },
        { ...defaultBoard, thickness: 1.5, quantity: 2, price: 6 },
      ],
      explanation:
        "The first row is 4 BF per piece × 5 = 20 BF, costing $90.00. The second is 6 BF per piece × 2 = 12 BF, costing $72.00. The seven pieces total 32 BF and $162.00 before any separately quoted extras. These prices illustrate arithmetic; they are not market rates.",
    },
  ],
  table: [
    {
      label: "1 in × 6 in × 8 ft",
      board: { ...defaultBoard, width: 6, length: 8 },
    },
    { label: "1 in × 8 in × 6 ft", board: { ...defaultBoard } },
    {
      label: "1.25 in × 8 in × 8 ft",
      board: { ...defaultBoard, thickness: 1.25, length: 8 },
    },
    {
      label: "2 in × 10 in × 12 ft",
      board: { ...defaultBoard, thickness: 2, width: 10, length: 12 },
    },
  ],
  faqs: [
    {
      question: "How do I calculate a board foot?",
      answer:
        "For dimensions in inches and feet, multiply thickness in inches by width in inches by length in feet, then divide by 12. Multiply by the piece count for identical boards. If all three measurements are inches, divide their product by 144 instead.",
    },
    {
      question: "Should I enter actual or nominal lumber dimensions?",
      answer:
        "For physical volume, use measured dimensions. For a price estimate, use the dimension and tally basis specified by your supplier; rough thickness and nominal dimensions may be used for billing. This calculator uses exactly the sizes you enter and does not automatically convert nominal sizes to dressed sizes. A nominal 2×4 at 8 ft gives 5⅓ BF using 2 in × 4 in, while entered actual dimensions of 1.5 in × 3.5 in × 8 ft give 3.5 BF.",
    },
    {
      question: "What do 4/4, 5/4 and 8/4 lumber thicknesses mean?",
      answer:
        "They denote rough-lumber thickness in quarter-inch increments: 4/4 is 1 inch, 5/4 is 1.25 inches and 8/4 is 2 inches. They do not guarantee a finished thickness. Enter the thickness appropriate to your physical measurement or your supplier’s pricing basis.",
    },
    {
      question: "How do I calculate board foot cost or price per board foot?",
      answer:
        "Cost equals board feet multiplied by your price per board foot. A 20 BF row at $4.50/BF costs $90.00. To derive a unit price from a quote, divide the quoted lumber cost by its quoted board feet, excluding unrelated charges. Each priced row rounds half up to cents, then the calculator adds those line costs. Volume display precision does not change cost.",
    },
    {
      question:
        "How is a board foot different from a square foot or linear foot?",
      answer:
        "A board foot measures volume, a square foot measures area, and a linear foot measures length. Board feet equal square feet multiplied by thickness in inches. For a constant cross-section, board feet equal linear feet × thickness in inches × width in inches ÷ 12. You cannot convert area or length into board feet without those additional dimensions.",
    },
    {
      question:
        "Can this calculator estimate board feet in a log or standing tree?",
      answer:
        "It calculates rectangular lumber volume. Log and standing-tree estimates use different measurements and recovery rules, such as Doyle, Scribner or International log rules. A log’s geometric cylinder volume does not directly equal its recoverable lumber tally.",
    },
    {
      question:
        "Does the lumber total include waste, delivery or supplier rounding?",
      answer:
        "No. Totals use the entered dimensions and quantities without a cutting allowance. The price total includes only the entered per-board-foot line prices. Suppliers may use minimum charges, tally increments, different measurement conventions or extra charges. Check the quote before ordering.",
    },
  ],
  related: [
    {
      label: "Square Footage Calculator",
      url: "/construction/square-footage-calculator/",
    },
    {
      label: "Cubic Yard Calculator",
      url: "/construction/cubic-yard-calculator/",
    },
    { label: "Inches to millimeters", url: "/length/inches-to-mm/" },
    { label: "Feet to meters", url: "/length/feet-to-meters/" },
  ],
};
