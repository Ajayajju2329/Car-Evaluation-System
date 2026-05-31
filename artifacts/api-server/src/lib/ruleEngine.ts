import type { CarRow } from "./carDataset.js";

export type RuleDetail = {
  rule: string;
  matched: boolean;
  description: string;
};

export type RuleResult = {
  result: string;
  ruleDetails: RuleDetail[];
};

export function evaluateRuleBased(input: Omit<CarRow, "class">): RuleResult {
  const { buying, maint, doors, persons, lug_boot, safety } = input;
  const details: RuleDetail[] = [];

  // Rule 1: Safety check
  const safetyLow = safety === "low";
  details.push({
    rule: "Safety must not be low",
    matched: safetyLow,
    description: safetyLow
      ? "Safety is low — car is automatically Unacceptable regardless of other factors."
      : "Safety is acceptable (med or high).",
  });
  if (safetyLow) return { result: "unacc", ruleDetails: details };

  // Rule 2: Passenger capacity
  const onlyTwo = persons === "2";
  details.push({
    rule: "Passenger capacity must be more than 2",
    matched: onlyTwo,
    description: onlyTwo
      ? "Car only seats 2 persons — Unacceptable for family use."
      : `Car seats ${persons} persons — capacity is adequate.`,
  });
  if (onlyTwo) return { result: "unacc", ruleDetails: details };

  // Rule 3: Both costs very high
  const bothVhigh = buying === "vhigh" && maint === "vhigh";
  details.push({
    rule: "Not both buying and maintenance price at vhigh",
    matched: bothVhigh,
    description: bothVhigh
      ? "Both buying and maintenance are very high — Unacceptable total cost."
      : "Cost combination is within acceptable range.",
  });
  if (bothVhigh) return { result: "unacc", ruleDetails: details };

  // Rule 4: High+vhigh or vhigh+high combos
  const highCostCombo =
    (buying === "vhigh" && maint === "high") || (buying === "high" && maint === "vhigh");
  details.push({
    rule: "Very high buying + high maintenance (or vice versa) is unacceptable",
    matched: highCostCombo,
    description: highCostCombo
      ? "One cost is very high and the other is high — overall cost too high."
      : "No extreme cost combination detected.",
  });
  if (highCostCombo) return { result: "unacc", ruleDetails: details };

  // Scoring system for acc/good/vgood
  const buyingScore: Record<string, number> = { vhigh: 3, high: 2, med: 1, low: 0 };
  const maintScore: Record<string, number> = { vhigh: 3, high: 2, med: 1, low: 0 };
  const safetyScore: Record<string, number> = { low: 0, med: 1, high: 2 };
  const lug_bootScore: Record<string, number> = { small: 0, med: 1, big: 2 };
  const personsScore: Record<string, number> = { "2": 0, "4": 1, more: 2 };
  const doorsScore: Record<string, number> = { "2": 0, "3": 1, "4": 2, "5more": 3 };

  const cost = buyingScore[buying] + maintScore[maint];
  const comfort = safetyScore[safety] + lug_bootScore[lug_boot] + personsScore[persons] + doorsScore[doors];
  const totalScore = comfort - cost;

  // Rule 5: High safety check
  const highSafety = safety === "high";
  details.push({
    rule: "High safety rating is a strong positive",
    matched: highSafety,
    description: highSafety
      ? "Safety is high — significantly improves evaluation score."
      : "Safety is medium — provides a moderate positive contribution.",
  });

  // Rule 6: Luggage boot
  const goodBoot = lug_boot === "big";
  details.push({
    rule: "Large luggage boot improves score",
    matched: goodBoot,
    description: goodBoot
      ? "Large luggage boot — good storage capacity."
      : `${lug_boot === "med" ? "Medium" : "Small"} luggage boot — ${lug_boot === "med" ? "adequate" : "limited"} storage.`,
  });

  // Rule 7: Low cost
  const lowCost = buying === "low" && maint === "low";
  details.push({
    rule: "Low buying and maintenance cost is very desirable",
    matched: lowCost,
    description: lowCost
      ? "Both buying and maintenance costs are low — excellent value."
      : "At least one cost factor is not at minimum.",
  });

  // Rule 8: Many passengers
  const manyPersons = persons === "more";
  details.push({
    rule: "Capacity for 'more' persons is most desirable",
    matched: manyPersons,
    description: manyPersons
      ? "Car can seat more than 4 persons — maximum capacity."
      : "Car seats 4 persons — acceptable capacity.",
  });

  // Determine final class
  let result: string;
  if (totalScore >= 5) {
    result = "vgood";
  } else if (totalScore >= 3) {
    result = "good";
  } else if (totalScore >= 0) {
    result = "acc";
  } else {
    result = "unacc";
  }

  details.push({
    rule: `Final scoring (comfort ${comfort} - cost ${cost} = ${totalScore})`,
    matched: true,
    description: `Score of ${totalScore}: ${
      result === "vgood"
        ? "Very Good — excellent overall value"
        : result === "good"
          ? "Good — solid choice with good balance"
          : result === "acc"
            ? "Acceptable — meets minimum requirements"
            : "Unacceptable — does not meet minimum standards"
    }.`,
  });

  return { result, ruleDetails: details };
}
