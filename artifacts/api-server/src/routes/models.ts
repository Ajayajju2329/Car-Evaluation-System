import { Router, type IRouter } from "express";
import {
  TrainModelsBody,
  TrainModelsResponse,
  GetModelResultsResponse,
  GetFeatureImportanceResponse,
} from "@workspace/api-zod";
import { trainAllModels, getModelResults, getFeatureImportance } from "../lib/mlEngine.js";

const router: IRouter = Router();

router.post("/models/train", async (req, res): Promise<void> => {
  const parsed = TrainModelsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { testSplit, kNeighbors } = parsed.data;
  const result = await trainAllModels(testSplit, kNeighbors ?? 5);

  res.json(TrainModelsResponse.parse(result));
});

router.get("/models/results", async (_req, res): Promise<void> => {
  const result = getModelResults();
  res.json(GetModelResultsResponse.parse(result));
});

router.get("/models/feature-importance", async (_req, res): Promise<void> => {
  const result = getFeatureImportance();
  res.json(GetFeatureImportanceResponse.parse(result));
});

export default router;
