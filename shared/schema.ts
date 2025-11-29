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
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from 'drizzle-zod';

// ============================================================================
// DATABASE SCHEMA (Drizzle ORM)
// ============================================================================

// Session storage table for express-session
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table with custom auth fields
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull().default(sql`gen_random_uuid()`),
  email: varchar("email").notNull().unique(),
  passwordHash: varchar("password_hash"),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  isVerified: boolean("is_verified").default(false).notNull(),
  verificationToken: varchar("verification_token"),
  verificationExpires: timestamp("verification_expires"),
  resetPasswordToken: varchar("reset_password_token"),
  resetPasswordExpires: timestamp("reset_password_expires"),
  provider: varchar("provider"),
  providerId: varchar("provider_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// OAuth accounts table for Google and other providers
export const oauthAccounts = pgTable("oauth_accounts", {
  id: varchar("id").primaryKey().notNull().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  provider: varchar("provider").notNull(),
  providerAccountId: varchar("provider_account_id").notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("IDX_oauth_provider_account").on(table.provider, table.providerAccountId),
]);

export const upsertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
  verificationToken: true,
  verificationExpires: true,
  resetPasswordToken: true,
  resetPasswordExpires: true,
});

export const insertOAuthAccountSchema = createInsertSchema(oauthAccounts).omit({
  id: true,
  createdAt: true,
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
  careerOutlook: jsonb("career_outlook"), // Career trends, automation risk, growth predictions
  skillRoadmap: jsonb("skill_roadmap"), // Timeline-based skill development plan
  learningPlan: jsonb("learning_plan"), // Recommended courses with links and metadata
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
export type OAuthAccount = typeof oauthAccounts.$inferSelect;
export type InsertOAuthAccount = z.infer<typeof insertOAuthAccountSchema>;
export type GapAnalysis = typeof gapAnalyses.$inferSelect;
export type InsertGapAnalysis = typeof gapAnalyses.$inferInsert;
export type Interview = typeof interviews.$inferSelect;
export type InsertInterview = typeof interviews.$inferInsert;

// ============================================================================
// AUTH SCHEMAS
// ============================================================================

export const registerRequestSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres"),
  firstName: z.string().min(2, "Nome é obrigatório"),
  lastName: z.string().min(2, "Sobrenome é obrigatório"),
});

export const loginRequestSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "Senha é obrigatória"),
});

export type RegisterRequest = z.infer<typeof registerRequestSchema>;
export type LoginRequest = z.infer<typeof loginRequestSchema>;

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
  language: z.string().optional(), // User's preferred language for AI responses
});

export const skillGapSchema = z.object({
  skillName: z.string(),
  skillType: z.enum(["hard", "soft"]),
  gapLevel: z.number().min(1).max(5),
  recommendedAction: z.string(),
  description: z.string(),
});

// Career Outlook Schema - Future trends and predictions
export const careerOutlookSchema = z.object({
  marketDemand: z.enum(["growing", "stable", "declining"]),
  growthPercentage: z.number().optional(), // Expected growth % in 2-3 years
  automationRisk: z.enum(["low", "medium", "high"]),
  emergingTechnologies: z.array(z.string()),
  industryTrends: z.array(z.string()),
  opportunities: z.array(z.string()),
  challenges: z.array(z.string()),
  recommendedPositioning: z.string(),
});

// Skill Roadmap Schema - Timeline-based development plan
export const roadmapMilestoneSchema = z.object({
  quarter: z.string(), // e.g., "Q1 2025"
  skills: z.array(z.string()),
  actions: z.array(z.string()),
  expectedOutcome: z.string(),
});

export const skillRoadmapSchema = z.object({
  milestones: z.array(roadmapMilestoneSchema),
  prioritySkills: z.array(z.string()), // Top 3-5 skills to focus on first
  estimatedTimeframe: z.string(), // e.g., "6-12 months"
});

// Learning Plan Schema - Course recommendations
export const recommendedCourseSchema = z.object({
  title: z.string(),
  provider: z.string(), // Coursera, Udemy, Alura, etc.
  url: z.string().url(),
  skillTarget: z.string(), // Which skill this course addresses
  level: z.enum(["beginner", "intermediate", "advanced"]),
  estimatedHours: z.number().optional(),
  cost: z.enum(["free", "paid", "subscription"]),
  format: z.enum(["video", "interactive", "text", "mixed"]).optional(),
});

export const learningPlanSchema = z.object({
  courses: z.array(recommendedCourseSchema),
  totalEstimatedHours: z.number().optional(),
  suggestedOrder: z.array(z.string()), // Course titles in suggested order
});

export const gapAnalysisResponseSchema = z.object({
  id: z.string().optional(),
  hardSkills: z.array(skillGapSchema),
  softSkills: z.array(skillGapSchema),
  summary: z.string(),
  targetRole: z.string(),
  careerOutlook: careerOutlookSchema.optional(),
  skillRoadmap: skillRoadmapSchema.optional(),
  learningPlan: learningPlanSchema.optional(),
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
export type CareerOutlook = z.infer<typeof careerOutlookSchema>;
export type RoadmapMilestone = z.infer<typeof roadmapMilestoneSchema>;
export type SkillRoadmap = z.infer<typeof skillRoadmapSchema>;
export type RecommendedCourse = z.infer<typeof recommendedCourseSchema>;
export type LearningPlan = z.infer<typeof learningPlanSchema>;
export type GapAnalysisResponse = z.infer<typeof gapAnalysisResponseSchema>;

export type InterviewHistoryItem = z.infer<typeof interviewHistoryItemSchema>;
export type SimulateInterviewRequest = z.infer<typeof simulateInterviewRequestSchema>;
export type SimulateInterviewResponse = z.infer<typeof simulateInterviewResponseSchema>;

export type RealtimeFeedbackRequest = z.infer<typeof realtimeFeedbackRequestSchema>;
export type RealtimeFeedbackResponse = z.infer<typeof realtimeFeedbackResponseSchema>;

// Answer Suggestion Schemas
export const answerSuggestionRequestSchema = z.object({
  question: z.string().min(10, "Pergunta muito curta"),
  role: z.string().min(3, "Cargo é obrigatório"),
  language: z.string().optional(), // User's preferred language for AI responses
});

export const answerSuggestionResponseSchema = z.object({
  suggestion: z.string(),
});

export type AnswerSuggestionRequest = z.infer<typeof answerSuggestionRequestSchema>;
export type AnswerSuggestionResponse = z.infer<typeof answerSuggestionResponseSchema>;

// Job Suggestions Schemas
export const jobSuggestionSchema = z.object({
  id: z.string(),
  title: z.string(),
  company: z.string(),
  location: z.string(),
  description: z.string(),
  salary: z.object({
    min: z.number().optional(),
    max: z.number().optional(),
    currency: z.string().optional(),
  }).optional(),
  url: z.string().url(),
  createdAt: z.string(),
  matchScore: z.number().min(0).max(100).optional(), // AI-calculated match percentage
});

export const jobSuggestionsRequestSchema = z.object({
  cvText: z.string().optional(), // Optional if we already have a gap analysis
  gapAnalysisId: z.string().optional(), // Use existing gap analysis
  targetRole: z.string().min(3, "Cargo alvo é obrigatório"),
  country: z.string().min(2).max(2), // ISO 3166-1 country code (e.g., "br", "us", "gb")
  location: z.string().optional(), // City/State/Region (e.g., "São Paulo", "California")
  remote: z.boolean().default(false), // Filter for remote jobs
  resultsPerPage: z.number().min(1).max(50).default(20),
  page: z.number().min(1).default(1),
});

export const jobSuggestionsResponseSchema = z.object({
  jobs: z.array(jobSuggestionSchema),
  totalResults: z.number(),
  page: z.number(),
  resultsPerPage: z.number(),
  targetRole: z.string(),
  location: z.string().optional(),
  country: z.string(),
});

export type JobSuggestion = z.infer<typeof jobSuggestionSchema>;
export type JobSuggestionsRequest = z.infer<typeof jobSuggestionsRequestSchema>;
export type JobSuggestionsResponse = z.infer<typeof jobSuggestionsResponseSchema>;

// ============================================================================
// CV CREATOR SCHEMAS
// ============================================================================

export const createCVRequestSchema = z.object({
  userData: z.string().min(50, "Please provide more information about yourself (minimum 50 characters)"),
  photoBase64: z.string().optional(), // Optional base64 encoded photo
});

export const createCVResponseSchema = z.object({
  markdown: z.string(),
  fileName: z.string(),
});

export type CreateCVRequest = z.infer<typeof createCVRequestSchema>;
export type CreateCVResponse = z.infer<typeof createCVResponseSchema>;
