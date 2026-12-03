export const geometryGuidance = {
  area: {
    title: "Check each measured area before combining rooms",
    paragraphs: [
      "Sketch the outline and split an irregular room into simple areas that do not overlap. For an L-shaped floor, two adjoining rectangles are often easier to measure than one large rectangle with a cutout. Enter the portions that actually belong in the result; this calculator adds areas and does not subtract an overlapping zone automatically.",
      "Use the height perpendicular to the base for a triangle, rather than a sloping side. For a circle, enter the full diameter across its center; entering the radius as diameter would give one quarter of the intended area. The shape guide illustrates those measurement directions.",
      "Each area can have its own unit and quantity. Quantity repeats the entire area. Enter decimal measurements: 5 ft 6 in is 5.5 feet or 66 inches, not 5.6 feet. The per-area calculation converts the active measurements to feet for inspection, then includes that area’s repeated quantity.",
      "The total is measured geometric area. Cutting waste, material pack sizes and prices are separate decisions. If the next task needs volume, use the Cubic Yard Calculator with this footprint and a specified depth. Thickness is not inferred from square footage.",
    ],
    question: "How can I check a mixed-shape square-footage total?",
    answer:
      "Sketch non-overlapping sections, choose the correct shape for each and inspect its calculation below the inputs. A triangle needs perpendicular height, and a circle needs full diameter. Each quantity repeats its complete section. The total adds these calculated areas without waste or automatic overlap removal.",
  },
  volume: {
    title: "Check footprint, depth and cubic-yard units",
    paragraphs: [
      "Choose Length × width × depth when the footprint dimensions are available, or Area × depth when the footprint area is already known. These are two ways to describe the same section, so do not enter both as additional sections for one physical space.",
      "Depth has an independent unit selector. A 4-inch layer is 4 inches or one third of a foot, not 4 feet. For example, 200 ft² at 3 inches deep is 200 × 0.25 = 50 ft³. The per-section calculation shows the conversion to feet and the final division by 27 to obtain cubic yards.",
      "Split different depths into separate non-overlapping sections. Quantity repeats a complete section at its entered depth. An average depth should represent the actual layer you are estimating; the calculator cannot reconstruct slopes, cavities or an irregular excavation from one number.",
      "This result is geometric volume. Loose delivered material and compacted in-place material can differ, and weight requires a matching bulk density. Use the Gravel Calculator for density and supplier pricing, or the Concrete Slab Calculator for slab allowance and product-yield bag counts. No material-specific adjustment or purchase rounding is included here.",
    ],
    question: "How do I check the depth unit in each cubic-yard section?",
    answer:
      "Choose the depth unit separately from footprint units and read the calculation below that section. It expresses depth in feet, calculates cubic feet including quantity, then divides by 27 for cubic yards. For example, a 200 ft² footprint at 3 inches gives 50 ft³, not 600 ft³. Separate sections with different depths rather than counting the same space twice.",
  },
};
