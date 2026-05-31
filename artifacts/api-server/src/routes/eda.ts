import { Router, type IRouter } from "express";
import {
  GetEdaSummaryResponse,
  GetEdaDistributionsResponse,
  GetEdaCorrelationResponse,
} from "@workspace/api-zod";
import { getDataset, ENCODINGS, FEATURE_NAMES, CLASS_LABELS } from "../lib/carDataset.js";

const router: IRouter = Router();

router.get("/eda/summary", async (_req, res): Promise<void> => {
  const dataset = getDataset();
  const n = dataset.length;

  const classBalance: Record<string, number> = {};
  for (const row of dataset) {
    classBalance[row.class] = (classBalance[row.class] || 0) + 1;
  }
  for (const key of Object.keys(classBalance)) {
    classBalance[key] = classBalance[key] / n;
  }

  const features = FEATURE_NAMES.map((name) => {
    const valueCounts: Record<string, number> = {};
    for (const row of dataset) {
      const val = row[name as keyof typeof row];
      valueCounts[val] = (valueCounts[val] || 0) + 1;
    }
    const mode = Object.entries(valueCounts).sort((a, b) => b[1] - a[1])[0][0];
    return {
      feature: name,
      valueCounts,
      mode,
      uniqueCount: Object.keys(valueCounts).length,
    };
  });

  res.json(
    GetEdaSummaryResponse.parse({
      totalSamples: n,
      features,
      classBalance,
    }),
  );
});

router.get("/eda/distributions", async (_req, res): Promise<void> => {
  const dataset = getDataset();
  const n = dataset.length;

  // Class distribution
  const classCounts: Record<string, number> = {};
  for (const row of dataset) {
    classCounts[row.class] = (classCounts[row.class] || 0) + 1;
  }
  const classDistribution = ["unacc", "acc", "good", "vgood"].map((label) => ({
    label,
    count: classCounts[label] || 0,
    percentage: ((classCounts[label] || 0) / n) * 100,
  }));

  // Feature distributions
  const featureDistributions = FEATURE_NAMES.map((name) => {
    const counts: Record<string, number> = {};
    for (const row of dataset) {
      const val = row[name as keyof typeof row];
      counts[val] = (counts[val] || 0) + 1;
    }
    const categories = Object.keys(ENCODINGS[name]);
    return {
      feature: name,
      distribution: categories.map((label) => ({
        label,
        count: counts[label] || 0,
        percentage: ((counts[label] || 0) / n) * 100,
      })),
    };
  });

  res.json(
    GetEdaDistributionsResponse.parse({
      classDistribution,
      featureDistributions,
    }),
  );
});

router.get("/eda/correlation", async (_req, res): Promise<void> => {
  const dataset = getDataset();
  const features = [...FEATURE_NAMES, "class"];
  const n = dataset.length;

  // Encode all features numerically
  const ENCODINGS_LOCAL = {
    buying: { vhigh: 3, high: 2, med: 1, low: 0 },
    maint: { vhigh: 3, high: 2, med: 1, low: 0 },
    doors: { "2": 0, "3": 1, "4": 2, "5more": 3 },
    persons: { "2": 0, "4": 1, more: 2 },
    lug_boot: { small: 0, med: 1, big: 2 },
    safety: { low: 0, med: 1, high: 2 },
    class: { unacc: 0, acc: 1, good: 2, vgood: 3 },
  };

  const encoded: number[][] = features.map((f) =>
    dataset.map((row) => {
      const enc = ENCODINGS_LOCAL[f as keyof typeof ENCODINGS_LOCAL];
      const val = row[f as keyof typeof row];
      return enc ? enc[val as keyof typeof enc] ?? 0 : 0;
    }),
  );

  // Pearson correlation
  function mean(arr: number[]) {
    return arr.reduce((a, b) => a + b, 0) / arr.length;
  }
  function pearson(x: number[], y: number[]) {
    const mx = mean(x);
    const my = mean(y);
    let num = 0,
      dx = 0,
      dy = 0;
    for (let i = 0; i < x.length; i++) {
      num += (x[i] - mx) * (y[i] - my);
      dx += (x[i] - mx) ** 2;
      dy += (y[i] - my) ** 2;
    }
    const denom = Math.sqrt(dx * dy);
    return denom === 0 ? 0 : num / denom;
  }

  const matrix = features.map((_, i) =>
    features.map((_, j) => Math.round(pearson(encoded[i], encoded[j]) * 1000) / 1000),
  );

  res.json(GetEdaCorrelationResponse.parse({ features, matrix }));
});

export default router;
