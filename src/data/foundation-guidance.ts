export const foundationGuidance = {
  footing: {
    title: "Measure footing runs and corners once",
    paragraphs: [
      "Choose Straight strip / run for one rectangular segment. The run length is the part assigned to that segment, band width is its horizontal cross-section, and concrete thickness is its vertical cross-section. Embedment depth below grade is a different measurement and is not used as concrete thickness.",
      "For a closed rectangular ring, use Rectangular perimeter and measure outside edge to outside edge in both directions. The inner opening is (outside length − 2 × band width) by (outside width − 2 × band width). The band width must be less than half of each outside dimension so that the opening remains positive.",
      "Do not multiply the full outside perimeter by band width: that counts the four corner squares twice. For a 30 ft × 20 ft ring with a 16 in band, the correct footprint is about 126.222222 ft², not 133.333333 ft². The calculator subtracts the inner opening and counts each corner once.",
      "When combining separate straight runs, assign each intersection to just one segment. Quantity repeats the entire entered footing or ring. For example, splitting the same 30 ft × 20 ft ring into two 30 ft runs plus two 17⅓ ft runs, all 16 in wide, gives the same net footprint. Use separate groups where dimensions differ.",
      "The live per-footing breakdown shows footprint area and, for a rectangular ring, the inner opening. This breakdown excludes group quantity and volume allowance. The total applies quantity and your allowance, then estimates whole bags using the entered product yield. Load either worked example to check the calculation with actual inputs.",
    ],
    faqs: [
      {
        question:
          "Why does outside perimeter times footing width overcount the corners?",
        answer:
          "Each of the four outside corner squares is included in two adjoining strips. For outside length L, outside width W and band width b, use L × W − (L − 2b) × (W − 2b), equivalently 2b × (L + W − 2b). Multiplying 2(L + W) by b overcounts by 4b². Multiply the correct footprint area by thickness for volume.",
      },
      {
        question: "Is footing thickness the same as depth below ground?",
        answer:
          "No. Enter the vertical thickness of the concrete itself. Excavation depth, the distance below grade and any non-concrete base layers do not automatically equal concrete thickness. This calculator uses the dimensions specified for the project rather than choosing them.",
      },
    ],
  },
  postHole: {
    title: "Measure the concrete fill and the post overlap",
    paragraphs: [
      "Hole diameter is the inside diameter of the cylindrical space to be filled. Concrete fill depth measures only the vertical layer receiving concrete. Exclude a gravel layer or another part of the excavation that will not receive concrete. If the hole is tapered, irregular or has a bell base, a single cylinder is only an approximation.",
      "Post depth in concrete is the length of the post actually inside that concrete layer. It is not the full post length and need not equal the entire hole depth. With 30 in of concrete fill and 24 in of post overlap, subtract the post volume over 24 in only; the bottom 6 in remains full concrete in this example.",
      "For square or rectangular posts, enter measured outside width and thickness. A nominal lumber label can differ from the finished dimensions. For round posts, use the outside diameter. A hollow post displaces its full outer profile only if concrete does not enter its interior.",
      "The live breakdown shows hole volume, displaced post volume and net concrete per hole before allowance. Quantity repeats that complete geometry. Different hole diameters, fill depths or post sizes belong in separate groups. Choose No post to calculate a full cylindrical fill; inactive post fields then have no effect.",
      "For positive post overlap, a round post must be narrower than the hole. A rectangular post must fit across its diagonal, not just its width. These are geometric checks, not a recommended clearance or installation specification. The 12 in hole and 3.5 in square-post case and the eight-hole partial-overlap case below are illustrative measurements you can load into the calculator.",
    ],
    faqs: [
      {
        question:
          "Why can a rectangular post fail the fit check when both sides are narrower than the hole?",
        answer:
          "The corners must fit inside the circular hole. The post diagonal, √(width² + thickness²), must be smaller than the hole diameter when a positive post cross-section overlaps the concrete. A 6 in × 8 in post has a 10 in diagonal, so it does not leave clearance in a 10 in diameter hole.",
      },
      {
        question: "What does the per-hole volume breakdown exclude?",
        answer:
          "It shows the full cylindrical concrete-fill space, minus the post segment inside that fill, for one hole. Group quantity and the selected volume allowance are applied in the combined total afterward. The bag estimate rounds up after all groups combine, using the product yield you enter.",
      },
    ],
  },
};
