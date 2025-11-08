import type { Express } from "express";
import { createServer, type Server } from "http";
import { analyzeGap, generateInterviewQuestion, provideRealtimeFeedback } from "./gemini";
import {
  gapAnalysisRequestSchema,
  simulateInterviewRequestSchema,
  realtimeFeedbackRequestSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Gap Analysis Endpoint
  app.post("/api/gap-analysis", async (req, res) => {
    try {
      const validatedData = gapAnalysisRequestSchema.parse(req.body);
      
      const result = await analyzeGap(validatedData.cvText, validatedData.targetRole);
      
      res.json(result);
    } catch (error: any) {
      console.error("Gap analysis error:", error);
      res.status(400).json({ 
        error: "Erro ao processar análise", 
        message: error.message || "Erro desconhecido" 
      });
    }
  });

  // Interview Simulation Endpoint
  app.post("/api/simulate-interview", async (req, res) => {
    try {
      const validatedData = simulateInterviewRequestSchema.parse(req.body);
      
      const question = await generateInterviewQuestion(
        validatedData.role,
        validatedData.history
      );
      
      res.json({
        question,
        questionNumber: validatedData.history.length + 1,
      });
    } catch (error: any) {
      console.error("Interview simulation error:", error);
      res.status(400).json({ 
        error: "Erro ao gerar pergunta", 
        message: error.message || "Erro desconhecido" 
      });
    }
  });

  // Realtime Feedback Endpoint
  app.post("/api/realtime-feedback", async (req, res) => {
    try {
      const validatedData = realtimeFeedbackRequestSchema.parse(req.body);
      
      const result = await provideRealtimeFeedback(
        validatedData.lastQuestion,
        validatedData.userAnswer
      );
      
      res.json(result);
    } catch (error: any) {
      console.error("Realtime feedback error:", error);
      res.status(400).json({ 
        error: "Erro ao processar feedback", 
        message: error.message || "Erro desconhecido" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
