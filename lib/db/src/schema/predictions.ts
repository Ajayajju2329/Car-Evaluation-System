import { pgTable, serial, text, numeric, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const predictionsTable = pgTable("predictions", {
  id: serial("id").primaryKey(),
  buying: text("buying").notNull(),
  maint: text("maint").notNull(),
  doors: text("doors").notNull(),
  persons: text("persons").notNull(),
  lug_boot: text("lug_boot").notNull(),
  safety: text("safety").notNull(),
  ruleBasedResult: text("rule_based_result").notNull(),
  mlResult: text("ml_result").notNull(),
  confidence: numeric("confidence", { precision: 5, scale: 4 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertPredictionSchema = createInsertSchema(predictionsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertPrediction = z.infer<typeof insertPredictionSchema>;
export type Prediction = typeof predictionsTable.$inferSelect;
