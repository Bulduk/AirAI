import { Router } from "express";
import { requireAuth, getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/me", requireAuth(), async (req, res): Promise<void> => {
  const { userId: clerkId } = getAuth(req);
  if (!clerkId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  try {
    let user = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId)).limit(1).then(r => r[0]);

    if (!user) {
      const email = (req as any).auth?.sessionClaims?.email as string ?? `${clerkId}@unknown.com`;
      const name = (req as any).auth?.sessionClaims?.name as string ?? null;
      const avatarUrl = (req as any).auth?.sessionClaims?.picture as string ?? null;

      const [newUser] = await db.insert(usersTable).values({
        clerkId,
        email,
        name,
        avatarUrl,
      }).returning();
      user = newUser;
    }

    res.json({
      id: user.id,
      clerkId: user.clerkId,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl,
      homeAirport: user.homeAirport,
      createdAt: user.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching user");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
