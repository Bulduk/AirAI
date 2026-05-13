import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import flightsRouter from "./flights";
import dealsRouter from "./deals";
import alertsRouter from "./alerts";
import airlinesRouter from "./airlines";
import aiRouter from "./ai";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/flights", flightsRouter);
router.use("/deals", dealsRouter);
router.use("/alerts", alertsRouter);
router.use("/airlines", airlinesRouter);
router.use("/ai", aiRouter);

export default router;
