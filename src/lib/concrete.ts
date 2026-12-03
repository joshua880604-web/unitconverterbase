import { wallVolumeM3 } from "./concrete-wall";
import { postHoleParts } from "./post-hole";
import {
  fraction,
  decimal,
  multiply,
  add,
  subtract,
  divide,
  type Fraction,
} from "./decimal-fraction";
import { getCategory } from "../data/units";
import {
  concreteYieldUnits,
  type ConcreteYieldUnit,
} from "../data/concrete-slab";
import {
  calculateGeometry,
  type GeometrySection,
  type VolumeSection,
} from "./geometry";
import { convert } from "./conversion";
export interface ConcreteOptions {
  allowancePercent: number;
  bagYield?: number;
  bagYieldUnit?: ConcreteYieldUnit;
}
export const defaultConcreteOptions: ConcreteOptions = {
  allowancePercent: 0,
  bagYield: 0.6,
  bagYieldUnit: "ft3",
};

// Exact decimal fractions prevent binary residue at whole-bag boundaries.
function unitFactor(category: string, id: string) {
  return decimal(
    getCategory(category).units.find((unit) => unit.id === id)!.factor,
  );
}
// Cylinder volume is rational coefficient × π. Keep bounds for π so bag
// ceilings cannot silently undercount a value near an integer boundary.
const piDigits = "141592653589793238462643383279502884197169399375105820974944";
const piScale = 10n ** BigInt(piDigits.length);
const piLower = fraction(BigInt("3" + piDigits), piScale);
const piUpper = fraction(BigInt("3" + piDigits) + 1n, piScale);
type ExactVolume = { rational: Fraction; circular: Fraction };
function exactSectionM3(section: VolumeSection): ExactVolume {
  const height = multiply(
    decimal(section.depth),
    unitFactor("length", section.depthUnit),
  );
  const count = decimal(section.quantity);
  if (section.mode === "wall")
    return {
      rational: multiply(wallVolumeM3(section), count),
      circular: fraction(0n),
    };
  if (section.mode === "post-hole") {
    const parts = postHoleParts(section);
    return {
      rational: multiply(parts.rational, count),
      circular: multiply(parts.circular, count),
    };
  }
  if (section.mode === "cylinder") {
    const radius = divide(
      multiply(decimal(section.diameter!), unitFactor("length", section.unit!)),
      decimal(2),
    );
    return {
      rational: fraction(0n),
      circular: multiply(multiply(radius, radius), multiply(height, count)),
    };
  }
  if (section.mode === "steps") {
    const width = multiply(
      decimal(section.width!),
      unitFactor("length", section.unit!),
    );
    const tread = multiply(
      decimal(section.treadDepth!),
      unitFactor("length", section.treadUnit!),
    );
    const n = decimal(section.treadCount!);
    const levels = divide(multiply(n, add(n, decimal(1))), decimal(2));
    return {
      rational: multiply(
        multiply(width, tread),
        multiply(levels, multiply(height, count)),
      ),
      circular: fraction(0n),
    };
  }
  if (section.mode === "strip" || section.mode === "perimeter") {
    const length = multiply(
      decimal(section.length!),
      unitFactor("length", section.unit!),
    );
    const band = multiply(
      decimal(section.footingWidth!),
      unitFactor("length", section.footingWidthUnit!),
    );
    const area =
      section.mode === "strip"
        ? multiply(length, band)
        : multiply(
            multiply(decimal(2), band),
            subtract(
              add(
                length,
                multiply(
                  decimal(section.width!),
                  unitFactor("length", section.unit!),
                ),
              ),
              multiply(decimal(2), band),
            ),
          );
    return {
      rational: multiply(area, multiply(height, count)),
      circular: fraction(0n),
    };
  }
  const area =
    section.mode === "area-depth"
      ? multiply(decimal(section.area!), unitFactor("area", section.areaUnit!))
      : multiply(
          multiply(
            decimal(section.length!),
            unitFactor("length", section.unit!),
          ),
          multiply(
            decimal(section.width!),
            unitFactor("length", section.unit!),
          ),
        );
  return {
    rational: multiply(area, multiply(height, count)),
    circular: fraction(0n),
  };
}
function ceil(value: Fraction, strictlyAbove = false) {
  return (
    value.n / value.d + (value.n % value.d !== 0n || strictlyAbove ? 1n : 0n)
  );
}
function bagsFromInputs(
  sections: VolumeSection[],
  options: ConcreteOptions,
): number {
  const net = sections.reduce(
    (total, section) => {
      const value = exactSectionM3(section);
      return {
        rational: add(total.rational, value.rational),
        circular: add(total.circular, value.circular),
      };
    },
    { rational: fraction(0n), circular: fraction(0n) },
  );
  const allowance = divide(
    add(decimal(100), decimal(options.allowancePercent)),
    decimal(100),
  );
  const yieldM3 = divide(
    multiply(
      decimal(options.bagYield!),
      unitFactor("volume", options.bagYieldUnit!),
    ),
    decimal(1000),
  );
  const lower = divide(
    multiply(add(net.rational, multiply(net.circular, piLower)), allowance),
    yieldM3,
  );
  const upper = divide(
    multiply(add(net.rational, multiply(net.circular, piUpper)), allowance),
    yieldM3,
  );
  const count = ceil(lower, net.circular.n > 0n);
  if (count !== ceil(upper))
    throw new Error(
      "This bag quantity is too close to a whole-bag boundary to resolve safely.",
    );
  if (count > BigInt(Number.MAX_SAFE_INTEGER))
    throw new Error("The required bag count is too large to represent safely.");
  return Number(count);
}
export function calculateConcrete(
  sections: GeometrySection[],
  options: ConcreteOptions = defaultConcreteOptions,
) {
  const geometry = calculateGeometry("volume", sections);
  if (
    !Number.isFinite(options.allowancePercent) ||
    options.allowancePercent < 0 ||
    options.allowancePercent > 100
  )
    throw new Error("Concrete volume allowance must be between 0% and 100%.");
  const estimatedYards =
    geometry.primary * (1 + options.allowancePercent / 100);
  if (!Number.isFinite(estimatedYards))
    throw new Error("This concrete volume is too large to calculate.");
  let bags: number | null = null;
  if (options.bagYield !== undefined) {
    if (!Number.isFinite(options.bagYield) || options.bagYield <= 0)
      throw new Error("Enter a positive mixed-concrete yield per bag.");
    if (!concreteYieldUnits.some((unit) => unit.id === options.bagYieldUnit))
      throw new Error(
        "Choose cubic feet, liters, or cubic meters for bag yield.",
      );
    bags = bagsFromInputs(sections as VolumeSection[], options);
  }
  return {
    measuredYards: geometry.primary,
    estimatedYards,
    cubicFeet: convert(estimatedYards, "volume", "yd3", "ft3"),
    cubicMeters: convert(estimatedYards, "volume", "yd3", "m3"),
    bags,
    allowancePercent: options.allowancePercent,
  };
}
