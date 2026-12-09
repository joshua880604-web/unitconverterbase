export const conversionGuidance = {
  fahrenheitReadings: {
    title: "Read the Fahrenheit value before choosing Celsius precision",
    paragraphs: [
      "Subtract 32 first, then multiply by 5/9. For 80 °F, the intermediate difference is 48 and the result is approximately 26.666667 °C. A weather reading, an oven setting and a measured body temperature can use the same unit formula while describing different records.",
      "Use the original reading rather than a previously rounded Celsius label. A 350 °F setting is approximately 176.666667 °C; rounding the display to 177 does not change the value used by Swap. Selecting an actual oven setting or adjusting for fan operation is separate from converting the stated temperature.",
      "Enter decimal numbers in the main calculator or list. Unit labels, thermometer menu instructions and program code are different inputs. The list and CSV use the selected unit pair and display precision; lower-than-absolute-zero readings are rejected before rounding. Case and reference buttons restore Fahrenheit → Celsius while retaining your precision and list text.",
    ],
  },
  celsiusKelvinReadings: {
    title: "Keep absolute Kelvin readings for scientific calculations",
    paragraphs: [
      "Add exactly 273.15 to a Celsius reading. For 25 °C, this gives 298.15 K. The Kelvin symbol is K without a degree sign. A negative Celsius reading such as −40 °C still represents a positive Kelvin reading, 233.15 K.",
      "The offset is 273.15 rather than 273. A classroom approximation differs by 0.15 degree. Display rounding is a separate step: a whole-Kelvin label of 298 is not the full 298.15 K record, and entering that rounded label as a new reading changes the implied Celsius value.",
      "Use the full absolute readings when a scientific formula requires Kelvin. Convert each endpoint before finding a temperature difference; adding 273.15 to a difference would change the quantity. Lists contain separate readings and CSV uses displayed precision, so retain sufficient digits before later arithmetic. Reference buttons restore Celsius → Kelvin and retain list text.",
    ],
  },
  kelvinCelsiusReadings: {
    title: "Retain Kelvin decimals and the sign of the Celsius reading",
    paragraphs: [
      "Subtract exactly 273.15 from the Kelvin reading. For 300 K, the Celsius result is 26.85 °C. Zero kelvin is the absolute-zero boundary and converts to −273.15 °C; negative absolute Kelvin readings are rejected.",
      "Kelvin readings below 273.15 K become negative Celsius readings. This does not make the Kelvin input invalid: 77 K is −196.15 °C. Keep the result's negative sign and retain the original instrument reading rather than replacing it with a rounded display.",
      "The 273 K and 273.15 K references below are different inputs. Lists apply the same selected unit pair to all numeric rows, and a negative Kelvin source row withholds the full set until corrected. Case and reference buttons restore Kelvin → Celsius and preserve precision and list text; a temperature change is explained separately from an absolute reading.",
    ],
  },
  millilitersFluid: {
    title: "Choose the fluid-ounce system for the same measured volume",
    paragraphs: [
      "Divide mL by exactly 29.5735295625 for US fluid ounces, or by exactly 28.4130625 for Imperial fluid ounces. The Imperial unit is smaller, so the same mL volume has a larger Imperial fluid-ounce count. For 250 mL, the results are approximately 8.453506 US fl oz and 8.79877 Imp fl oz.",
      "Use the definition printed on the label or specified in the record. The calculator starts with US fluid ounces and separately offers Imperial fluid ounces. A plain ounce of weight belongs to a mass calculation; volume-to-mass conversion also needs the substance's density. Do not assume every liquid has the density of water.",
      "A measured fill volume and a container's nominal capacity are different records. Converting the label does not measure the current contents or infer free space. Retain the original mL value through later calculations, then choose final precision for the measuring vessel or record. Reference buttons restore mL → US fl oz and retain your precision and list text.",
    ],
  },
  fluidMilliliters: {
    title: "Keep the fluid-ounce definition with each source record",
    paragraphs: [
      "Multiply US fluid ounces by exactly 29.5735295625 for mL. For Imperial fluid ounces, use 28.4130625 instead. A number such as 16 therefore represents 473.176473 mL in US fluid ounces or 454.609 mL in Imperial fluid ounces. The number alone cannot identify its original system.",
      "A decimal is part of one fluid ounce: 1.5 US fl oz equals 44.36029434375 mL. Enter plain numeric volumes, not a label string such as 1½ fl oz. A weight-ounce value describes mass and cannot be entered as fluid ounces merely because both labels include oz; density is needed to relate mass to volume.",
      "A rounded metric label can differ from the exact conversion. Twelve US fl oz is 354.88235475 mL, while a new record of 355 mL represents a slightly different volume. Swap retains the unrounded value. Each list row is independent; CSV contains the selected display precision, so keep enough digits before later arithmetic or use the original measurement.",
    ],
  },
  feetMeters: {
    title: "Use decimal feet or the original feet-and-inches parts",
    paragraphs: [
      "One international foot is exactly 0.3048 m. Multiply a decimal-foot value by that factor once. For feet and inches, use whole feet plus inches divided by 12; 5 ft 10 in is 5 + 10/12 decimal feet, or exactly 1.778 m. The separate input fields retain the original parts without requiring a shortened decimal-foot entry.",
      "A decimal digit after feet is a fraction of a foot, not an inch digit. A 5.5 ft length is 5 ft 6 in, whereas 5 ft 5 in is 1.651 m. The guide below loads both records into the appropriate fields. A recorded clearance, room side and height are all lengths; keep the original measured dimension and conditions when comparing them.",
      "Convert lengths before any separate area or volume calculation. A feet value alone cannot determine square meters or cubic meters. Lists use decimal-foot values independently of the main compound input; keep the full result through any later arithmetic and choose final precision to match the source record. Historical survey-foot records require confirming the original unit definition.",
    ],
  },
  metersFeet: {
    title: "Distinguish decimal feet from remaining inches",
    paragraphs: [
      "Divide meters by exactly 0.3048 for international feet. A 1.75 m record is approximately 5.74147 decimal feet. In the compound format this is approximately 5 ft 8.897638 in: multiply only the fractional foot by 12. The original meter record stays separate from its rounded display.",
      "At zero decimal places, the Decimal feet display rounds whole feet, while Feet + inches rounds only the remaining inches and carries 12 inches into the next foot. A rounded height label entered as a new measurement can therefore give a different meter value. Swap uses the unrounded length rather than the displayed label.",
      "Use the actual measured dimension: a wall length, body height and travel distance remain different records even though their unit factor is identical. Converting one room side does not give floor area. The list and CSV use single-unit decimal feet, independently of the main result format; keep sufficient precision before using those exported values in another calculation.",
    ],
  },
  inchCentimeters: {
    title: "Record the inch length before choosing final centimeter precision",
    paragraphs: [
      "Multiply inches by exactly 2.54 to obtain centimeters. A mixed inch number includes its whole part: 5½ inches is 5.5 inches, or 13.97 cm. Writing 5.05 instead would describe a different length. The fraction references below load the correct decimal source values without asking you to type a slash expression.",
      "A screen's advertised inch size commonly describes its diagonal. A 24-inch diagonal is 60.96 cm, but width and height also depend on aspect ratio; the surrounding product dimensions can include a frame and stand. Use actual manufacturer dimensions when checking physical clearance. The converter changes the stated length unit, not which dimension was measured.",
      "A technical dimension and its tolerance both use the length factor. Keep their original precision until checking the converted limits, then round appropriately for the record. Case and reference buttons restore Inches → Centimeters and retain current precision and list text. For millimeter specifications, use the linked Inches to mm page rather than relabeling a centimeter result.",
    ],
  },
  gramOunces: {
    title: "Keep the gram record and read total avoirdupois ounces",
    paragraphs: [
      "Divide grams by exactly 28.349523125 for avoirdupois weight ounces. A 100 g record is approximately 3.527396 oz; the same factor applies to any material measured by mass. An ounce of volume requires a different calculation using density, and a troy ounce is a different mass unit.",
      "The result is total decimal ounces. A 500 g mass is approximately 17.636981 oz, rather than 17 pounds and 0.636981 ounces. To display whole pounds and remaining ounces, use the linked Grams to Pounds result format. The two representations describe the same mass when their full values are retained.",
      "Keep a recipe ingredient's original gram mass through scaling, then round once for the scale's resolution. For a package, preserve whether the source is net contents or gross parcel mass. A rounded ounce display does not replace the original mass or determine a carrier's billing rule. Each list row is independent and CSV contains displayed rounded values, so select sufficient precision before later arithmetic.",
    ],
  },
  decimalInches: {
    title: "Preserve the original dimension and its tolerance",
    paragraphs: [
      "Multiply an inch length by exactly 25.4 to obtain millimeters. The main input parses fractions directly: ⅜ inch is 3 ÷ 8 = 0.375 inch, or exactly 9.525 mm. A mixed number such as 1¼ inches is 1.25 inches, not 0.25 inches or 1.4 inches. Lists still use decimal numbers.",
      "A drawing's nominal dimension, its stated tolerance and a measured part size are different records. Convert a tolerance using the same length factor as the nominal dimension. The worked interval below shows both permitted endpoints; the numeric converter and list do not interpret a ± expression or decide whether a part meets a specification.",
      "Keep the full converted value until final rounding. A nearby whole-millimeter or nominal hardware size is not automatically interchangeable with an inch specification. Reference and case buttons restore Inches → Millimeters and retain current precision and list text; list rows stay separate instead of becoming a combined dimension.",
    ],
  },
  weightOunces: {
    title: "Confirm the ounce type and the mass being recorded",
    paragraphs: [
      "Multiply avoirdupois ounces by exactly 28.349523125 for grams. This is the weight ounce used by the Ounces selector: 8 oz equals 226.796185 g and 16 oz equals one avoirdupois pound, or 453.59237 g. A decimal such as 1.5 oz means one and a half ounces.",
      "A fluid ounce is a volume unit. Its conversion to grams also requires the substance's density and the correct US or Imperial volume definition. A troy ounce is a different mass unit, exactly 31.1034768 g, and should not be entered into this page as an avoirdupois ounce. The definition table below keeps these distinctions explicit.",
      "A recipe's ingredient mass, a product's net contents and a gross parcel mass can describe different quantities. Preserve the intended basis when converting or comparing records. For a pounds-and-ounces package, combine pounds × 16 plus ounces, or use the linked tool's separate fields. Lists take decimal ounce masses only; CSV retains the selected display precision, so keep enough digits for any later calculation.",
    ],
  },
  kilopascals: {
    title: "Keep the kPa unit and pressure reference with the reading",
    paragraphs: [
      "A kilopascal is exactly 1,000 Pa. Divide a kPa value by approximately 6.89475729317 to express it in psi; the calculator uses the full stored factor. A 220 kPa reading is approximately 31.908302 psi. Confusing Pa with kPa introduces a factor of 1,000 before the conversion begins.",
      "The unit does not identify the pressure reference. A label such as kPa(g) is relative to ambient pressure; kPa(a) is relative to an absolute vacuum. Converting kPa(g) to psi gives a gauge reading, not psia. A differential reading keeps its pressure-difference meaning and uses the same multiplicative unit factor.",
      "Zero gauge pressure remains zero gauge pressure in psi. A signed gauge reading or pressure difference retains its sign; a negative absolute pressure would be physically invalid. Retain the reference, measurement conditions and instrument resolution with each record. Reference buttons restore kPa → psi and keep precision and list text. The fixed atmospheric example below explains a change of reference separately from changing units.",
    ],
  },
  psiKilopascals: {
    title: "Convert the psi reading without changing its reference",
    paragraphs: [
      "Multiply psi by approximately 6.89475729317 for kPa. The calculator uses the full stored factor: 32 psi is approximately 220.632233 kPa, while 35 psi is approximately 241.316505 kPa. Choose final display precision to match the instrument or record; extra decimal places do not improve measurement resolution.",
      "Psig means gauge pressure relative to ambient; psia means absolute pressure relative to a vacuum. A value of 32 psig therefore converts to approximately 220.632233 kPa(g), while 32 psia converts to the same numerical kPa value with an absolute reference. These records describe different physical pressures. Changing their unit does not add atmospheric pressure.",
      "A drop of 10 psi has a magnitude of approximately 68.947573 kPa. A signed change of −10 psi converts to approximately −68.947573 kPa; compare or subtract readings only when their references and units agree. Lists convert separate numeric records without calculating a drop or recording their reference labels. A converted tire or equipment value alone does not determine an appropriate operating setting; keep the manufacturer's stated conditions.",
    ],
  },
  heightCentimeters: {
    title: "Keep the centimeter record separate from its rounded display",
    paragraphs: [
      "Divide centimeters by exactly 2.54 to obtain total inches, then separate whole groups of 12 inches into feet. For 190.5 cm, 75 total inches becomes 6 ft 3 in. This combined result is different notation from 6.25 decimal feet, even though both describe the same length.",
      "Decimal places applies to the remaining inch amount. A rounded remainder of 12 inches is carried into the next whole foot. Extra display digits retain more conversion detail but do not make the original measurement more accurate. Swap uses the input height before display rounding.",
      "Use the same measurement basis when comparing records: a height measured with shoes and a barefoot record can differ before any unit conversion. Reference and case buttons load the original measurement and restore this page's direction, retaining your precision. The format guide below illustrates how a rounded label differs from a fresh measurement.",
    ],
  },
  heightFeet: {
    title: "Enter whole feet and decimal inches in separate fields",
    paragraphs: [
      "The Feet field holds a whole number and the Inches field holds the remaining inches. For 5 ft 6½ in, use 5 and 6.5. A label written with foot and inch marks, such as 5′ 6″, describes the same two parts; enter their numeric values in the separate fields.",
      "Decimal feet uses a base of one foot rather than one inch. To interpret 5.5 decimal feet, multiply the fractional 0.5 by 12 to get 6 inches. Entering 5 feet and 5 inches would describe 165.1 cm instead of 167.64 cm. The reference cards load these two cases with the correct field values.",
      "Use 0 for an unused part. Inches of 12 or more are included in the total; 5 ft 15 in equals 190.5 cm and normalizes to 6 ft 3 in when swapped. Choose centimeter precision appropriate to the source record, and retain the original measurement when comparing forms or scale readings.",
    ],
  },
  gramsToPounds: {
    title: "Read decimal pounds and keep the original mass basis",
    paragraphs: [
      "Divide grams by exactly 453.59237 for international avoirdupois pounds. A 100 g portion is approximately 0.220462 lb, and a 500 g package is approximately 1.102311 lb. Decimal pounds expresses a single number; choose Pounds + ounces for whole pounds and remaining weight ounces. A fractional 0.5 lb means 8 ounces, not 5 ounces.",
      "Compare matching measurements when checking a package limit. Net contents and packed mass can differ because packaging adds mass. A 500 g packed parcel is heavier than a 1 lb limit even if a whole-pound display rounds its converted reading to 1 lb. Compare the full value before applying a carrier's separate rounding or billing rule.",
      "For a recipe, convert each ingredient's stated mass separately. Gram-to-pound conversion uses the same factor for flour, sugar or any other material. Cups and fluid ounces describe volume and need ingredient-specific information to relate them to mass. The list preserves separate records and CSV contains the displayed precision, so choose enough decimal places for later arithmetic.",
    ],
  },
  poundsToGrams: {
    title: "Prepare fractional pounds for a gram scale",
    paragraphs: [
      "Multiply decimal pounds by exactly 453.59237. A quarter pound is 0.25 lb, or 113.3980925 g. The fractional-pound cards below load common decimal values directly into the calculator; entering a slash expression such as 1/4 is not supported by the number fields or list.",
      "A label with pounds and ounces needs a base of 16: 1 lb 8 oz is 1 + 8 ÷ 16 = 1.5 lb, giving 680.388555 g. Choose Pounds + ounces to enter the parts directly. Writing 1.8 decimal pounds would describe a different mass. List rows still use one decimal-pound value each, independently of the main input mode.",
      "Choose final display precision to match the scale you will use. Half a pound is exactly 226.796185 g, while a whole-gram display shows 227 g. That rounded display does not alter the mass definition or improve a scale's resolution. Keep recipe portions separate from product net contents or packed shipping mass, and retain sufficient CSV precision if another calculation follows.",
    ],
  },
  kilometers: {
    title: "Use measured route distances and keep full precision",
    paragraphs: [
      "Use the distance measured along your running route or road itinerary. Converting its units does not replace that measurement with a straight-line distance or recalculate a route. A 5 km record is approximately 3.106856 international statute miles regardless of the route's shape.",
      "For several distance records, paste one kilometer value per line in Convert a list. The sample includes 5 km, 10 km, 21.0975 km and 42.195 km. These are separate records, not legs of one journey. Swapping units converts the valid list to the new source unit using full values; selecting a unit directly keeps the numbers you entered.",
      "A shortened multiplier such as 0.62 gives only an estimate: 100 km would become 62 miles instead of approximately 62.137119 miles. Keep the full factor for distance records, then choose display precision for the original measurement. Copy CSV exports those displayed rounded results, so choose sufficient decimal places before using the file for later arithmetic.",
    ],
  },
  miles: {
    title: "Keep the mile definition and the source reading with each record",
    paragraphs: [
      "The Miles option means international statute miles, with exactly 1.609344 kilometers per mile. A marine or aviation record marked nautical miles uses a different definition, 1.852 kilometers per nautical mile. Check the source label before entering the number; the calculator cannot infer which mile definition the record intended.",
      "A rounded distance label remains the value you enter. For example, 26.2 miles converts to 42.1648128 km rather than 42.195 km. Choose enough decimal places to preserve the distinction, while remembering that extra display digits do not make an odometer reading or route label more accurate.",
      "Use Convert a list for separate walking, driving or training records in miles. It does not add legs together or estimate a journey's time. The main input and list remain independent, so loading a walking or itinerary example changes the single input without replacing your list. CSV unit headers follow the selected unit pair and its displayed precision.",
    ],
  },
  lbs: {
    title: "Use the full pound definition and keep the original measurement",
    paragraphs: [
      "The international avoirdupois pound is exactly 0.45359237 kg. Multiply the pound value by that factor once. A 150 lb record therefore represents 68.0388555 kg, and 12 lb represents 5.44310844 kg. The factor applies to mass independently of the material being weighed.",
      "A mixed pounds-and-ounces record needs a base of 16. Ten pounds and eight ounces make 10.5 decimal pounds. Choose the separate fields when both units are written on your record; use decimal pounds for each list row. The main input and the list are independent, so an invalid single reading does not change a valid list.",
      "Convert the measured mass before applying a carrier’s billing rule, package increment or form-specific rounding. For a stated limit, compare the unrounded values. Keeping additional display digits helps later arithmetic but cannot make the original scale more accurate. The list converts records individually and does not calculate a shipment total or any health assessment.",
    ],
  },
  cm: {
    title: "Use the inch result for the measurement you actually have",
    paragraphs: [
      "The centimeter-to-inch definition is exact: divide by 2.54. A shortened multiplier such as 0.39 is useful for a rough mental estimate but can lose enough length to affect a close fit. Keep the original centimeter measurement when comparing it with a specification.",
      "The result is decimal inches. The digits after the point are fractions of an inch, not separate inch marks: 15.75 inches is 15¾ inches. A decimal-place setting is not a ruler fraction setting. Choose any fractional rounding separately according to the precision your task needs.",
      "Convert each product dimension separately. A screen diagonal does not determine its width or height without its aspect ratio, and converting one edge does not convert an area or volume. Use Convert a list to handle several recorded lengths with the same unit pair.",
    ],
  },
  kg: {
    title: "Read decimal pounds and compare limits carefully",
    paragraphs: [
      "This tool uses avoirdupois pounds of mass: one pound is exactly 0.45359237 kg. The shortcut kg × 2.2 is approximate. Use the full conversion when checking a limit or comparing records, then choose an appropriate final display precision.",
      "Decimal pounds are not pounds followed by ounces. For example, 10.5 lb means 10 lb 8 oz because the fractional 0.5 pound is multiplied by 16. It does not mean 10 lb 5 oz. Choose Pounds + ounces to see both parts. Decimal places rounds the remaining ounces and carries a rounded 16 oz into the next whole pound, without changing the original kilogram value.",
      "A converted reading and a carrier’s permitted limit are separate facts. A 23 kg reading is about 50.7063 lb and is above 50 lb; rounding it for display does not change that comparison. Use the stated limit and weighing procedure for your actual booking. For several readings, the list converts each entry independently and does not add their weights.",
    ],
  },
  mm: {
    title: "Keep the precision needed for a small dimension",
    paragraphs: [
      "One international inch is exactly 25.4 mm, so millimeters are divided by 25.4. Use the full factor when checking a drawing. A shortened multiplier is an approximation, even when its rounded result looks close.",
      "Decimal places controls the displayed inch value, not the original measurement. A 0.01 mm difference is approximately 0.000394 in; a short display can hide that difference. Retain enough digits for the comparison, then follow the specified tolerance. Extra decimal places do not make the measured part more accurate.",
      "A nearby fractional-inch size is not automatically an interchangeable part. For example, ¼ inch is 6.35 mm, which differs from 6 mm by 0.35 mm. Choose Fractional inches to round on a selected ruler grid and see the signed millimeter difference. Deciding whether a part fits still requires the allowed tolerance. Lists and CSV keep decimal results for separate recorded dimensions.",
    ],
  },
  temperature: {
    title: "Convert temperature readings with the correct offset",
    paragraphs: [
      "For an absolute Celsius reading, multiply by 1.8 and add 32. The conversion pairs 0 °C with 32 °F, 100 °C with 212 °F, and -40 °C with -40 °F. The offset is essential: multiplying a reading by 1.8 alone changes its meaning.",
      "A temperature difference is a different quantity. An increase of 10 Celsius degrees is an increase of 18 Fahrenheit degrees, without adding 32. Both the main converter and the list on this page handle absolute readings, not differences or rates of temperature change.",
      "Negative Celsius readings are supported, but absolute temperatures below -273.15 °C, -459.67 °F or 0 K are rejected before rounding. Those three boundary values describe absolute zero. Changing units or display precision does not relax the limit. For weather or oven readings, humidity, wind effects, calibration and fan adjustments are separate from the unit conversion.",
    ],
  },
  liters: {
    title: "Choose the gallon definition before reading the result",
    paragraphs: [
      "For US liquid gallons, divide the liter volume by exactly 3.785411784. For Imperial gallons, divide it by exactly 4.54609. The larger Imperial unit gives a smaller gallon count for the same liquid volume. For example, 20 L is approximately 5.283441 US gal or 4.399385 Imp gal.",
      "The calculator defaults to US liquid gallons. Check the specification rather than inferring the unit from the word gallon alone. US dry gallons are a separate unit and are not offered here. The list uses one selected unit pair for every row, so convert records from different gallon systems separately.",
      "This is a volume conversion, not a fuel-price or fuel-economy calculation. To compare a price per liter with a price per US gallon in the same currency, multiply the price per liter by 3.785411784. A tank’s usable capacity, fill level and any temperature correction of the measured liquid remain separate from the unit factor.",
    ],
  },
  gallons: {
    title: "Keep the source gallon system with every volume record",
    paragraphs: [
      "Multiply US liquid gallons by exactly 3.785411784 to get liters. Multiply Imperial gallons by exactly 4.54609 instead. A label reading 20 gallons therefore represents 75.70823568 L in the US liquid system or 90.9218 L in the Imperial system. The difference comes from the unit definition, not display rounding.",
      "A fractional gallon is a decimal volume: 1.5 US gal means one and a half US liquid gallons, or 5.678117676 L. Keep the decimal fraction when copying a measurement; rounding to whole gallons changes the recorded volume. Record one plain number per list row and select the matching source unit. Split US and Imperial records into separate lists rather than mixing them under one selection.",
      "Converting a nominal aquarium or container label does not measure its contents. Fill height, internal dimensions, substrate and other contents can reduce the amount of liquid present. For a task that depends on actual liquid volume, use a measured volume. Density is needed to convert that volume to mass; no single gallons-to-kilograms factor applies to every liquid.",
    ],
  },
  psi: {
    title: "Keep the pressure reference when converting psi to bar",
    paragraphs: [
      "Multiply psi by approximately 0.068947572932 to get bar. The calculator uses the full stored factor, so keep the original reading and round only the final display. For example, 32 psi is approximately 2.206322 bar. A shorter chart value such as 2.2 bar is a rounded equivalent, not an exact equality.",
      "The suffix matters: psig means pressure relative to the local atmosphere; psia means pressure relative to a vacuum. A psig reading converted to bar remains gauge pressure, often written bar(g). A psia reading remains absolute pressure, written bar(a). The calculator changes the unit without adding or subtracting atmospheric pressure.",
      "Zero gauge pressure converts to zero gauge pressure in the new unit. A negative gauge reading or a signed pressure difference also keeps its sign. For an absolute-pressure interpretation, values below zero are physically invalid; this unit converter cannot infer that interpretation from a bare number. Keep the pressure reference with every record, and compare equipment readings only under matching reference and measurement conditions.",
    ],
  },
  bar: {
    title: "Distinguish bar, bar(g) and bar(a) on a pressure label",
    paragraphs: [
      "One bar is exactly 100,000 Pa, while one standard atmosphere is exactly 101,325 Pa, or 1.01325 bar. Bar and atm are different units. Multiply bar by approximately 14.5037737730 for psi; the calculator retains the full stored factors instead of using a shortened chart multiplier.",
      "Bar(g) indicates gauge pressure and bar(a) indicates absolute pressure. A 2.5 bar(g) reading is approximately 36.259434 psig. A 2.5 bar(a) reading is approximately 36.259434 psia. These two source readings have the same number but describe different physical pressures. Unit conversion preserves the reference rather than supplying a missing one.",
      "A pressure difference uses the same scale factor: a drop of 0.2 bar has a magnitude of approximately 2.900755 psi. If two readings are subtracted first, use the same pressure reference for both. Display precision does not improve a gauge’s resolution, and a converted pressure label alone does not specify an appropriate tire setting or equipment operating limit.",
    ],
  },
  cubicFeet: {
    title: "Convert a volume, then consider the material allowance",
    paragraphs: [
      "Divide a cubic-foot volume by 27. The factor is cubed because each of a cubic yard’s three edges is 3 ft: 3 × 3 × 3 = 27 ft³. Dividing by 3 would convert a length, not a volume. For example, 9 ft³ is one third of a cubic yard, approximately 0.333333 yd³.",
      "If your record contains dimensions instead of volume, put length, width and depth in compatible units first. A 10 ft by 6 ft bed with a 6 inch depth contains 10 × 6 × (6 ÷ 12) = 30 ft³ before material allowances. Square feet alone describe area and cannot determine cubic yards without a depth.",
      "The conversion preserves the stated volume. Loose, placed and compacted material can have different volumes, so record which condition a measurement describes. Compaction, settling, waste, supplier order increments and density require separate material information. The list converts each recorded volume independently; it does not total a delivery or apply an allowance.",
    ],
  },
  cubicYards: {
    title: "Use cubic feet to compare a bulk volume with bag labels",
    paragraphs: [
      "Multiply cubic yards by exactly 27 to get cubic feet. Half a cubic yard is 0.5 yd³, or 13.5 ft³. Confirm that a supplier’s word yard means a cubic yard of volume; a linear yard or square yard measures a different quantity.",
      "Compare like-for-like stated volumes before finding a bag count. One cubic yard is 27 ft³, equivalent to nine bags labeled 3 ft³ each. With 2 ft³ bags, the same calculation gives 13.5 nominal bags, requiring 14 whole bags if purchasing only full bags, before any separate allowance. The converter returns the volume and does not perform purchase rounding.",
      "Coverage also needs a depth: 54 ft³ spread uniformly at 0.5 ft depth covers 108 ft² geometrically. Actual yield can vary with placement and settling. To estimate mass, use an appropriate bulk density and moisture or compaction condition. Use the list for separate volume records and retain sufficient precision until any later ordering calculation.",
    ],
  },
  squareFeet: {
    title: "Keep measured floor area separate from purchasing calculations",
    paragraphs: [
      "One international foot is exactly 0.3048 m. Area has two length dimensions, so 1 ft² equals 0.3048 × 0.3048 = 0.09290304 m². Multiply an existing square-foot area by this factor once. For example, a 10 ft by 10 ft floor is 100 ft², or 9.290304 m²; multiplying the area by 0.3048 would use the wrong factor.",
      "Use the same measured boundaries when comparing records. For multiple non-overlapping rooms, retain the available precision and avoid counting shared or overlapping sections twice. The list converts each room’s recorded area independently without adding the rows. A list of lengths is not a list of areas: calculate length × width first, or use the linked Square Footage Calculator.",
      "A price per unit area converts in the opposite direction to the area count. In the same currency, divide a price per ft² by 0.09290304 to express it per m²: $3/ft² is approximately $32.291731/m². This tool converts area, not the quote. Installation charges, waste allowances and whole-package purchasing remain separate from the measured floor area.",
    ],
  },
  squareMeters: {
    title: "Compare floor records that use the same measurement convention",
    paragraphs: [
      "Divide square meters by exactly 0.09290304 to get square feet. One square meter is approximately 10.7639104167 ft². The larger square-meter unit means the same area has a larger numerical count in square feet. A 20 m² area is approximately 215.278208 ft² regardless of its particular length and width.",
      "Unit conversion preserves the source area’s definition. Gross floor area, internal usable area and a listing that includes balconies or wall thickness can describe different extents. Converting a 50 m² listing to approximately 538.195521 ft² does not reconcile those measurement conventions. Keep the source label and measured boundaries when comparing plans or listings.",
      "For flooring, convert the measured area before making a separate purchasing calculation. A project-specific allowance and the coverage per carton determine the order, with any full-carton rounding applied afterward. Neither the main converter nor the list adds waste, deducts openings or estimates cost. Keep full precision for later arithmetic and choose display precision appropriate to the original measurements.",
    ],
  },
};
