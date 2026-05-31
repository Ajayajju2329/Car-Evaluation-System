import { Router, type IRouter } from "express";
import {
  PredictCarBody,
  PredictCarResponse,
  GetPredictionHistoryResponseItem,
} from "@workspace/api-zod";
import { db, predictionsTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import { evaluateRuleBased } from "../lib/ruleEngine.js";
import { predictWithAllModels, isModelsTrained, getModelResults } from "../lib/mlEngine.js";

const router: IRouter = Router();

router.post("/predict", async (req, res): Promise<void> => {
  const parsed = PredictCarBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const input = parsed.data;

  // Rule-based
  const { result: ruleBasedResult, ruleDetails } = evaluateRuleBased(input);

  // ML predictions
  const mlResults = isModelsTrained() ? predictWithAllModels(input) : [];

  // Best ML result from best-accuracy model
  const modelResultsStore = getModelResults();
  let bestMlResult = mlResults[0] ?? {
    modelName: "None",
    prediction: ruleBasedResult,
    confidence: 0,
    probabilities: {},
  };
  if (mlResults.length > 0 && modelResultsStore.bestModel) {
    const found = mlResults.find((r) => r.modelName === modelResultsStore.bestModel);
    if (found) bestMlResult = found;
  }

  // Save to DB
  try {
    await db.insert(predictionsTable).values({
      buying: input.buying,
      maint: input.maint,
      doors: input.doors,
      persons: input.persons,
      lug_boot: input.lug_boot,
      safety: input.safety,
      ruleBasedResult,
      mlResult: bestMlResult.prediction,
      confidence: String(bestMlResult.confidence),
    });
  } catch (e) {
    req.log.warn({ err: e }, "Failed to save prediction to DB");
  }

  res.json(
    PredictCarResponse.parse({
      ruleBasedResult,
      ruleDetails,
      mlResults,
      bestMlResult,
      input,
    }),
  );
});

router.get("/predict/history", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(predictionsTable)
    .orderBy(desc(predictionsTable.createdAt))
    .limit(100);

  const mapped = rows.map((r) =>
    GetPredictionHistoryResponseItem.parse({
      id: r.id,
      input: {
        buying: r.buying,
        maint: r.maint,
        doors: r.doors,
        persons: r.persons,
        lug_boot: r.lug_boot,
        safety: r.safety,
      },
      ruleBasedResult: r.ruleBasedResult,
      mlResult: r.mlResult,
      confidence: parseFloat(r.confidence),
      createdAt: r.createdAt.toISOString(),
    }),
  );

  res.json(mapped);
});

export default router;
