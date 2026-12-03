export const concreteFormGuidance = {
  tube: {
    title: "Check the filled dimensions of a round form",
    paragraphs: [
      "Use the clear inside diameter of the form and the height actually filled with concrete. Outside diameter includes the form wall, and an excavation or unfilled form length can differ from the filled height. Diameter is measured across the full circle; the calculator divides it by two to obtain radius.",
      "Read the per-form breakdown to check radius, circular cross-section and filled height. Doubling inside diameter gives four times the volume at the same height. Quantity repeats the whole solid cylinder. Add separate groups when either diameter or filled height changes.",
      "This tool estimates solid cylindrical fills. A bell-shaped base, rectangular footing or other extension requires its own volume. If a post displaces concrete inside a hole, use the Post Hole Concrete Calculator instead of counting the entire cylinder as concrete.",
      "Example buttons restore the stated dimensions, product yield and allowance. Measured groups are combined before allowance and one final bag ceiling. Ready-mix mode leaves bags out; supplier delivery increments and minimum loads are not added automatically.",
    ],
    question:
      "How can I check diameter and filled height before ordering concrete?",
    answer:
      "Confirm the form’s clear inside diameter, not radius or outside diameter, and the actual height of the concrete fill. The per-form breakdown shows radius, circular area and volume before group quantity and allowance. Separate any bell base, extra pad or displaced post because those shapes are outside the solid-cylinder model.",
  },
  steps: {
    title: "Check the solid stair profile before using the total",
    paragraphs: [
      "The side profile must match the illustrated solid fill on a common flat base. Count all horizontal treads included in this pour, including its top tread. A separate upper floor or landing is not automatically another filled tread. Enter the actual filled dimensions from the project plan.",
      "For n equal treads, horizontal run is n times tread depth and top filled height is n times rise. The first section is one rise tall, the second two rises tall, and so on. Their layer multiplier is n × (n + 1) ÷ 2; this is not the volume of a triangular wedge.",
      "The live detail shows these dimensions and the one-flight volume before repetition or allowance. Quantity repeats an entire identical flight. Add another group for a different width, count, tread depth or rise, keeping any separate landing or base slab outside this flight’s volume.",
      "Use an example to restore its tread count, mixed units and material settings. The volume estimator does not select a stair layout or calculate a sloping underside, hollow-core stair or earth-filled profile. Packaged-mix bags use the stated yield and round up once after the flights and allowance combine.",
    ],
    question:
      "How can I check the tread count and total solid stair dimensions?",
    answer:
      "Count every filled tread including the top one. The detail reports n × tread depth as run and n × rise as filled height. Its layer multiplier n × (n + 1) ÷ 2 sums rectangles at one rise, two rises and up to n rises. It applies to solid concrete down to a flat base; separate landings and other underside profiles need different quantities.",
  },
};
