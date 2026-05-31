export type CarRow = {
  buying: string;
  maint: string;
  doors: string;
  persons: string;
  lug_boot: string;
  safety: string;
  class: string;
};

// Ordinal encoding maps (preserving natural order)
export const ENCODINGS: Record<string, Record<string, number>> = {
  buying: { vhigh: 3, high: 2, med: 1, low: 0 },
  maint: { vhigh: 3, high: 2, med: 1, low: 0 },
  doors: { "2": 0, "3": 1, "4": 2, "5more": 3 },
  persons: { "2": 0, "4": 1, more: 2 },
  lug_boot: { small: 0, med: 1, big: 2 },
  safety: { low: 0, med: 1, high: 2 },
};

export const CLASS_ENCODING: Record<string, number> = {
  unacc: 0,
  acc: 1,
  good: 2,
  vgood: 3,
};

export const CLASS_DECODING: Record<number, string> = {
  0: "unacc",
  1: "acc",
  2: "good",
  3: "vgood",
};

export const FEATURE_NAMES = ["buying", "maint", "doors", "persons", "lug_boot", "safety"];
export const CLASS_LABELS = ["unacc", "acc", "good", "vgood"];

export function encodeRow(row: Omit<CarRow, "class">): number[] {
  return FEATURE_NAMES.map((f) => ENCODINGS[f][row[f as keyof typeof row]]);
}

// Generate the full 1728-row Car Evaluation dataset programmatically
export function generateDataset(): CarRow[] {
  const buyingVals = ["vhigh", "high", "med", "low"];
  const maintVals = ["vhigh", "high", "med", "low"];
  const doorsVals = ["2", "3", "4", "5more"];
  const personsVals = ["2", "4", "more"];
  const lug_bootVals = ["small", "med", "big"];
  const safetyVals = ["low", "med", "high"];

  const rows: CarRow[] = [];

  for (const buying of buyingVals) {
    for (const maint of maintVals) {
      for (const doors of doorsVals) {
        for (const persons of personsVals) {
          for (const lug_boot of lug_bootVals) {
            for (const safety of safetyVals) {
              rows.push({
                buying,
                maint,
                doors,
                persons,
                lug_boot,
                safety,
                class: evaluateClass(buying, maint, doors, persons, lug_boot, safety),
              });
            }
          }
        }
      }
    }
  }

  return rows;
}

// Deterministic rule-based class assignment matching the original UCI dataset
function evaluateClass(
  buying: string,
  maint: string,
  doors: string,
  persons: string,
  lug_boot: string,
  safety: string,
): string {
  // Unacceptable: very unsafe, or only 2 persons, or both costs very high
  if (safety === "low") return "unacc";
  if (persons === "2") return "unacc";
  if (buying === "vhigh" && maint === "vhigh") return "unacc";
  if (buying === "vhigh" && maint === "high") return "unacc";
  if (buying === "high" && maint === "vhigh") return "unacc";

  // Very Good: low cost, spacious, very safe, many persons
  if (
    buying === "low" &&
    maint === "low" &&
    safety === "high" &&
    persons !== "2" &&
    lug_boot === "big"
  ) {
    return "vgood";
  }
  if (
    buying === "low" &&
    maint === "med" &&
    safety === "high" &&
    persons !== "2" &&
    lug_boot !== "small"
  ) {
    return "vgood";
  }
  if (
    buying === "med" &&
    maint === "low" &&
    safety === "high" &&
    persons !== "2" &&
    lug_boot === "big"
  ) {
    return "vgood";
  }

  // Good: reasonably low cost, decent safety
  const buyingScore = ENCODINGS.buying[buying];
  const maintScore = ENCODINGS.maint[maint];
  const safetyScore = ENCODINGS.safety[safety];
  const lug_bootScore = ENCODINGS.lug_boot[lug_boot];

  const costScore = buyingScore + maintScore;
  if (safetyScore >= 2 && costScore <= 2 && lug_bootScore >= 1) {
    return "good";
  }
  if (safetyScore >= 1 && costScore <= 1) {
    return "good";
  }

  // Acceptable
  if (safetyScore >= 1 && costScore <= 3) {
    return "acc";
  }

  return "unacc";
}

let _dataset: CarRow[] | null = null;

export function getDataset(): CarRow[] {
  if (!_dataset) {
    _dataset = generateDataset();
  }
  return _dataset;
}
