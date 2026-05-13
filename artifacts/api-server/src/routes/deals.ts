import { Router } from "express";
import { getDealsData } from "../services/flightService";

const router = Router();

router.get("/", async (req, res): Promise<void> => {
  const page = parseInt(String(req.query.page ?? "1"), 10);
  const limit = parseInt(String(req.query.limit ?? "20"), 10);
  const origin = req.query.origin as string | undefined;
  const type = req.query.type as string | undefined;

  try {
    const result = getDealsData(page, Math.min(limit, 50), origin, type);
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error fetching deals");
    res.status(500).json({ error: "Failed to fetch deals" });
  }
});

export default router;
