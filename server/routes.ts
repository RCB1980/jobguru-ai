import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { isAuthenticated } from "./replitAuth";
import { analyzeGap, generateInterviewQuestion, provideRealtimeFeedback } from "./gemini";
import {
  gapAnalysisRequestSchema,
  simulateInterviewRequestSchema,
  realtimeFeedbackRequestSchema,
  type GapAnalysisResponse,
  type InterviewHistoryItem,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Gap Analysis Endpoint (now saves to database)
  app.post("/api/gap-analysis", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = gapAnalysisRequestSchema.parse(req.body);
      
      // Generate analysis with Gemini
      const result = await analyzeGap(validatedData.cvText, validatedData.targetRole);
      
      // Save to database
      const savedAnalysis = await storage.createGapAnalysis({
        userId,
        cvText: validatedData.cvText,
        targetRole: validatedData.targetRole,
        summary: result.summary,
        hardSkills: result.hardSkills as any,
        softSkills: result.softSkills as any,
      });
      
      // Return with ID and timestamp
      const response: GapAnalysisResponse = {
        id: savedAnalysis.id,
        hardSkills: result.hardSkills,
        softSkills: result.softSkills,
        summary: result.summary,
        targetRole: result.targetRole,
        createdAt: savedAnalysis.createdAt!,
      };
      
      res.json(response);
    } catch (error: any) {
      console.error("Gap analysis error:", error);
      res.status(400).json({ 
        error: "Erro ao processar análise", 
        message: error.message || "Erro desconhecido" 
      });
    }
  });

  // Get gap analysis history
  app.get("/api/gap-analyses", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const analyses = await storage.getGapAnalysesByUser(userId);
      
      // Transform to API response format
      const response = analyses.map(a => ({
        id: a.id,
        targetRole: a.targetRole,
        summary: a.summary,
        hardSkills: a.hardSkills,
        softSkills: a.softSkills,
        createdAt: a.createdAt,
      }));
      
      res.json(response);
    } catch (error: any) {
      console.error("Error fetching gap analyses:", error);
      res.status(500).json({ error: "Erro ao buscar histórico" });
    }
  });

  // Interview Simulation Endpoint (now saves to database)
  app.post("/api/simulate-interview", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = simulateInterviewRequestSchema.parse(req.body);
      
      // Generate question with Gemini
      const question = await generateInterviewQuestion(
        validatedData.role,
        validatedData.history
      );
      
      let interviewId = validatedData.interviewId;
      
      // Create or update interview session
      if (interviewId) {
        // Update existing interview with new history
        await storage.updateInterview(interviewId, {
          history: validatedData.history as any,
        });
      } else {
        // Create new interview session
        const interview = await storage.createInterview({
          userId,
          role: validatedData.role,
          history: validatedData.history as any,
        });
        interviewId = interview.id;
      }
      
      res.json({
        question,
        questionNumber: validatedData.history.length + 1,
        interviewId,
      });
    } catch (error: any) {
      console.error("Interview simulation error:", error);
      res.status(400).json({ 
        error: "Erro ao gerar pergunta", 
        message: error.message || "Erro desconhecido" 
      });
    }
  });

  // Get interview history
  app.get("/api/interviews", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const interviews = await storage.getInterviewsByUser(userId);
      
      res.json(interviews);
    } catch (error: any) {
      console.error("Error fetching interviews:", error);
      res.status(500).json({ error: "Erro ao buscar histórico de entrevistas" });
    }
  });

  // Get specific interview
  app.get("/api/interviews/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const interview = await storage.getInterview(req.params.id);
      
      if (!interview || interview.userId !== userId) {
        return res.status(404).json({ error: "Entrevista não encontrada" });
      }
      
      res.json(interview);
    } catch (error: any) {
      console.error("Error fetching interview:", error);
      res.status(500).json({ error: "Erro ao buscar entrevista" });
    }
  });

  // Realtime Feedback Endpoint (no auth required for now)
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
