import { pgTable, text, serial, timestamp, numeric, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const aiAnalysisCacheTable = pgTable("ai_analysis_cache", {
  id: serial("id").primaryKey(),
  cacheKey: text("cache_key").notNull().unique(),
  flightData: jsonb("flight_data").notNull(),
  analysisResult: jsonb("analysis_result").notNull(),
  comfortScore: numeric("comfort_score", { precision: 4, scale: 2 }),
  safetyScore: numeric("safety_score", { precision: 4, scale: 2 }),
  valueScore: numeric("value_score", { precision: 4, scale: 2 }),
  overallScore: numeric("overall_score", { precision: 4, scale: 2 }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export const insertAiAnalysisCacheSchema = createInsertSchema(aiAnalysisCacheTable).omit({ id: true, createdAt: true });
export type InsertAiAnalysisCache = z.infer<typeof insertAiAnalysisCacheSchema>;
export type AiAnalysisCache = typeof aiAnalysisCacheTable.$inferSelect;
