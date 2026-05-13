import { pgTable, text, serial, timestamp, numeric, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const dealsCacheTable = pgTable("deals_cache", {
  id: serial("id").primaryKey(),
  origin: text("origin").notNull(),
  destination: text("destination").notNull(),
  originCity: text("origin_city"),
  destinationCity: text("destination_city"),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  currency: text("currency").notNull().default("EUR"),
  airline: text("airline").notNull(),
  airlineCode: text("airline_code").notNull(),
  departureDate: text("departure_date").notNull(),
  returnDate: text("return_date"),
  dealType: text("deal_type").notNull().default("cheapest"),
  discount: numeric("discount", { precision: 5, scale: 2 }).notNull().default("0"),
  title: text("title").notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url"),
  isActive: boolean("is_active").notNull().default(true),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertDealsCacheSchema = createInsertSchema(dealsCacheTable).omit({ id: true, createdAt: true });
export type InsertDealsCache = z.infer<typeof insertDealsCacheSchema>;
export type DealsCache = typeof dealsCacheTable.$inferSelect;
