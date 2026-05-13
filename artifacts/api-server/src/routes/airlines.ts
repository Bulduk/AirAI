import { Router } from "express";
import { db } from "@workspace/db";
import { airlineScoresTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { generateAirlineIntelligence } from "../services/aiService";

const router = Router();

const POPULAR_AIRLINES = [
  { code: "LH", name: "Lufthansa" },
  { code: "BA", name: "British Airways" },
  { code: "AF", name: "Air France" },
  { code: "KL", name: "KLM" },
  { code: "IB", name: "Iberia" },
  { code: "TK", name: "Turkish Airlines" },
  { code: "EK", name: "Emirates" },
  { code: "QR", name: "Qatar Airways" },
  { code: "SQ", name: "Singapore Airlines" },
  { code: "FR", name: "Ryanair" },
  { code: "U2", name: "EasyJet" },
  { code: "VY", name: "Vueling" },
];

router.get("/", async (req, res): Promise<void> => {
  try {
    const cached = await db.select().from(airlineScoresTable).limit(20);

    if (cached.length >= 6) {
      res.json(cached.map(a => ({
        code: a.code,
        name: a.name,
        logoUrl: a.logoUrl,
        overallScore: parseFloat(a.overallScore),
        comfortScore: parseFloat(a.comfortScore),
        safetyScore: parseFloat(a.safetyScore),
        valueScore: parseFloat(a.valueScore),
      })));
      return;
    }

    // Return static fallback data with representative scores
    const staticData = [
      { code: "EK", name: "Emirates", overallScore: 9.2, comfortScore: 9.5, safetyScore: 9.0, valueScore: 8.5 },
      { code: "SQ", name: "Singapore Airlines", overallScore: 9.4, comfortScore: 9.6, safetyScore: 9.5, valueScore: 8.8 },
      { code: "QR", name: "Qatar Airways", overallScore: 9.1, comfortScore: 9.3, safetyScore: 9.0, valueScore: 8.7 },
      { code: "LH", name: "Lufthansa", overallScore: 8.2, comfortScore: 8.3, safetyScore: 8.5, valueScore: 7.6 },
      { code: "BA", name: "British Airways", overallScore: 7.8, comfortScore: 7.9, safetyScore: 8.2, valueScore: 7.2 },
      { code: "AF", name: "Air France", overallScore: 7.9, comfortScore: 8.0, safetyScore: 8.3, valueScore: 7.5 },
      { code: "TK", name: "Turkish Airlines", overallScore: 8.0, comfortScore: 7.8, safetyScore: 7.9, valueScore: 8.4 },
      { code: "KL", name: "KLM", overallScore: 8.1, comfortScore: 7.8, safetyScore: 8.3, valueScore: 7.9 },
      { code: "FR", name: "Ryanair", overallScore: 5.5, comfortScore: 4.2, safetyScore: 7.5, valueScore: 8.5 },
      { code: "U2", name: "EasyJet", overallScore: 6.2, comfortScore: 5.5, safetyScore: 7.8, valueScore: 7.8 },
    ];

    res.json(staticData.map(a => ({ ...a, logoUrl: null })));
  } catch (err) {
    req.log.error({ err }, "Error listing airlines");
    res.status(500).json({ error: "Failed to list airlines" });
  }
});

router.get("/:code", async (req, res): Promise<void> => {
  const code = req.params.code.toUpperCase();

  try {
    let airline = await db.select().from(airlineScoresTable).where(eq(airlineScoresTable.code, code)).limit(1).then(r => r[0]);

    if (!airline) {
      const airlineInfo = POPULAR_AIRLINES.find(a => a.code === code);
      const name = airlineInfo?.name ?? code;

      const intelligence = await generateAirlineIntelligence(code, name);

      const [inserted] = await db.insert(airlineScoresTable).values({
        code,
        name,
        overallScore: String(intelligence.overallScore),
        comfortScore: String(intelligence.comfortScore),
        safetyScore: String(intelligence.safetyScore),
        valueScore: String(intelligence.valueScore),
        reliabilityScore: String(intelligence.reliabilityScore),
        aiSummary: intelligence.aiSummary,
        seatComfortSummary: intelligence.seatComfortSummary,
        cancellationReputation: intelligence.cancellationReputation,
        baggagePolicy: intelligence.baggagePolicy,
        longHaulVerdict: intelligence.longHaulVerdict,
      }).returning();

      airline = inserted;
    }

    res.json({
      code: airline.code,
      name: airline.name,
      logoUrl: airline.logoUrl,
      overallScore: parseFloat(airline.overallScore),
      comfortScore: parseFloat(airline.comfortScore),
      safetyScore: parseFloat(airline.safetyScore),
      valueScore: parseFloat(airline.valueScore),
      reliabilityScore: parseFloat(airline.reliabilityScore),
      aiSummary: airline.aiSummary,
      seatComfortSummary: airline.seatComfortSummary,
      cancellationReputation: airline.cancellationReputation,
      baggagePolicy: airline.baggagePolicy,
      longHaulVerdict: airline.longHaulVerdict,
      updatedAt: airline.updatedAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching airline");
    res.status(500).json({ error: "Failed to fetch airline details" });
  }
});

export default router;
