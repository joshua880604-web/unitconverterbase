export const slabGuidance = {
  quantity: {
    title: "From measured slab to concrete order",
    paragraphs: [
      "Measure length and width at the concrete footprint. Enter the specified concrete thickness, excluding gravel or other sub-base layers. For a non-rectangular pad, split the footprint into non-overlapping rectangular sections. Use a separate section when thickness changes.",
      "Measured volume is the geometric amount. Volume allowance adds the percentage you choose once, after the sections combine. A 5% allowance turns 1 yd³ measured into 1.05 yd³ estimated; it does not mean adding 5 inches or 5 bags. There is no universal allowance suitable for every pour.",
      "For bagged mix, use mixed-concrete yield from the exact product label. The 80 lb and 60 lb choices here are documented examples, not a bag-weight conversion. The tool rounds up the combined bag quantity once. For ready-mix, take the adjusted volume to your supplier and check minimum loads, delivery increments and availability separately.",
      "Use Estimate cost with these slabs to carry the original measurements and material settings into the cost tool. It starts without a material price, so your chosen supply format and your own quoted rate determine the budget.",
    ],
    question: "Can I use the same slab measurements to estimate cost?",
    answer:
      "Yes. After completing valid slab measurements and material settings, choose Estimate cost with these slabs. The cost tool carries each slab’s original units, thickness, quantity, allowance and supply format into itemized pricing. Enter your own material and labor quotes there. No market rate is filled automatically.",
  },
  cost: {
    title: "Match the calculator to your quote",
    paragraphs: [
      "Choose Installed quote per area when the quoted square-foot or square-meter rate already includes the concrete and the work being priced. Confirm the quote’s slab thickness and finish. Do not add a material or labor charge already included in that rate; the calculator keeps those lines inactive in installed mode.",
      "Choose Itemized materials + labor when concrete and installation are quoted separately. Match the concrete rate to yd³ or m³ for ready-mix, or use a per-bag price and the label’s mixed-concrete yield for packaged mix. A per-bag price is not a price per pound. Labor and finishing use measured slab area, not the allowance-adjusted concrete volume.",
      "Put delivery, site preparation, reinforcement or other charges in Other quoted costs only if your active rates exclude them. The optional additional tax applies to the entire entered subtotal. Use it only when that matches your quote; it does not look up local tax rules.",
      "If you arrived from the slab quantity tool, the original section measurements and material settings are already filled. Before entering prices you can check measured area, adjusted concrete volume and the whole-bag quantity. The worked quote buttons below load illustrative prices for learning and can be cleared with Reset calculator.",
    ],
    question: "What carries over from the slab quantity calculator?",
    answer:
      "The cost handoff carries up to 20 slab sections with their original dimensions or known areas, thicknesses, units and quantities, plus volume allowance and the selected bag yield or ready-mix format. It selects itemized pricing without filling prices, other costs or tax. Changing display precision on the quantity page does not change the transferred inputs.",
  },
};
