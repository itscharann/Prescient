import { pgTable, text, serial, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const healthReports = pgTable("health_reports", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  fileName: text("file_name").notNull(),
  extractedData: text("extracted_data"),
  analysis: jsonb("analysis"),
  createdAt: text("created_at").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertHealthReportSchema = createInsertSchema(healthReports).pick({
  fileName: true,
  extractedData: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertHealthReport = z.infer<typeof insertHealthReportSchema>;
export type HealthReport = typeof healthReports.$inferSelect;

export type HealthMarker = {
  name: string;
  value: string;
  unit?: string;
  percentageFromRange?: number;
  description: string;
  recommendations: string[];
  status: 'critical' | 'abnormal' | 'normal';
};

export type HealthAnalysis = {
  summary: {
    critical: number;
    abnormal: number;
    normal: number;
  };
  criticalMarkers: HealthMarker[];
  abnormalMarkers: HealthMarker[];
  normalMarkers: HealthMarker[];
};

export type CommunityChannel = {
  name: string;
  icon: string;
  memberCount: number;
  basedOn: string;
  status: 'critical' | 'abnormal';
};
