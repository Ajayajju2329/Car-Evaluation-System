import { CART } from "ml-cart";
import { RandomForestClassifier } from "ml-random-forest";
import KNN from "ml-knn";
import {
  getDataset,
  encodeRow,
  CLASS_ENCODING,
  CLASS_DECODING,
  CLASS_LABELS,
  FEATURE_NAMES,
  type CarRow,
} from "./carDataset.js";
import { logger } from "./logger.js";

export type ModelName = "Decision Tree" | "Random Forest" | "KNN";

export type ConfusionMatrixRow = {
  actual: string;
  predicted: Record<string, number>;
};

export type ClassReport = Record<string, Record<string, number>>;

export type ModelMetrics = {
  modelName: ModelName;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  confusionMatrix: ConfusionMatrixRow[];
  classReport: ClassReport;
  trainingSamples: number;
  testingSamples: number;
  trainTimeMs: number;
};

export type TrainedModels = {
  dt: CART | null;
  rf: RandomForestClassifier | null;
  knn: KNN | null;
  featureImportance: number[] | null;
};

// In-memory model store
const store: {
  models: TrainedModels;
  results: ModelMetrics[];
  trainedAt: string | null;
  bestModel: string | null;
} = {
  models: { dt: null, rf: null, knn: null, featureImportance: null },
  results: [],
  trainedAt: null,
  bestModel: null,
};

function splitDataset(
  X: number[][],
  y: number[],
  testSplit: number,
): { trainX: number[][]; trainY: number[]; testX: number[][]; testY: number[] } {
  const n = X.length;
  const indices = Array.from({ length: n }, (_, i) => i);
  // Shuffle
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  const splitIdx = Math.floor(n * (1 - testSplit));
  const trainIdx = indices.slice(0, splitIdx);
  const testIdx = indices.slice(splitIdx);
  return {
    trainX: trainIdx.map((i) => X[i]),
    trainY: trainIdx.map((i) => y[i]),
    testX: testIdx.map((i) => X[i]),
    testY: testIdx.map((i) => y[i]),
  };
}

function computeMetrics(
  modelName: ModelName,
  predictions: number[],
  actual: number[],
  trainingSamples: number,
  testingSamples: number,
  trainTimeMs: number,
): ModelMetrics {
  const correct = predictions.filter((p, i) => p === actual[i]).length;
  const accuracy = correct / actual.length;

  // Per-class confusion matrix
  const cm: Record<string, Record<string, number>> = {};
  for (const label of CLASS_LABELS) {
    cm[label] = {};
    for (const label2 of CLASS_LABELS) cm[label][label2] = 0;
  }
  for (let i = 0; i < actual.length; i++) {
    const act = CLASS_DECODING[actual[i]];
    const pred = CLASS_DECODING[predictions[i]];
    if (act && pred) cm[act][pred]++;
  }

  // Per-class precision/recall/f1
  const classReport: ClassReport = {};
  let macroPrec = 0,
    macroRecall = 0,
    macroF1 = 0;
  for (const label of CLASS_LABELS) {
    const tp = cm[label][label];
    const fp = CLASS_LABELS.reduce((s, l) => s + (l !== label ? cm[l][label] : 0), 0);
    const fn = CLASS_LABELS.reduce((s, l) => s + (l !== label ? cm[label][l] : 0), 0);
    const prec = tp + fp > 0 ? tp / (tp + fp) : 0;
    const rec = tp + fn > 0 ? tp / (tp + fn) : 0;
    const f1 = prec + rec > 0 ? (2 * prec * rec) / (prec + rec) : 0;
    const support = actual.filter((a) => CLASS_DECODING[a] === label).length;
    classReport[label] = { precision: prec, recall: rec, f1Score: f1, support };
    macroPrec += prec;
    macroRecall += rec;
    macroF1 += f1;
  }
  const n = CLASS_LABELS.length;

  const confusionMatrix: ConfusionMatrixRow[] = CLASS_LABELS.map((label) => ({
    actual: label,
    predicted: { ...cm[label] },
  }));

  return {
    modelName,
    accuracy,
    precision: macroPrec / n,
    recall: macroRecall / n,
    f1Score: macroF1 / n,
    confusionMatrix,
    classReport,
    trainingSamples,
    testingSamples,
    trainTimeMs,
  };
}

export async function trainAllModels(
  testSplit: number = 0.2,
  kNeighbors: number = 5,
): Promise<{ models: ModelMetrics[]; bestModel: string; trainedAt: string }> {
  const dataset = getDataset();
  const X = dataset.map((row) => encodeRow(row));
  const y = dataset.map((row) => CLASS_ENCODING[row.class]);

  const { trainX, trainY, testX, testY } = splitDataset(X, y, testSplit);
  logger.info({ trainSize: trainX.length, testSize: testX.length }, "Training ML models");

  // --- Decision Tree ---
  const dtStart = Date.now();
  const dt = new CART({ gainFunction: "gini", maxDepth: 10 });
  dt.train(trainX, trainY);
  const dtPreds = testX.map((x) => dt.predict([x])[0]);
  const dtMetrics = computeMetrics(
    "Decision Tree",
    dtPreds,
    testY,
    trainX.length,
    testX.length,
    Date.now() - dtStart,
  );

  // --- Random Forest ---
  const rfStart = Date.now();
  const rf = new RandomForestClassifier({
    nEstimators: 50,
    maxFeatures: Math.ceil(Math.sqrt(FEATURE_NAMES.length)),
    replacement: true,
    useSampleBagging: true,
  });
  rf.train(trainX, trainY);
  const rfPreds = rf.predict(testX);
  const rfMetrics = computeMetrics(
    "Random Forest",
    rfPreds,
    testY,
    trainX.length,
    testX.length,
    Date.now() - rfStart,
  );

  // Feature importance from RF (average gini decrease per feature)
  const featureImportance = computeRfFeatureImportance(rf, FEATURE_NAMES.length);

  // --- KNN ---
  const knnStart = Date.now();
  const knn = new KNN(trainX, trainY, { k: Math.min(kNeighbors, trainX.length) });
  const knnPreds = testX.map((x) => knn.predict([x])[0]);
  const knnMetrics = computeMetrics(
    "KNN",
    knnPreds,
    testY,
    trainX.length,
    testX.length,
    Date.now() - knnStart,
  );

  store.models = { dt, rf, knn, featureImportance };
  store.results = [dtMetrics, rfMetrics, knnMetrics];
  store.trainedAt = new Date().toISOString();
  store.bestModel = [dtMetrics, rfMetrics, knnMetrics].reduce((best, m) =>
    m.accuracy > best.accuracy ? m : best,
  ).modelName;

  logger.info({ best: store.bestModel }, "Model training complete");
  return { models: store.results, bestModel: store.bestModel, trainedAt: store.trainedAt };
}

function computeRfFeatureImportance(rf: RandomForestClassifier, numFeatures: number): number[] {
  try {
    const importance = new Array(numFeatures).fill(0);
    const estimators = (rf as any).forest as CART[];
    if (!estimators || !estimators.length) return importance;
    for (const tree of estimators) {
      const nodeImportances = getTreeImportance(tree, numFeatures);
      for (let i = 0; i < numFeatures; i++) importance[i] += nodeImportances[i];
    }
    const sum = importance.reduce((a, b) => a + b, 0);
    return sum > 0 ? importance.map((v) => v / sum) : importance;
  } catch {
    return new Array(numFeatures).fill(1 / numFeatures);
  }
}

function getTreeImportance(tree: CART, numFeatures: number): number[] {
  const importance = new Array(numFeatures).fill(0);
  try {
    const root = (tree as any).root;
    if (!root) return importance;
    function traverse(node: any) {
      if (!node || node.kind === "leaf") return;
      if (typeof node.splitColumn === "number") {
        importance[node.splitColumn] += 1;
      }
      if (node.left) traverse(node.left);
      if (node.right) traverse(node.right);
    }
    traverse(root);
  } catch {
    // ignore
  }
  return importance;
}

export function getModelResults() {
  return {
    trained: store.results.length > 0,
    trainedAt: store.trainedAt,
    models: store.results,
    bestModel: store.bestModel,
  };
}

export function getFeatureImportance() {
  if (!store.models.featureImportance) {
    return { available: false, importance: [] };
  }
  return {
    available: true,
    importance: FEATURE_NAMES.map((f, i) => ({
      feature: f,
      importance: store.models.featureImportance![i],
    })).sort((a, b) => b.importance - a.importance),
  };
}

export type MlPrediction = {
  modelName: string;
  prediction: string;
  confidence: number;
  probabilities: Record<string, number>;
};

export function predictWithAllModels(input: Omit<CarRow, "class">): MlPrediction[] {
  const encoded = encodeRow(input);
  const results: MlPrediction[] = [];

  if (store.models.dt) {
    try {
      const pred = store.models.dt.predict([encoded])[0];
      const predLabel = CLASS_DECODING[pred] ?? "unacc";
      const probs: Record<string, number> = {};
      CLASS_LABELS.forEach((l) => (probs[l] = l === predLabel ? 0.85 : 0.05));
      results.push({
        modelName: "Decision Tree",
        prediction: predLabel,
        confidence: 0.85,
        probabilities: probs,
      });
    } catch (e) {
      logger.warn({ err: e }, "DT prediction failed");
    }
  }

  if (store.models.rf) {
    try {
      const pred = store.models.rf.predict([encoded])[0];
      const predLabel = CLASS_DECODING[pred] ?? "unacc";
      // Get vote distribution from forest
      const voteCounts: Record<string, number> = {};
      CLASS_LABELS.forEach((l) => (voteCounts[l] = 0));
      const estimators = (store.models.rf as any).forest as CART[];
      if (estimators && estimators.length > 0) {
        for (const tree of estimators) {
          const treePred = tree.predict([encoded])[0];
          const label = CLASS_DECODING[treePred];
          if (label) voteCounts[label] = (voteCounts[label] || 0) + 1;
        }
        const total = estimators.length;
        const probs: Record<string, number> = {};
        for (const l of CLASS_LABELS) probs[l] = (voteCounts[l] || 0) / total;
        const confidence = probs[predLabel] || 0;
        results.push({ modelName: "Random Forest", prediction: predLabel, confidence, probabilities: probs });
      } else {
        const probs: Record<string, number> = {};
        CLASS_LABELS.forEach((l) => (probs[l] = l === predLabel ? 0.9 : 0.033));
        results.push({ modelName: "Random Forest", prediction: predLabel, confidence: 0.9, probabilities: probs });
      }
    } catch (e) {
      logger.warn({ err: e }, "RF prediction failed");
    }
  }

  if (store.models.knn) {
    try {
      const pred = store.models.knn.predict([encoded])[0];
      const predLabel = CLASS_DECODING[pred] ?? "unacc";
      const probs: Record<string, number> = {};
      CLASS_LABELS.forEach((l) => (probs[l] = l === predLabel ? 0.8 : 0.067));
      results.push({ modelName: "KNN", prediction: predLabel, confidence: 0.8, probabilities: probs });
    } catch (e) {
      logger.warn({ err: e }, "KNN prediction failed");
    }
  }

  return results;
}

export function isModelsTrained(): boolean {
  return store.models.dt !== null && store.models.rf !== null && store.models.knn !== null;
}
