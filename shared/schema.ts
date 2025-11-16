import { z } from "zod";
import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from 'drizzle-zod';

// ============================================================================
// DATABASE SCHEMA (Drizzle ORM)
// ============================================================================

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").notNull().unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const upsertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
});

// Gap Analysis history table
export const gapAnalyses = pgTable("gap_analyses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  cvText: text("cv_text").notNull(),
  targetRole: varchar("target_role", { length: 255 }).notNull(),
  linkedinUrl: varchar("linkedin_url", { length: 500 }),
  linkedinData: jsonb("linkedin_data"), // Extracted LinkedIn profile data from screenshot
  summary: text("summary").notNull(),
  hardSkills: jsonb("hard_skills").notNull(), // Array of SkillGap
  softSkills: jsonb("soft_skills").notNull(), // Array of SkillGap
  createdAt: timestamp("created_at").defaultNow(),
});

// Interview sessions table
export const interviews = pgTable("interviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: varchar("role", { length: 255 }).notNull(),
  history: jsonb("history").notNull(), // Array of {question, answer, timestamp}
  score: integer("score"), // For future skill scoring system
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Types from database tables
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type GapAnalysis = typeof gapAnalyses.$inferSelect;
export type InsertGapAnalysis = typeof gapAnalyses.$inferInsert;
export type Interview = typeof interviews.$inferSelect;
export type InsertInterview = typeof interviews.$inferInsert;

// ============================================================================
// API REQUEST/RESPONSE SCHEMAS (Zod)
// ============================================================================

// LinkedIn Profile Data Schema (extracted from screenshots or manual entry)
export const linkedinProfileDataSchema = z.object({
  headline: z.string().optional(),
  about: z.string().optional(),
  experience: z.array(z.object({
    title: z.string(),
    company: z.string(),
    duration: z.string().optional(),
    description: z.string().optional(),
  })).optional(),
  education: z.array(z.object({
    school: z.string(),
    degree: z.string().optional(),
    field: z.string().optional(),
  })).optional(),
  skills: z.array(z.string()).optional(),
  extractedFrom: z.enum(["screenshot", "manual"]).optional(),
});

// Gap Analysis Schemas
export const gapAnalysisRequestSchema = z.object({
  cvText: z.string().min(50, "CV deve ter pelo menos 50 caracteres"),
  targetRole: z.string().min(3, "Cargo alvo é obrigatório"),
  linkedinUrl: z.string().url("URL do LinkedIn inválida").optional().or(z.literal("")),
  linkedinData: linkedinProfileDataSchema.optional(),
});

export const skillGapSchema = z.object({
  skillName: z.string(),
  skillType: z.enum(["hard", "soft"]),
  gapLevel: z.number().min(1).max(5),
  recommendedAction: z.string(),
  description: z.string(),
});

export const gapAnalysisResponseSchema = z.object({
  id: z.string().optional(),
  hardSkills: z.array(skillGapSchema),
  softSkills: z.array(skillGapSchema),
  summary: z.string(),
  targetRole: z.string(),
  createdAt: z.date().optional(),
});

// Interview Simulator Schemas
export const interviewHistoryItemSchema = z.object({
  question: z.string(),
  answer: z.string(),
  timestamp: z.string(),
});

export const simulateInterviewRequestSchema = z.object({
  role: z.string().min(3, "Cargo é obrigatório"),
  history: z.array(interviewHistoryItemSchema).default([]),
  interviewId: z.string().optional(), // For continuing existing interview
});

export const simulateInterviewResponseSchema = z.object({
  question: z.string(),
  questionNumber: z.number(),
  interviewId: z.string().optional(),
});

// Real-time Feedback Schemas
export const realtimeFeedbackRequestSchema = z.object({
  lastQuestion: z.string(),
  userAnswer: z.string().min(10, "Resposta muito curta"),
});

export const realtimeFeedbackResponseSchema = z.object({
  feedback: z.string(),
  feedbackType: z.enum(["ok", "improvement"]),
  isGood: z.boolean(),
});

// TypeScript Types
export type LinkedInProfileData = z.infer<typeof linkedinProfileDataSchema>;
export type GapAnalysisRequest = z.infer<typeof gapAnalysisRequestSchema>;
export type SkillGap = z.infer<typeof skillGapSchema>;
export type GapAnalysisResponse = z.infer<typeof gapAnalysisResponseSchema>;

export type InterviewHistoryItem = z.infer<typeof interviewHistoryItemSchema>;
export type SimulateInterviewRequest = z.infer<typeof simulateInterviewRequestSchema>;
export type SimulateInterviewResponse = z.infer<typeof simulateInterviewResponseSchema>;

export type RealtimeFeedbackRequest = z.infer<typeof realtimeFeedbackRequestSchema>;
export type RealtimeFeedbackResponse = z.infer<typeof realtimeFeedbackResponseSchema>;
