import { Router } from "express";
import { analyzeFlights, getAiRecommendation } from "../services/aiService";

const router = Router();

router.post("/analysis", async (req, res): Promise<void> => {
  const { flights } = req.body;

  if (!flights || !Array.isArray(flights) || flights.length === 0) {
    res.status(400).json({ error: "flights array is required" });
    return;
  }

  try {
    const scores = await analyzeFlights(flights.slice(0, 5)); // Limit to 5 for performance

    const analyses = flights.slice(0, 5).map((f: { id: string }) => ({
      flightId: f.id,
      scores: scores[f.id] ?? {
        comfort: 7.0,
        safety: 8.0,
        value: 7.0,
        overall: 7.5,
        delayRisk: "medium",
        baggageWarning: null,
        hiddenFeeWarning: null,
        explanation: "Flight analysis available.",
      },
    }));

    res.json({ analyses });
  } catch (err) {
    req.log.error({ err }, "Error analyzing flights");
    res.status(500).json({ error: "Failed to analyze flights" });
  }
});

router.post("/recommendation", async (req, res): Promise<void> => {
  const { flights, userPreferences = {} } = req.body;

  if (!flights || !Array.isArray(flights) || flights.length === 0) {
    res.status(400).json({ error: "flights array is required" });
    return;
  }

  try {
    const recommendation = await getAiRecommendation(flights.slice(0, 6), userPreferences);
    res.json(recommendation);
  } catch (err) {
    req.log.error({ err }, "Error getting recommendation");
    res.status(500).json({ error: "Failed to get AI recommendation" });
  }
});

export default router;
