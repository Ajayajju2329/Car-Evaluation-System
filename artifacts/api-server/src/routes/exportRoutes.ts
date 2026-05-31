import { Router, type IRouter } from "express";
import { ExportReportResponse } from "@workspace/api-zod";
import { db, predictionsTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import { getModelResults } from "../lib/mlEngine.js";
import { getDataset, FEATURE_NAMES } from "../lib/carDataset.js";

const router: IRouter = Router();

router.get("/export/predictions", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(predictionsTable)
    .orderBy(desc(predictionsTable.createdAt))
    .limit(1000);

  const headers = ["id", "buying", "maint", "doors", "persons", "lug_boot", "safety", "ruleBasedResult", "mlResult", "confidence", "createdAt"];
  const csvRows = [
    headers.join(","),
    ...rows.map((r) =>
      [
        r.id,
        r.buying,
        r.maint,
        r.doors,
        r.persons,
        r.lug_boot,
        r.safety,
        r.ruleBasedResult,
        r.mlResult,
        r.confidence,
        r.createdAt.toISOString(),
      ].join(","),
    ),
  ];

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=car_predictions.csv");
  res.send(csvRows.join("\n"));
});

router.get("/export/report", async (_req, res): Promise<void> => {
  const dataset = getDataset();
  const modelResults = getModelResults();

  const classDist: Record<string, number> = {};
  for (const row of dataset) {
    classDist[row.class] = (classDist[row.class] || 0) + 1;
  }
  const columns = FEATURE_NAMES.map((name) => ({
    name,
    type: "categorical",
    uniqueValues: 4,
    missingValues: 0,
    categories: [] as string[],
  }));

  const totalPredictions = await db.$count(predictionsTable);

  res.json(
    ExportReportResponse.parse({
      generatedAt: new Date().toISOString(),
      datasetInfo: {
        totalRows: dataset.length,
        totalColumns: columns.length + 1,
        columns,
        classDistribution: classDist,
      },
      modelResults: modelResults.models,
      bestModel: modelResults.bestModel,
      totalPredictions,
    }),
  );
});

export default router;
