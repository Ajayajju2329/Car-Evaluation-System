import { Router, type IRouter } from "express";
import {
  GetDatasetQueryParams,
  GetDatasetResponse,
  GetDatasetInfoResponse,
} from "@workspace/api-zod";
import { getDataset, ENCODINGS, FEATURE_NAMES } from "../lib/carDataset.js";

const router: IRouter = Router();

router.get("/dataset", async (req, res): Promise<void> => {
  const parsed = GetDatasetQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const dataset = getDataset();
  const { page = 1, pageSize = 50 } = parsed.data;
  const start = (page - 1) * pageSize;
  const rows = dataset.slice(start, start + pageSize);

  res.json(
    GetDatasetResponse.parse({
      total: dataset.length,
      page,
      pageSize,
      rows,
    }),
  );
});

router.get("/dataset/info", async (_req, res): Promise<void> => {
  const dataset = getDataset();

  const classDist: Record<string, number> = {};
  for (const row of dataset) {
    classDist[row.class] = (classDist[row.class] || 0) + 1;
  }

  const columns = FEATURE_NAMES.map((name) => {
    const categories = Object.keys(ENCODINGS[name]);
    return {
      name,
      type: "categorical",
      uniqueValues: categories.length,
      missingValues: 0,
      categories,
    };
  });
  columns.push({
    name: "class",
    type: "categorical",
    uniqueValues: 4,
    missingValues: 0,
    categories: ["unacc", "acc", "good", "vgood"],
  });

  res.json(
    GetDatasetInfoResponse.parse({
      totalRows: dataset.length,
      totalColumns: columns.length,
      columns,
      classDistribution: classDist,
    }),
  );
});

export default router;
