import { Router } from "express";
import { requireAuth, getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { flightAlertsTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

router.get("/", requireAuth(), async (req, res): Promise<void> => {
  const { userId: clerkId } = getAuth(req);
  if (!clerkId) { res.status(401).json({ error: "Unauthorized" }); return; }

  try {
    const user = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId)).limit(1).then(r => r[0]);
    if (!user) { res.json([]); return; }

    const alerts = await db.select().from(flightAlertsTable).where(eq(flightAlertsTable.userId, user.id));

    res.json(alerts.map(a => ({
      id: a.id,
      origin: a.origin,
      destination: a.destination,
      targetPrice: parseFloat(a.targetPrice),
      currency: a.currency,
      currentPrice: a.currentPrice ? parseFloat(a.currentPrice) : null,
      departureDate: a.departureDate,
      flexibleDates: a.flexibleDates,
      isActive: a.isActive,
      lastTriggeredAt: a.lastTriggeredAt?.toISOString() ?? null,
      createdAt: a.createdAt.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "Error fetching alerts");
    res.status(500).json({ error: "Failed to fetch alerts" });
  }
});

router.post("/", requireAuth(), async (req, res): Promise<void> => {
  const { userId: clerkId } = getAuth(req);
  if (!clerkId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const { origin, destination, targetPrice, currency = "EUR", departureDate, flexibleDates = false } = req.body;

  if (!origin || !destination || targetPrice == null) {
    res.status(400).json({ error: "origin, destination, and targetPrice are required" });
    return;
  }

  try {
    let user = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId)).limit(1).then(r => r[0]);
    if (!user) {
      const [newUser] = await db.insert(usersTable).values({
        clerkId,
        email: `${clerkId}@unknown.com`,
      }).returning();
      user = newUser;
    }

    const [alert] = await db.insert(flightAlertsTable).values({
      userId: user.id,
      origin: origin.toUpperCase(),
      destination: destination.toUpperCase(),
      targetPrice: String(targetPrice),
      currency,
      departureDate: departureDate ?? null,
      flexibleDates,
      isActive: true,
    }).returning();

    res.status(201).json({
      id: alert.id,
      origin: alert.origin,
      destination: alert.destination,
      targetPrice: parseFloat(alert.targetPrice),
      currency: alert.currency,
      currentPrice: null,
      departureDate: alert.departureDate,
      flexibleDates: alert.flexibleDates,
      isActive: alert.isActive,
      lastTriggeredAt: null,
      createdAt: alert.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Error creating alert");
    res.status(500).json({ error: "Failed to create alert" });
  }
});

router.delete("/:id", requireAuth(), async (req, res): Promise<void> => {
  const { userId: clerkId } = getAuth(req);
  if (!clerkId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const alertId = parseInt(req.params.id, 10);

  try {
    const user = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId)).limit(1).then(r => r[0]);
    if (!user) { res.status(404).json({ error: "User not found" }); return; }

    const result = await db.delete(flightAlertsTable)
      .where(and(eq(flightAlertsTable.id, alertId), eq(flightAlertsTable.userId, user.id)));

    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Error deleting alert");
    res.status(500).json({ error: "Failed to delete alert" });
  }
});

export default router;
