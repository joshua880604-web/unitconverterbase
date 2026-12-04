import { defaultAsphaltSection, defaultAsphaltOptions, type AsphaltSection, type AsphaltOptions } from '../lib/asphalt';
export interface AsphaltTool {
  slug: string; name: string; estimator: 'asphalt'; mode: 'volume';
  primaryKeyword: string; aliases: string[]; description: string; introduction: string;
  steps: string[]; formulas: {label: string; equation: string}[];
  guidance: string[];
  cases: {title: string; context: string; explanation: string; sections: AsphaltSection[]; options: AsphaltOptions}[];
  table: {label: string; section: AsphaltSection}[];
  faqs: {question: string; answer: string}[];
  related: {label: string; url: string}[];
}
export const asphaltTool: AsphaltTool = {
  slug: 'asphalt-calculator', name: 'Asphalt Calculator', estimator: 'asphalt', mode: 'volume',
  primaryKeyword: 'asphalt calculator',
  aliases: ['asphalt tonnage calculator', 'asphalt quantity calculator', 'asphalt driveway calculator', 'how much asphalt do I need', 'calculate asphalt tons', 'hot mix asphalt calculator'],
  description: 'Estimate asphalt tonnage from dimensions or area and compacted thickness. Adjust mix density, combine paving sections, and compare US short tons, metric tonnes and material cost.',
  introduction: 'Calculate the asphalt mix mass for a driveway, parking area or other measured paving section. Enter finished compacted dimensions and the density for that same compacted mix. The tool estimates material quantity; it does not select a pavement design or provide an installed paving quote.',
  steps: [
    'Enter length and width, or choose a known area. Give compacted thickness its own unit. Decimal measurements such as 2.5 inches are supported.',
    'Add non-overlapping sections for different areas or thicknesses. Quantity repeats an identical section. Count each layer once; all sections use the entered mix density.',
    'Replace the illustrative 145 lb/ft³ density with your supplier’s compacted mix density. An optional extra material percentage is applied once to the combined volume and mass.',
    'Read US short tons and metric tonnes. Optionally enter your material-only USD quote in the matching selling unit, then copy the estimate with its assumptions.',
  ],
  formulas: [
    {label: 'Dimensions in feet, thickness in inches', equation: 'volume (ft³) = length (ft) × width (ft) × thickness (in) ÷ 12 × quantity'},
    {label: 'Asphalt mass in US short tons', equation: 'US short tons = volume (ft³) × density (lb/ft³) ÷ 2,000'},
    {label: 'Metric calculation', equation: 'metric tonnes = area (m²) × thickness (m) × density (kg/m³) ÷ 1,000'},
    {label: 'Optional allowance and material quote', equation: 'order mass = measured mass × (1 + allowance ÷ 100); material cost = order mass × matching unit price'},
  ],
  guidance: [
    'Compacted thickness means the finished layer thickness, not the loose thickness directly behind a paver. Use density for the same compacted mix state. Applying a loose-to-compacted multiplier as well as a compacted density can count the same adjustment twice. No compaction multiplier is applied here.',
    'The starting 145 lb/ft³ is an illustrative arithmetic assumption chosen for the examples, not a specified density for your project. Density depends on the mix and its compaction. Ask the producer for the applicable value and basis. Switching density units carries the full value; entering a different density changes mass without changing geometric volume.',
    'For multiple lifts, use one section per layer or enter the total finished thickness when the density is the same. Use separate calculations if the mix density differs between layers. Split an irregular area into measured, non-overlapping parts or enter a measured total area.',
    'An extra material allowance is a purchasing assumption you choose, not a recommendation. The result shows measured mass and extra mass separately. Confirm truck sizes, minimum orders, plant availability and billing increments with the supplier; this tool does not round an order up to whole truckloads.',
    'This is a hot-mix quantity estimate. Reclaimed asphalt millings, loose stockpiles and removal quantities need their own density and measurement basis. It excludes base aggregate, excavation, preparation, labor, equipment, delivery, tax and disposal. Pavement thickness must come from the project requirements or a qualified designer.',
  ],
  cases: [
    {title: 'A 40 ft × 12 ft paving section, 3 inches thick', context: 'Use 480 ft² of measured area, 3 inches of compacted thickness and an illustrative density of 145 lb/ft³. No allowance or price is entered.', sections: [{...defaultAsphaltSection}], options: {...defaultAsphaltOptions}, explanation: '40 × 12 × 3 ÷ 12 = 120 ft³. At the entered density this is 17,400 lb ÷ 2,000 = 8.7 US short tons, or about 7.892507 metric tonnes. The thickness and density illustrate a calculation, not a paving specification.'},
    {title: 'Two metric areas with an explicit material allowance', context: 'Combine 100 m² at 50 mm with 40 m² at 75 mm. Use an illustrative 2,400 kg/m³, 5% extra material and an illustrative $90 per metric tonne.', sections: [{mode:'area-depth',area:100,areaUnit:'m2',depth:50,depthUnit:'mm',quantity:1},{mode:'area-depth',area:40,areaUnit:'m2',depth:75,depthUnit:'mm',quantity:1}], options: {density:2400,densityUnit:'kg-m3',allowancePercent:5,unitPrice:90,priceBasis:'tonne'}, explanation: 'The sections total 8 m³ before allowance and 8.4 m³ after it. Measured mass is 19.2 metric tonnes; the extra 0.96 tonnes gives 20.16 tonnes. The entered quote gives $1,814.40 for asphalt material only. Neither density nor price is a market quote.'},
  ],
  table: [1,2,3,4,6].map(depth => ({label:`1,000 ft² × ${depth} in`, section:{mode:'area-depth',area:1000,areaUnit:'ft2',depth,depthUnit:'inch',quantity:1}})),
  faqs: [
    {question:'How do I calculate how many tons of asphalt I need?',answer:'Multiply measured area by compacted thickness in matching length units to get volume. Multiply by compacted mix density to get mass. With feet, inches and lb/ft³, US short tons = area in ft² × thickness in inches ÷ 12 × density ÷ 2,000. Add any chosen extra material percentage once.'},
    {question:'How much area does one US short ton of asphalt cover?',answer:'Coverage depends on thickness and density. Area in ft² = 2,000 ÷ density in lb/ft³ × 12 ÷ thickness in inches. At an illustrative 145 lb/ft³ and 3 inches, one US short ton covers about 55.17 ft² before any allowance. This is arithmetic, not a thickness recommendation.'},
    {question:'Is an asphalt ton the same as a metric tonne?',answer:'No. A US short ton is exactly 2,000 lb, or 907.18474 kg. A metric tonne is exactly 1,000 kg. One US short ton is 0.90718474 metric tonnes. Match the quote selector to your supplier’s selling unit before calculating cost.'},
    {question:'What density should I use for asphalt?',answer:'Use the producer’s density for the specified mix and compaction basis. The starting 145 lb/ft³ is an illustrative assumption, not a universal asphalt density. It is editable in lb/ft³, kg/m³ or US short tons/yd³. A finished compacted volume needs a compatible compacted density.'},
    {question:'Does this estimate include compaction or waste?',answer:'It uses entered compacted thickness and density directly and applies no additional compaction factor. The optional extra material allowance starts at 0% and increases the combined volume and mass once. The result separates the measured quantity from this chosen extra amount.'},
    {question:'Can I use it for an asphalt driveway or several paving layers?',answer:'Yes, for material quantity from measured dimensions and a specified compacted thickness. Add separate non-overlapping sections or layers and count each only once. All sections share one density; calculate separately for different mixes. This tool does not decide driveway thickness, base design or structural suitability.'},
    {question:'Does the asphalt cost include installation?',answer:'No. Cost uses only your entered material price per US short ton or metric tonne, applied to the full mass including any selected allowance. A blank price means not quoted. Labor, equipment, base, preparation, delivery, tax and other charges must be obtained separately.'},
  ],
  related: [{label:'Asphalt Millings Calculator (reclaimed material)',url:'/construction/asphalt-millings-calculator/'},{label:'Square Footage Calculator',url:'/construction/square-footage-calculator/'},{label:'Cubic Yard Calculator',url:'/construction/cubic-yard-calculator/'},{label:'Gravel Calculator',url:'/construction/gravel-calculator/'},{label:'Cubic Feet to Cubic Yards',url:'/volume/cubic-feet-to-cubic-yards/'}],
};
