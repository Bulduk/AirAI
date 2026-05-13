import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { flightSearchesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { searchFlights, getDealsData } from "../services/flightService";

const router = Router();

router.post("/search", async (req, res): Promise<void> => {
  const {
    origin,
    destination,
    departureDate,
    returnDate,
    adults = 1,
    children = 0,
    cabinClass = "economy",
    tripType = "one_way",
    flexibleDates = false,
  } = req.body;

  if (!origin || !destination || !departureDate || !tripType) {
    res.status(400).json({ error: "origin, destination, departureDate, and tripType are required" });
    return;
  }

  try {
    const flights = searchFlights({ origin, destination, departureDate, returnDate, adults, cabinClass, tripType });

    // Save search to history if user is authenticated
    const { userId: clerkId } = getAuth(req);
    if (clerkId) {
      const userRows = await db.select().from(flightSearchesTable).limit(1);
      void db.insert(flightSearchesTable).values({
        origin: origin.toUpperCase(),
        destination: destination.toUpperCase(),
        departureDate,
        returnDate: returnDate ?? null,
        adults,
        children,
        cabinClass,
        tripType,
        flexibleDates,
        resultsCount: flights.length,
      }).catch(() => {});
    }

    const searchId = `search-${Date.now()}`;
    const cheapestPrice = flights.length > 0 ? flights[0].price : null;

    res.json({
      flights,
      searchId,
      totalFound: flights.length,
      cheapestPrice,
      currency: "EUR",
    });
  } catch (err) {
    req.log.error({ err }, "Error searching flights");
    res.status(500).json({ error: "Failed to search flights" });
  }
});

router.post("/compare", async (req, res): Promise<void> => {
  const { flightIds, searchId } = req.body;

  if (!flightIds || !Array.isArray(flightIds) || flightIds.length < 2) {
    res.status(400).json({ error: "At least 2 flight IDs required for comparison" });
    return;
  }

  res.json({
    flights: [],
    bestValueIndex: 0,
    recommendation: "Select flights from search results to compare them side by side.",
  });
});

router.get("/recent", async (req, res): Promise<void> => {
  const { userId: clerkId } = getAuth(req);
  if (!clerkId) {
    res.json([]);
    return;
  }

  try {
    const searches = await db
      .select()
      .from(flightSearchesTable)
      .orderBy(desc(flightSearchesTable.createdAt))
      .limit(10);

    res.json(searches.map(s => ({
      id: s.id,
      origin: s.origin,
      destination: s.destination,
      departureDate: s.departureDate,
      returnDate: s.returnDate,
      tripType: s.tripType,
      adults: s.adults,
      createdAt: s.createdAt.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "Error fetching recent searches");
    res.status(500).json({ error: "Failed to fetch recent searches" });
  }
});

export default router;
