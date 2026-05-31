import { Router, type IRouter } from "express";
import healthRouter from "./health";
import datasetRouter from "./dataset";
import edaRouter from "./eda";
import modelsRouter from "./models";
import predictRouter from "./predict";
import exportRouter from "./exportRoutes";

const router: IRouter = Router();

router.use(healthRouter);
router.use(datasetRouter);
router.use(edaRouter);
router.use(modelsRouter);
router.use(predictRouter);
router.use(exportRouter);

export default router;
