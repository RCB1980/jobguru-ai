import { z } from "zod";

// Gap Analysis Schemas
export const gapAnalysisRequestSchema = z.object({
  cvText: z.string().min(50, "CV deve ter pelo menos 50 caracteres"),
  targetRole: z.string().min(3, "Cargo alvo é obrigatório"),
});

export const skillGapSchema = z.object({
  skillName: z.string(),
  skillType: z.enum(["hard", "soft"]),
  gapLevel: z.number().min(1).max(5),
  recommendedAction: z.string(),
  description: z.string(),
});

export const gapAnalysisResponseSchema = z.object({
  hardSkills: z.array(skillGapSchema),
  softSkills: z.array(skillGapSchema),
  summary: z.string(),
  targetRole: z.string(),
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
});

export const simulateInterviewResponseSchema = z.object({
  question: z.string(),
  questionNumber: z.number(),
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
export type GapAnalysisRequest = z.infer<typeof gapAnalysisRequestSchema>;
export type SkillGap = z.infer<typeof skillGapSchema>;
export type GapAnalysisResponse = z.infer<typeof gapAnalysisResponseSchema>;

export type InterviewHistoryItem = z.infer<typeof interviewHistoryItemSchema>;
export type SimulateInterviewRequest = z.infer<typeof simulateInterviewRequestSchema>;
export type SimulateInterviewResponse = z.infer<typeof simulateInterviewResponseSchema>;

export type RealtimeFeedbackRequest = z.infer<typeof realtimeFeedbackRequestSchema>;
export type RealtimeFeedbackResponse = z.infer<typeof realtimeFeedbackResponseSchema>;
