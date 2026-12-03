export const wallGuidance = {
  poured: {
    title: "Check a poured-wall concrete estimate",
    paragraphs: [
      "Measure the wall face length and height, then enter concrete thickness separately. Divide returns, changes in height or changes in thickness into non-overlapping wall groups. Resolve corners and intersections so the same concrete volume is not counted twice.",
      "Enter each rectangular through-opening once per wall, with the number of identical openings. Width and height use the opening’s own unit. A shallow recess does not remove the full wall thickness. Opening locations are not entered: the calculator checks size and combined area but cannot check whether rectangles overlap on the drawing.",
      "The per-wall breakdown shows gross face area minus openings, then net area times thickness. Wall group quantity repeats both the wall and its opening schedule. Allowance is applied after all groups combine; bag estimates round the combined adjusted volume up once using the stated mixed-concrete yield.",
      "Use an example button to load its walls, openings and material settings. Ready-mix mode reports volume; bagged mix requires the exact product’s mixed yield. Supplier delivery increments, separate footings and project design decisions remain separate from the wall quantity.",
    ],
    question:
      "How can I check the wall opening deductions before ordering concrete?",
    answer:
      "Read the per-wall breakdown: gross face area minus the opening schedule gives net area, then thickness gives net concrete volume. Group quantity repeats that entire wall and its openings. Confirm opening positions and non-overlap on your drawing; size checks alone do not verify their layout. Allowance and product bag rounding apply to the combined volume afterward.",
  },
  block: {
    title: "Check a masonry block order",
    paragraphs: [
      "Measure one wall face and subtract the rectangular openings that will not contain blocks. A single-layer wall is counted once by face area, not once per side. Wall quantity repeats both the face and its opening schedule. Use separate groups for walls with different dimensions or openings.",
      "Choose the product’s nominal coverage module when its stated dimensions already include joints. Choose actual block face dimensions only when adding the specified joint thickness separately. The joint is added once to length and once to height; adding it to an already nominal module would underestimate blocks.",
      "The calculator divides combined net face area by the coverage module to get unrounded block equivalents. It applies allowance to those equivalents, then rounds up once to whole blocks. The rounded base-block count is a comparison, not the starting point for the allowance calculation.",
      "Open the coverage calculation to inspect the effective module, area per block, unrounded equivalents, allowance and entered price per block. Example prices are illustrative. Whole-block area estimates do not resolve bond patterns, cut reuse, lintels, corners, mortar, grout, reinforcement or supplier packs; check the actual layout before ordering.",
    ],
    question: "How can I check the block coverage and allowance calculation?",
    answer:
      "Confirm whether your input is a nominal module or an actual face plus joints. The coverage details show that effective module, its area and the unrounded equivalents from combined net wall area. Allowance multiplies the unrounded equivalents before one final ceiling to whole blocks. It is not applied to the already rounded base count.",
  },
};
