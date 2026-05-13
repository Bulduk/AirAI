import { openai } from "@workspace/integrations-openai-ai-server";

interface FlightForAnalysis {
  id: string;
  airline: string;
  airlineCode: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  duration: number;
  price: number;
  currency: string;
  stops: number;
  cabinClass: string;
  baggageIncluded?: boolean;
}

export interface AiScore {
  comfort: number;
  safety: number;
  value: number;
  overall: number;
  delayRisk: "low" | "medium" | "high";
  baggageWarning: string | null;
  hiddenFeeWarning: string | null;
  explanation: string;
}

export async function analyzeFlights(flights: FlightForAnalysis[]): Promise<Record<string, AiScore>> {
  const prompt = `You are a flight analysis expert. Analyze these flights and provide scores for each.

Flights to analyze:
${JSON.stringify(flights, null, 2)}

For each flight, provide a JSON object with:
- comfort: number 0-10 (seat space, airline reputation, cabin class)
- safety: number 0-10 (airline safety record, fleet age)
- value: number 0-10 (price vs quality ratio)
- overall: number 0-10 (weighted average)
- delayRisk: "low" | "medium" | "high" (based on airline punctuality and route)
- baggageWarning: string or null (if baggage not included or extra fees likely)
- hiddenFeeWarning: string or null (if airline known for surprise fees)
- explanation: string (2-3 sentence summary)

Respond with a valid JSON object where keys are flight IDs and values are the score objects.
Be realistic and differentiate between flights based on price, airline, stops, and timing.`;

  const response = await openai.chat.completions.create({
    model: "gpt-5-mini",
    max_completion_tokens: 2000,
    messages: [
      { role: "system", content: "You are a flight analysis expert. Always respond with valid JSON only, no markdown." },
      { role: "user", content: prompt }
    ],
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  try {
    return JSON.parse(content) as Record<string, AiScore>;
  } catch {
    return {};
  }
}

export async function getAiRecommendation(
  flights: FlightForAnalysis[],
  preferences: {
    prioritizeCheapest?: boolean;
    prioritizeComfort?: boolean;
    avoidLongLayovers?: boolean;
    preferDirectFlights?: boolean;
  }
): Promise<{
  recommendedFlightId: string;
  reason: string;
  summary: string;
  tips: string[];
  upgradeWorthIt: boolean | null;
  upgradeExplanation: string | null;
}> {
  const prompt = `You are a smart flight advisor. Based on these flights and user preferences, recommend the best option.

Flights:
${JSON.stringify(flights, null, 2)}

User preferences:
${JSON.stringify(preferences, null, 2)}

Respond with valid JSON:
{
  "recommendedFlightId": "the flight ID you recommend",
  "reason": "short reason (1 sentence)",
  "summary": "2-3 sentence explanation of your recommendation",
  "tips": ["tip 1", "tip 2", "tip 3"],
  "upgradeWorthIt": true/false/null (if there's a business/first class option worth upgrading to),
  "upgradeExplanation": "explanation or null"
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-5-mini",
    max_completion_tokens: 1000,
    messages: [
      { role: "system", content: "You are a flight advisor. Respond with valid JSON only." },
      { role: "user", content: prompt }
    ],
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  try {
    return JSON.parse(content);
  } catch {
    return {
      recommendedFlightId: flights[0]?.id ?? "",
      reason: "Best overall value",
      summary: "This flight offers the best combination of price and convenience.",
      tips: ["Book early for better prices", "Check baggage allowance before booking"],
      upgradeWorthIt: null,
      upgradeExplanation: null,
    };
  }
}

export async function generateAirlineIntelligence(code: string, name: string): Promise<{
  overallScore: number;
  comfortScore: number;
  safetyScore: number;
  valueScore: number;
  reliabilityScore: number;
  aiSummary: string;
  seatComfortSummary: string;
  cancellationReputation: string;
  baggagePolicy: string;
  longHaulVerdict: string;
}> {
  const prompt = `Provide a detailed analysis of airline ${name} (${code}).

Respond with valid JSON:
{
  "overallScore": number 0-10,
  "comfortScore": number 0-10,
  "safetyScore": number 0-10,
  "valueScore": number 0-10,
  "reliabilityScore": number 0-10,
  "aiSummary": "2-3 sentence overall summary",
  "seatComfortSummary": "1-2 sentences about seat comfort and legroom",
  "cancellationReputation": "1-2 sentences about cancellation/delay track record",
  "baggagePolicy": "1-2 sentences about baggage allowance and fees",
  "longHaulVerdict": "1-2 sentences about suitability for long-haul flights"
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-5-mini",
    max_completion_tokens: 800,
    messages: [
      { role: "system", content: "You are an airline industry expert. Respond with valid JSON only." },
      { role: "user", content: prompt }
    ],
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  try {
    return JSON.parse(content);
  } catch {
    return {
      overallScore: 7.0,
      comfortScore: 7.0,
      safetyScore: 8.0,
      valueScore: 7.0,
      reliabilityScore: 7.0,
      aiSummary: `${name} is a reputable airline with a solid track record.`,
      seatComfortSummary: "Standard economy seating with reasonable legroom.",
      cancellationReputation: "Generally reliable with average industry delay rates.",
      baggagePolicy: "Standard baggage allowance; check carry-on limits.",
      longHaulVerdict: "Suitable for long-haul travel with decent amenities.",
    };
  }
}
