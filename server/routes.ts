import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { isAuthenticated } from "./replitAuth";
import { analyzeGap, generateInterviewQuestion, provideRealtimeFeedback, extractTextFromImage, generateCopilotSuggestion, extractLinkedInProfile, generateCareerOutlook, generateSkillRoadmap, generateAnswerSuggestion, generateCVWithAI, convertCVToDocx } from "./gemini";
import { searchCourses, generateSuggestedOrder } from "./courseService";
import { searchJobs, calculateMatchScore, transformAdzunaJob } from "./adzuna";
import {
  gapAnalysisRequestSchema,
  simulateInterviewRequestSchema,
  realtimeFeedbackRequestSchema,
  answerSuggestionRequestSchema,
  jobSuggestionsRequestSchema,
  createCVRequestSchema,
  WHITELISTED_EMAILS,
  type GapAnalysisResponse,
  type InterviewHistoryItem,
  type JobSuggestion,
  type SkillGap,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userEmail = req.user.claims.email || "";
      const user = await storage.getUser(userId);
      
      // Check if user email is in whitelist for full access
      const isWhitelisted = WHITELISTED_EMAILS.includes(userEmail.toLowerCase());
      
      res.json({
        ...user,
        isWhitelisted,
        hasPremiumAccess: isWhitelisted || user?.isPremium === 1,
      });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Extract text from CV image
  app.post("/api/extract-cv-text", isAuthenticated, async (req: any, res) => {
    console.log('[API] /api/extract-cv-text - Request received');
    try {
      const { imageData, mimeType } = req.body;
      console.log('[API] imageData length:', imageData?.length, 'MIME type:', mimeType);
      
      if (!imageData || typeof imageData !== 'string') {
        console.error('[API] Invalid imageData');
        return res.status(400).json({ error: "Imagem inválida" });
      }

      // Validate MIME type
      const validMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!mimeType || !validMimeTypes.includes(mimeType)) {
        console.error('[API] Invalid MIME type:', mimeType);
        return res.status(400).json({ error: "Tipo de imagem não suportado. Use JPG, PNG ou WEBP." });
      }

      // Validate base64 size (approximate, 10MB limit)
      const sizeInBytes = (imageData.length * 3) / 4;
      console.log('[API] Image size:', (sizeInBytes / 1024 / 1024).toFixed(2), 'MB');
      
      if (sizeInBytes > 10 * 1024 * 1024) {
        console.error('[API] Image too large:', sizeInBytes);
        return res.status(400).json({ error: "Imagem muito grande. Tamanho máximo: 10MB" });
      }

      console.log('[API] Calling Gemini Vision OCR...');
      // Extract text using Gemini Vision with correct MIME type
      const extractedText = await extractTextFromImage(imageData, mimeType);
      console.log('[API] Text extraction successful, length:', extractedText.length);
      
      res.json({ text: extractedText });
    } catch (error: any) {
      console.error("[API] Text extraction error:", error);
      res.status(500).json({ 
        error: "Erro ao extrair texto", 
        message: error.message || "Erro desconhecido" 
      });
    }
  });

  // Extract LinkedIn profile from screenshot
  app.post("/api/extract-linkedin-profile", isAuthenticated, async (req: any, res) => {
    console.log('[API] /api/extract-linkedin-profile - Request received');
    try {
      const { imageData, mimeType } = req.body;
      console.log('[API] imageData length:', imageData?.length, 'MIME type:', mimeType);
      
      if (!imageData || typeof imageData !== 'string') {
        console.error('[API] Invalid imageData');
        return res.status(400).json({ error: "Imagem inválida" });
      }

      // Validate MIME type
      const validMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!mimeType || !validMimeTypes.includes(mimeType)) {
        console.error('[API] Invalid MIME type:', mimeType);
        return res.status(400).json({ error: "Tipo de imagem não suportado. Use JPG, PNG ou WEBP." });
      }

      // Validate base64 size (approximate, 10MB limit)
      const sizeInBytes = (imageData.length * 3) / 4;
      console.log('[API] Image size:', (sizeInBytes / 1024 / 1024).toFixed(2), 'MB');
      
      if (sizeInBytes > 10 * 1024 * 1024) {
        console.error('[API] Image too large:', sizeInBytes);
        return res.status(400).json({ error: "Imagem muito grande. Tamanho máximo: 10MB" });
      }

      console.log('[API] Calling Gemini Vision for LinkedIn profile extraction...');
      const linkedinData = await extractLinkedInProfile(imageData, mimeType);
      console.log('[API] LinkedIn extraction successful');
      
      res.json({ linkedinData });
    } catch (error: any) {
      console.error("[API] LinkedIn extraction error:", error);
      res.status(500).json({ 
        error: "Erro ao extrair dados do LinkedIn", 
        message: error.message || "Erro desconhecido" 
      });
    }
  });

  // Gap Analysis Endpoint (comprehensive career insights)
  app.post("/api/gap-analysis", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = gapAnalysisRequestSchema.parse(req.body);
      
      console.log('[API] Starting comprehensive gap analysis for:', validatedData.targetRole, 'Language:', validatedData.language || 'auto');
      
      // Step 1: Generate core skill gap analysis (required)
      const result = await analyzeGap(
        validatedData.cvText, 
        validatedData.targetRole,
        validatedData.linkedinData,
        validatedData.language
      );
      
      // Step 2: Generate additional insights in parallel (with error handling)
      const [careerOutlookResult, skillRoadmapResult, coursesResult] = await Promise.allSettled([
        // Career outlook - market trends and future predictions
        generateCareerOutlook(
          validatedData.cvText,
          validatedData.targetRole,
          validatedData.linkedinData,
          validatedData.language
        ),
        
        // Skill roadmap - timeline-based development plan
        generateSkillRoadmap(
          validatedData.cvText,
          validatedData.targetRole,
          result.hardSkills,
          result.softSkills,
          validatedData.linkedinData,
          validatedData.language
        ),
        
        // Course recommendations - based on skill gaps
        (async () => {
          const allSkills = [
            ...result.hardSkills.map(s => s.skillName),
            ...result.softSkills.map(s => s.skillName)
          ];
          const courses = await searchCourses(allSkills, validatedData.targetRole);
          return {
            courses,
            totalEstimatedHours: courses.reduce((sum, c) => sum + (c.estimatedHours || 15), 0),
            suggestedOrder: generateSuggestedOrder(courses)
          };
        })()
      ]);
      
      // Extract results or handle errors gracefully
      const careerOutlook = careerOutlookResult.status === 'fulfilled' ? careerOutlookResult.value : undefined;
      const skillRoadmap = skillRoadmapResult.status === 'fulfilled' ? skillRoadmapResult.value : undefined;
      const learningPlan = coursesResult.status === 'fulfilled' ? coursesResult.value : undefined;
      
      // Log any failures
      if (careerOutlookResult.status === 'rejected') {
        console.error('[API] Career outlook generation failed:', careerOutlookResult.reason);
      }
      if (skillRoadmapResult.status === 'rejected') {
        console.error('[API] Skill roadmap generation failed:', skillRoadmapResult.reason);
      }
      if (coursesResult.status === 'rejected') {
        console.error('[API] Course search failed:', coursesResult.reason);
      }
      
      console.log('[API] Analysis complete - Career outlook:', !!careerOutlook, 'Roadmap:', !!skillRoadmap, 'Courses:', learningPlan?.courses.length || 0);
      
      // Save to database with all insights
      const savedAnalysis = await storage.createGapAnalysis({
        userId,
        cvText: validatedData.cvText,
        targetRole: validatedData.targetRole,
        linkedinUrl: validatedData.linkedinUrl,
        linkedinData: validatedData.linkedinData as any,
        summary: result.summary,
        hardSkills: result.hardSkills as any,
        softSkills: result.softSkills as any,
        careerOutlook: careerOutlook as any,
        skillRoadmap: skillRoadmap as any,
        learningPlan: learningPlan as any,
      });
      
      // Return comprehensive response
      const response: GapAnalysisResponse = {
        id: savedAnalysis.id,
        hardSkills: result.hardSkills,
        softSkills: result.softSkills,
        summary: result.summary,
        targetRole: result.targetRole,
        careerOutlook,
        skillRoadmap,
        learningPlan,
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

  // Get gap analysis history (with comprehensive insights)
  app.get("/api/gap-analyses", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const analyses = await storage.getGapAnalysesByUser(userId);
      
      // Transform to API response format with all fields
      const response = analyses.map(a => ({
        id: a.id,
        targetRole: a.targetRole,
        summary: a.summary,
        hardSkills: a.hardSkills,
        softSkills: a.softSkills,
        careerOutlook: a.careerOutlook,
        skillRoadmap: a.skillRoadmap,
        learningPlan: a.learningPlan,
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

  // Copilot Suggestion Endpoint (live interview assistance)
  app.post("/api/copilot-suggestion", isAuthenticated, async (req: any, res) => {
    console.log('[API] /api/copilot-suggestion - Request received');
    try {
      const { question, targetRole } = req.body;
      console.log('[API] Question:', question?.substring(0, 50), 'Role:', targetRole);
      
      if (!question || typeof question !== 'string' || question.length < 5) {
        return res.status(400).json({ error: "Pergunta inválida ou muito curta" });
      }

      if (!targetRole || typeof targetRole !== 'string') {
        return res.status(400).json({ error: "Cargo alvo é obrigatório" });
      }

      console.log('[API] Generating copilot suggestion...');
      const suggestion = await generateCopilotSuggestion(question, targetRole);
      console.log('[API] Suggestion generated successfully');
      
      res.json({ suggestion });
    } catch (error: any) {
      console.error("[API] Copilot suggestion error:", error);
      res.status(500).json({ 
        error: "Erro ao gerar sugestão", 
        message: error.message || "Erro desconhecido" 
      });
    }
  });

  // Answer Suggestion Endpoint (interview practice - educational STAR method)
  app.post("/api/interview/suggest-answer", isAuthenticated, async (req: any, res) => {
    console.log('[API] /api/interview/suggest-answer - Request received');
    try {
      const validatedData = answerSuggestionRequestSchema.parse(req.body);
      console.log('[API] Question:', validatedData.question.substring(0, 50), 'Role:', validatedData.role);
      
      console.log('[API] Generating educational answer suggestion...');
      const suggestion = await generateAnswerSuggestion(
        validatedData.question,
        validatedData.role,
        validatedData.language
      );
      console.log('[API] Suggestion generated successfully');
      
      res.json({ suggestion });
    } catch (error: any) {
      console.error("[API] Answer suggestion error:", error);
      res.status(400).json({ 
        error: "Erro ao gerar sugestão", 
        message: error.message || "Erro desconhecido" 
      });
    }
  });

  // Job Suggestions Endpoint (AI-matched job search based on CV)
  app.post("/api/job-suggestions", isAuthenticated, async (req: any, res) => {
    console.log('[API] /api/job-suggestions - Request received');
    try {
      const userId = req.user.claims.sub;
      const validatedData = jobSuggestionsRequestSchema.parse(req.body);
      
      console.log('[API] Job search params:', {
        targetRole: validatedData.targetRole,
        country: validatedData.country,
        location: validatedData.location,
        remote: validatedData.remote,
        page: validatedData.page,
      });

      // Extract user skills from gap analysis or CV
      let userSkills: string[] = [];
      let cvText = validatedData.cvText || "";

      // If gapAnalysisId provided, fetch existing gap analysis
      if (validatedData.gapAnalysisId) {
        console.log('[API] Fetching gap analysis:', validatedData.gapAnalysisId);
        const gapAnalyses = await storage.getGapAnalysesByUser(userId);
        const gapAnalysis = gapAnalyses.find((ga: any) => ga.id === validatedData.gapAnalysisId);
        
        if (gapAnalysis) {
          cvText = gapAnalysis.cvText;
          // Extract skill names from gap analysis
          const hardSkills = (gapAnalysis.hardSkills as SkillGap[]) || [];
          const softSkills = (gapAnalysis.softSkills as SkillGap[]) || [];
          userSkills = [
            ...hardSkills.map(s => s.skillName),
            ...softSkills.map(s => s.skillName),
          ];
          console.log('[API] Extracted', userSkills.length, 'skills from gap analysis');
        }
      }

      // If no skills from gap analysis, extract basic keywords from CV text
      if (userSkills.length === 0 && cvText) {
        // Simple keyword extraction (can be enhanced with NLP later)
        const commonSkills = [
          'javascript', 'typescript', 'react', 'node', 'python', 'java', 'sql',
          'aws', 'docker', 'kubernetes', 'git', 'agile', 'scrum', 'leadership',
          'communication', 'teamwork', 'problem solving', 'design', 'ui', 'ux',
        ];
        userSkills = commonSkills.filter(skill => 
          cvText.toLowerCase().includes(skill.toLowerCase())
        );
        console.log('[API] Extracted', userSkills.length, 'skills from CV text');
      }

      // Search jobs using Adzuna API
      console.log('[API] Calling Adzuna API...');
      const adzunaResponse = await searchJobs({
        country: validatedData.country,
        what: validatedData.targetRole,
        where: validatedData.location,
        remote: validatedData.remote,
        page: validatedData.page,
        resultsPerPage: validatedData.resultsPerPage,
      });

      // Transform and score job results
      const jobs: JobSuggestion[] = adzunaResponse.results.map(job => {
        const matchScore = calculateMatchScore(job, userSkills, validatedData.targetRole);
        return transformAdzunaJob(job, matchScore);
      });

      // Sort by match score (descending)
      jobs.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));

      console.log('[API] Returning', jobs.length, 'jobs with match scores');

      res.json({
        jobs,
        totalResults: adzunaResponse.count,
        page: validatedData.page,
        resultsPerPage: validatedData.resultsPerPage,
        targetRole: validatedData.targetRole,
        location: validatedData.location,
        country: validatedData.country,
      });
    } catch (error: any) {
      console.error("[API] Job suggestions error:", error);
      
      // Check if it's an Adzuna credentials error
      if (error.message?.includes("credentials not configured")) {
        return res.status(503).json({ 
          error: "Serviço de vagas não configurado", 
          message: "As credenciais da API de vagas ainda não foram configuradas. Entre em contato com o administrador.",
        });
      }
      
      res.status(500).json({ 
        error: "Erro ao buscar vagas", 
        message: error.message || "Erro desconhecido" 
      });
    }
  });

  // Generate CV text only (for preview)
  app.post("/api/generate-cv", isAuthenticated, async (req: any, res) => {
    console.log('[API] /api/generate-cv - Request received');
    try {
      const validatedData = createCVRequestSchema.parse(req.body);
      const userId = req.user.claims.sub;
      const userEmail = req.user.claims.email || "";
      
      console.log('[API] Generating CV text for user:', userId);
      console.log('[API] User data length:', validatedData.userData.length);

      // Generate CV text using Gemini AI
      const cvText = await generateCVWithAI(validatedData.userData, validatedData.photoBase64, userEmail);
      
      console.log('[API] CV text generated, length:', cvText.length);
      
      // Return as plain text
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.send(cvText);
    } catch (error: any) {
      console.error("[API] Generate CV text error:", error);
      res.status(500).json({ 
        error: "Erro ao gerar currículo", 
        message: error.message || "Erro desconhecido" 
      });
    }
  });

  // CV Creator Endpoint (Generate professional CV with AI in .docx format)
  app.post("/api/create-cv", isAuthenticated, async (req: any, res) => {
    console.log('[API] /api/create-cv - Request received');
    try {
      const validatedData = createCVRequestSchema.parse(req.body);
      const userId = req.user.claims.sub;
      const userEmail = req.user.claims.email || "";
      
      console.log('[API] Generating CV for user:', userId);
      console.log('[API] User data length:', validatedData.userData.length);
      console.log('[API] Has photo:', !!validatedData.photoBase64);

      // Generate CV text using Gemini AI
      const cvText = await generateCVWithAI(validatedData.userData, validatedData.photoBase64, userEmail);
      
      console.log('[API] CV text generated, length:', cvText.length);
      
      // Convert to .docx format with embedded photo
      const docxBuffer = await convertCVToDocx(cvText, validatedData.photoBase64);
      
      // Generate filename with timestamp
      const timestamp = new Date().toISOString().split('T')[0];
      const fileName = `Curriculo_${timestamp}.docx`;
      
      console.log('[API] CV converted to .docx successfully, size:', docxBuffer.length, 'bytes');

      // Set headers for file download
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      res.setHeader('Content-Length', docxBuffer.length);
      
      // Send binary file
      res.send(docxBuffer);
    } catch (error: any) {
      console.error("[API] CV creation error:", error);
      res.status(500).json({ 
        error: "Erro ao criar currículo", 
        message: error.message || "Erro desconhecido" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
