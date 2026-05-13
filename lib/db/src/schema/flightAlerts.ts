import { pgTable, text, serial, timestamp, integer, boolean, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const flightAlertsTable = pgTable("flight_alerts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  origin: text("origin").notNull(),
  destination: text("destination").notNull(),
  targetPrice: numeric("target_price", { precision: 10, scale: 2 }).notNull(),
  currency: text("currency").notNull().default("EUR"),
  currentPrice: numeric("current_price", { precision: 10, scale: 2 }),
  departureDate: text("departure_date"),
  flexibleDates: boolean("flexible_dates").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  lastTriggeredAt: timestamp("last_triggered_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertFlightAlertSchema = createInsertSchema(flightAlertsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertFlightAlert = z.infer<typeof insertFlightAlertSchema>;
export type FlightAlert = typeof flightAlertsTable.$inferSelect;
