import { convert } from "../lib/conversion";
import { decimal, multiply, subtract, fractionNumber } from "../lib/decimal-fraction";

export const raceDistanceSource = {
  href: "https://worldathletics.org/about-iaaf/documents/book-of-rules",
  label: "World Athletics Technical Rules: Road Races",
  halfMarathonHref: "https://worldathletics.org/disciplines/road-running/half-marathon",
};

/** Standard road-event distances, expressed in kilometers before conversion. */
export const raceDistances = [
  { id: "5k", name: "5K", kilometers: 5 },
  { id: "10k", name: "10K", kilometers: 10 },
  { id: "half-marathon", name: "Half marathon", kilometers: 21.0975 },
  { id: "marathon", name: "Marathon", kilometers: 42.195 },
].map(race => ({ ...race, miles: convert(race.kilometers, "length", "km", "mi") }));

const kilometersPerMile = decimal(convert(1, "length", "mi", "km"));
/** Rounded mile labels remain independent inputs, not substituted race distances. */
export const roundedRaceLabels = [
  { raceId: "half-marathon", miles: 13.1 },
  { raceId: "marathon", miles: 26.2 },
].map(label => {
  const race = raceDistances.find(race => race.id === label.raceId)!;
  const labelKilometers = multiply(decimal(label.miles), kilometersPerMile);
  const shortfall = multiply(subtract(decimal(race.kilometers), labelKilometers), decimal(1000));
  return {
    raceId: label.raceId,
    raceName: race.name,
    miles: label.miles,
    kilometers: fractionNumber(labelKilometers),
    standardKilometers: race.kilometers,
    standardMiles: race.miles,
    shortfallMeters: fractionNumber(shortfall),
  };
});
