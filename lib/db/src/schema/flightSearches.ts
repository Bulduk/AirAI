import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const flightSearchesTable = pgTable("flight_searches", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  origin: text("origin").notNull(),
  destination: text("destination").notNull(),
  departureDate: text("departure_date").notNull(),
  returnDate: text("return_date"),
  adults: integer("adults").notNull().default(1),
  children: integer("children").notNull().default(0),
  cabinClass: text("cabin_class").notNull().default("economy"),
  tripType: text("trip_type").notNull().default("one_way"),
  flexibleDates: boolean("flexible_dates").notNull().default(false),
  resultsCount: integer("results_count").default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertFlightSearchSchema = createInsertSchema(flightSearchesTable).omit({ id: true, createdAt: true });
export type InsertFlightSearch = z.infer<typeof insertFlightSearchSchema>;
export type FlightSearch = typeof flightSearchesTable.$inferSelect;
