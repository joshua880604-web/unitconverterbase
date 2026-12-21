import type { MillingsInput, MillingsOptions } from '../lib/millings';
export interface MillingsExample {
  title: string; context: string; explanation: string;
  input: MillingsInput; options: MillingsOptions;
}
export interface MillingsTool {
  slug: string; name: string; estimator: 'millings'; mode: 'volume';
  primaryKeyword: string; aliases: string[]; description: string; introduction: string;
  steps: string[]; formulas: {label: string; equation: string}[];
  guidance: {title: string; text: string}[];
  cases: MillingsExample[];
  faqs: {question: string; answer: string}[];
  related: {label: string; url: string}[];
}
// Deliberately hypothetical arithmetic inputs; no universal millings density is asserted.
export const millingsExampleOptions: MillingsOptions = {
  density: 1.4, densityUnit: 'short-ton-yd3', basis: 'loose', allowancePercent: 0, priceBasis: 'short-ton',
};
export const millingsCoverageTable = [1,2,3,4,6];
export const millingsTool: MillingsTool = {
  slug: 'asphalt-millings-calculator', name: 'Asphalt Millings Calculator', estimator: 'millings', mode: 'volume',
  primaryKeyword: 'asphalt millings calculator',
  aliases: ['asphalt milling calculator','millings calculator','crushed asphalt calculator','recycled asphalt calculator','calculate asphalt millings','milled asphalt calculator','crushed asphalt driveway calculator','recycled asphalt driveway calculator','asphalt millings calculator square feet','how much asphalt millings do i need','asphalt millings tons per cubic yard','asphalt millings weight per cubic yard','asphalt millings coverage','recycled asphalt cost calculator'],
  description: 'Estimate asphalt millings coverage or convert cubic yards to tons. Use a density that matches your loose or compacted material.',
  introduction: 'Estimate reclaimed asphalt millings for a measured area, convert an existing material volume or weight, or find how much area an available load can cover. Recycled and crushed asphalt are related supplier descriptions; confirm the actual product and density rather than assuming every recycled material behaves the same way.',
  steps: [
    'Choose the task: dimensions or area to quantity, volume and weight, or weight to coverage. Use multiple non-overlapping sections for different sizes or thicknesses in quantity mode.',
    'Choose loose or compacted measurements, then enter the density for that same material state. Density starts blank. Ask your supplier for the applicable density, including its moisture and compaction basis.',
    'Enter thickness in its own unit where needed. For 3 inches use 3 with Inches selected, not 0.25 inches. Use the thickness specified for your project; this tool does not choose it.',
    'Optionally enter an extra material allowance and a matching USD material quote. Quantity mode adds the allowance; coverage mode reserves it from the fixed available load. Read, adjust display precision or copy the estimate.',
  ],
  formulas: [
    {label:'Measured volume',equation:'volume = area × layer thickness; rectangular area = length × width'},
    {label:'Convert volume and weight',equation:'mass = volume × matching bulk density; volume = mass ÷ density'},
    {label:'Coverage from available material',equation:'usable mass = available mass ÷ (1 + allowance ÷ 100); area = usable mass ÷ density ÷ thickness'},
    {label:'Order quantity and material-only quote',equation:'order mass = measured mass × (1 + allowance ÷ 100); material cost = quoted quantity × entered unit price'},
  ],
  guidance: [
    {title:'What are asphalt millings?',text:'Asphalt millings are reclaimed particles produced when an asphalt pavement is milled. Suppliers may describe related processed materials as recycled, crushed or milled asphalt. Check the product specification: this tool concerns granular material quantities, not every process that incorporates reclaimed asphalt into a new hot mix.'},
    {title:'Choose a density for the same material state',text:'A loose stockpile volume and a finished compacted layer volume can differ for the same mass. For a loose load, use loose bulk density. For a finished layer, ask the supplier how many tons of these millings make one cubic yard at the specified compaction. If that figure already includes compaction, adding the same adjustment again will overstate the order. The selected basis records that assumption; it does not apply a compaction multiplier. Changing the basis clears density so the previous value is not silently reused.'},
    {title:'A cubic yard has no fixed tonnage',text:'A cubic yard is a volume, while a ton is mass. Their relationship depends on the entered bulk density. The examples below use a hypothetical 1.4 US short tons/yd³ solely to demonstrate arithmetic. It is not a default or a specification for your supplier’s millings, and no hot-mix density is carried into this calculator.'},
    {title:'Allowance has a different role in coverage mode',text:'For a planned area or known net quantity, the allowance increases the order once. For an available load, it cannot create more material: usable quantity is divided by 1 plus the allowance fraction before calculating coverage. For example, a 10% allowance means total material = net requirement × 1.10; it is not the same convention as discarding 10% of the total.'},
    {title:'Combine dimensions without double counting',text:'Split irregular outlines into non-overlapping measured parts or enter an already measured area. Quantity repeats a whole section. All sections share one density and state; use separate estimates for different materials. Do not enter a loose thickness with a compacted density, count overlapping sections twice or add the same layer more than once.'},
    {title:'Interpret quotes and measurements together',text:'Choose per US short ton, metric tonne, cubic yard or cubic meter to match the supplier’s material quote. A volume quote uses the selected state; a delivered loose-volume quote must not be applied directly to a compacted volume. Coverage-mode cost prices the entire entered load, including the reserved material. Blank price means not quoted, while zero is an explicit zero price.'},
    {title:'What this estimate leaves to the project',text:'The calculator does not recommend a structural thickness, predict hardening or sealing behavior, set a local price, or round to a supplier’s truckload or minimum order. Installation, base preparation, equipment, delivery, taxes and disposal are excluded. Existing pavement removal and milling-service costs are separate tasks. For new hot-mix quantity, use the related Asphalt Calculator.'},
  ],
  cases: [
    {title:'A 12 ft × 10 ft layer at 4 inches',context:'Illustrative loose measurements: 12 feet by 10 feet, 4 inches thick, with hypothetical density 1.4 US short tons/yd³ and no allowance.',input:{mode:'dimensions',sections:[{mode:'dimensions',length:12,width:10,unit:'ft',depth:4,depthUnit:'inch',quantity:1}]},options:{...millingsExampleOptions},explanation:'120 ft² × 4/12 ft = 40 ft³ = 1.481481… yd³. Multiplying by the example density gives 2.074074… US short tons. This is a loose-layer arithmetic example, not a recommended finished thickness.'},
    {title:'Ten cubic yards, 10% extra and an entered quote',context:'Treat 10 yd³ as the net loose volume. Enter hypothetical density 1.4 US short tons/yd³, 10% extra material and an illustrative $25 per US short ton.',input:{mode:'quantity',quantity:10,unit:'yd3'},options:{...millingsExampleOptions,allowancePercent:10,unitPrice:25},explanation:'The net amount is 14 US short tons. Adding 10% once gives 11 yd³ and 15.4 US short tons. At the entered example quote, material-only cost is $385.00. The density and price illustrate arithmetic, not a market rate.'},
    {title:'Coverage from an available seven-short-ton load',context:'Use 7 US short tons, the same hypothetical loose density of 1.4 US short tons/yd³, a 3-inch loose layer and no reserve.',input:{mode:'coverage',mass:7,massUnit:'short-ton',depth:3,depthUnit:'inch'},options:{...millingsExampleOptions},explanation:'7 ÷ 1.4 = 5 yd³, or 135 ft³. Dividing by 3/12 ft gives 540 ft² of loose-layer coverage. With a 10% allowance instead, usable volume is 5/1.10 yd³ and coverage falls to about 490.909091 ft². No conversion to compacted coverage is inferred.'},
  ],
  faqs: [
    {question:'How much asphalt millings do I need for my measured area?',answer:'Multiply area by thickness in matching length units to get volume, then multiply by density for that same loose or compacted state. Add separate non-overlapping sections if their dimensions differ. An optional allowance increases the combined order once. There is no universal number of tons for every driveway.'},
    {question:'How much does a yard of asphalt millings weigh?',answer:'One cubic yard weighs the bulk density expressed in matching mass-per-cubic-yard units. At the hypothetical example density of 1.4 US short tons/yd³, one cubic yard weighs 1.4 US short tons or 2,800 lb. Replace this assumption with your supplier’s value; it is not a fixed material conversion.'},
    {question:'How many cubic yards are in a US short ton of asphalt millings?',answer:'Divide one US short ton by density in US short tons/yd³. At an illustrative 1.4 US short tons/yd³, the result is about 0.714286 yd³. A different density or loose/compacted basis changes the volume. One US short ton is exactly 2,000 lb; one metric tonne is 1,000 kg.'},
    {question:'How much does a ton of asphalt millings cover?',answer:'Select the actual mass unit, enter matching material density and thickness, and use coverage mode. At the hypothetical loose density 1.4 US short tons/yd³ and a 3-inch loose layer, one US short ton covers about 77.142857 ft² without reserve. These assumptions are not a density or thickness recommendation.'},
    {question:'Can this tool calculate recycled or crushed asphalt quantities?',answer:'Yes, when your supplier identifies the product and provides a suitable density for its measurement state. Related names do not guarantee identical gradation, moisture or bulk density. This is a reclaimed granular material estimate; the separate Asphalt Calculator addresses new hot-mix quantities.'},
    {question:'Which density and measurement basis should I enter for millings?',answer:'Use supplier or project data for the same loose or compacted material state as the volume and thickness. Density is required and starts blank. The loose/compacted selector records the basis rather than calculating a compaction factor. Changing that selector clears density; changing only density units carries the same numerical measurement into the new unit.'},
    {question:'Does the millings allowance increase coverage from an available load?',answer:'No. In coverage mode the available load stays fixed. The calculator divides it by 1 plus the allowance percentage before computing usable volume and area. In quantity modes it multiplies the net requirement by that same factor to estimate an order. The reserve is shown separately.'},
    {question:'Does the millings quote include installation or delivery?',answer:'No. It uses your entered material quote and selected selling unit. In quantity modes it prices the quantity including allowance; in coverage mode it prices the entire entered load. Labor, preparation, equipment, delivery, taxes, disposal, minimum charges and supplier billing increments are excluded.'},
    {question:'Does display precision change my millings quantity or material cost?',answer:'No. Calculation and quote multiplication use full numeric values. The decimal-place control rounds displayed quantities; currency display uses cents. Copied results include your active measurements, material density and basis, allowance and quote assumptions.'},
    {question:'Does this estimate removed asphalt or choose a paving thickness?',answer:'No. It estimates the amount or coverage of a supplied millings material using entered measurements. Pavement removal, milling-service costs and structural thickness selection require different project information. Enter your specified thickness and a density that matches its measurement state.'},
  ],
  related: [{label:'Asphalt Calculator (hot mix)',url:'/construction/asphalt-calculator/'},{label:'Gravel Calculator',url:'/construction/gravel-calculator/'},{label:'Cubic Yard Calculator',url:'/construction/cubic-yard-calculator/'},{label:'Square Footage Calculator',url:'/construction/square-footage-calculator/'}],
};
