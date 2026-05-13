import { pgTable, text, serial, timestamp, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const airlineScoresTable = pgTable("airline_scores", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  logoUrl: text("logo_url"),
  overallScore: numeric("overall_score", { precision: 4, scale: 2 }).notNull().default("0"),
  comfortScore: numeric("comfort_score", { precision: 4, scale: 2 }).notNull().default("0"),
  safetyScore: numeric("safety_score", { precision: 4, scale: 2 }).notNull().default("0"),
  valueScore: numeric("value_score", { precision: 4, scale: 2 }).notNull().default("0"),
  reliabilityScore: numeric("reliability_score", { precision: 4, scale: 2 }).notNull().default("0"),
  aiSummary: text("ai_summary").notNull().default(""),
  seatComfortSummary: text("seat_comfort_summary").notNull().default(""),
  cancellationReputation: text("cancellation_reputation").notNull().default(""),
  baggagePolicy: text("baggage_policy").notNull().default(""),
  longHaulVerdict: text("long_haul_verdict").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertAirlineScoreSchema = createInsertSchema(airlineScoresTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAirlineScore = z.infer<typeof insertAirlineScoreSchema>;
export type AirlineScore = typeof airlineScoresTable.$inferSelect;
