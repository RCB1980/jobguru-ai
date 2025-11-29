var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server/index.ts
import express2 from "express";
import path3 from "path";
import fs2 from "fs";

// server/routes.ts
import { createServer } from "http";

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  answerSuggestionRequestSchema: () => answerSuggestionRequestSchema,
  answerSuggestionResponseSchema: () => answerSuggestionResponseSchema,
  careerOutlookSchema: () => careerOutlookSchema,
  createCVRequestSchema: () => createCVRequestSchema,
  createCVResponseSchema: () => createCVResponseSchema,
  gapAnalyses: () => gapAnalyses,
  gapAnalysisRequestSchema: () => gapAnalysisRequestSchema,
  gapAnalysisResponseSchema: () => gapAnalysisResponseSchema,
  interviewHistoryItemSchema: () => interviewHistoryItemSchema,
  interviews: () => interviews,
  jobSuggestionSchema: () => jobSuggestionSchema,
  jobSuggestionsRequestSchema: () => jobSuggestionsRequestSchema,
  jobSuggestionsResponseSchema: () => jobSuggestionsResponseSchema,
  learningPlanSchema: () => learningPlanSchema,
  linkedinProfileDataSchema: () => linkedinProfileDataSchema,
  loginUserSchema: () => loginUserSchema,
  realtimeFeedbackRequestSchema: () => realtimeFeedbackRequestSchema,
  realtimeFeedbackResponseSchema: () => realtimeFeedbackResponseSchema,
  recommendedCourseSchema: () => recommendedCourseSchema,
  registerUserSchema: () => registerUserSchema,
  roadmapMilestoneSchema: () => roadmapMilestoneSchema,
  sessions: () => sessions,
  simulateInterviewRequestSchema: () => simulateInterviewRequestSchema,
  simulateInterviewResponseSchema: () => simulateInterviewResponseSchema,
  skillGapSchema: () => skillGapSchema,
  skillRoadmapSchema: () => skillRoadmapSchema,
  upsertUserSchema: () => upsertUserSchema,
  users: () => users
});
import { z } from "zod";
import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
var sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull()
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);
var users = pgTable("users", {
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
  provider: varchar("provider").default("email"),
  // 'email', 'google', 'replit'
  providerId: varchar("provider_id"),
  // External provider ID
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var upsertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true
});
var registerUserSchema = z.object({
  email: z.string().email("Email inv\xE1lido"),
  password: z.string().min(8, "Senha deve ter no m\xEDnimo 8 caracteres"),
  firstName: z.string().min(1, "Nome \xE9 obrigat\xF3rio"),
  lastName: z.string().optional()
});
var loginUserSchema = z.object({
  email: z.string().email("Email inv\xE1lido"),
  password: z.string().min(1, "Senha \xE9 obrigat\xF3ria")
});
var gapAnalyses = pgTable("gap_analyses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  cvText: text("cv_text").notNull(),
  targetRole: varchar("target_role", { length: 255 }).notNull(),
  linkedinUrl: varchar("linkedin_url", { length: 500 }),
  linkedinData: jsonb("linkedin_data"),
  // Extracted LinkedIn profile data from screenshot
  summary: text("summary").notNull(),
  hardSkills: jsonb("hard_skills").notNull(),
  // Array of SkillGap
  softSkills: jsonb("soft_skills").notNull(),
  // Array of SkillGap
  careerOutlook: jsonb("career_outlook"),
  // Career trends, automation risk, growth predictions
  skillRoadmap: jsonb("skill_roadmap"),
  // Timeline-based skill development plan
  learningPlan: jsonb("learning_plan"),
  // Recommended courses with links and metadata
  createdAt: timestamp("created_at").defaultNow()
});
var interviews = pgTable("interviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: varchar("role", { length: 255 }).notNull(),
  history: jsonb("history").notNull(),
  // Array of {question, answer, timestamp}
  score: integer("score"),
  // For future skill scoring system
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var linkedinProfileDataSchema = z.object({
  headline: z.string().optional(),
  about: z.string().optional(),
  experience: z.array(z.object({
    title: z.string(),
    company: z.string(),
    duration: z.string().optional(),
    description: z.string().optional()
  })).optional(),
  education: z.array(z.object({
    school: z.string(),
    degree: z.string().optional(),
    field: z.string().optional()
  })).optional(),
  skills: z.array(z.string()).optional(),
  extractedFrom: z.enum(["screenshot", "manual"]).optional()
});
var gapAnalysisRequestSchema = z.object({
  cvText: z.string().min(50, "CV deve ter pelo menos 50 caracteres"),
  targetRole: z.string().min(3, "Cargo alvo \xE9 obrigat\xF3rio"),
  linkedinUrl: z.string().url("URL do LinkedIn inv\xE1lida").optional().or(z.literal("")),
  linkedinData: linkedinProfileDataSchema.optional(),
  language: z.string().optional()
  // User's preferred language for AI responses
});
var skillGapSchema = z.object({
  skillName: z.string(),
  skillType: z.enum(["hard", "soft"]),
  gapLevel: z.number().min(1).max(5),
  recommendedAction: z.string(),
  description: z.string()
});
var careerOutlookSchema = z.object({
  marketDemand: z.enum(["growing", "stable", "declining"]),
  growthPercentage: z.number().optional(),
  // Expected growth % in 2-3 years
  automationRisk: z.enum(["low", "medium", "high"]),
  emergingTechnologies: z.array(z.string()),
  industryTrends: z.array(z.string()),
  opportunities: z.array(z.string()),
  challenges: z.array(z.string()),
  recommendedPositioning: z.string()
});
var roadmapMilestoneSchema = z.object({
  quarter: z.string(),
  // e.g., "Q1 2025"
  skills: z.array(z.string()),
  actions: z.array(z.string()),
  expectedOutcome: z.string()
});
var skillRoadmapSchema = z.object({
  milestones: z.array(roadmapMilestoneSchema),
  prioritySkills: z.array(z.string()),
  // Top 3-5 skills to focus on first
  estimatedTimeframe: z.string()
  // e.g., "6-12 months"
});
var recommendedCourseSchema = z.object({
  title: z.string(),
  provider: z.string(),
  // Coursera, Udemy, Alura, etc.
  url: z.string().url(),
  skillTarget: z.string(),
  // Which skill this course addresses
  level: z.enum(["beginner", "intermediate", "advanced"]),
  estimatedHours: z.number().optional(),
  cost: z.enum(["free", "paid", "subscription"]),
  format: z.enum(["video", "interactive", "text", "mixed"]).optional()
});
var learningPlanSchema = z.object({
  courses: z.array(recommendedCourseSchema),
  totalEstimatedHours: z.number().optional(),
  suggestedOrder: z.array(z.string())
  // Course titles in suggested order
});
var gapAnalysisResponseSchema = z.object({
  id: z.string().optional(),
  hardSkills: z.array(skillGapSchema),
  softSkills: z.array(skillGapSchema),
  summary: z.string(),
  targetRole: z.string(),
  careerOutlook: careerOutlookSchema.optional(),
  skillRoadmap: skillRoadmapSchema.optional(),
  learningPlan: learningPlanSchema.optional(),
  createdAt: z.date().optional()
});
var interviewHistoryItemSchema = z.object({
  question: z.string(),
  answer: z.string(),
  timestamp: z.string()
});
var simulateInterviewRequestSchema = z.object({
  role: z.string().min(3, "Cargo \xE9 obrigat\xF3rio"),
  history: z.array(interviewHistoryItemSchema).default([]),
  interviewId: z.string().optional()
  // For continuing existing interview
});
var simulateInterviewResponseSchema = z.object({
  question: z.string(),
  questionNumber: z.number(),
  interviewId: z.string().optional()
});
var realtimeFeedbackRequestSchema = z.object({
  lastQuestion: z.string(),
  userAnswer: z.string().min(10, "Resposta muito curta")
});
var realtimeFeedbackResponseSchema = z.object({
  feedback: z.string(),
  feedbackType: z.enum(["ok", "improvement"]),
  isGood: z.boolean()
});
var answerSuggestionRequestSchema = z.object({
  question: z.string().min(10, "Pergunta muito curta"),
  role: z.string().min(3, "Cargo \xE9 obrigat\xF3rio"),
  language: z.string().optional()
  // User's preferred language for AI responses
});
var answerSuggestionResponseSchema = z.object({
  suggestion: z.string()
});
var jobSuggestionSchema = z.object({
  id: z.string(),
  title: z.string(),
  company: z.string(),
  location: z.string(),
  description: z.string(),
  salary: z.object({
    min: z.number().optional(),
    max: z.number().optional(),
    currency: z.string().optional()
  }).optional(),
  url: z.string().url(),
  createdAt: z.string(),
  matchScore: z.number().min(0).max(100).optional()
  // AI-calculated match percentage
});
var jobSuggestionsRequestSchema = z.object({
  cvText: z.string().optional(),
  // Optional if we already have a gap analysis
  gapAnalysisId: z.string().optional(),
  // Use existing gap analysis
  targetRole: z.string().min(3, "Cargo alvo \xE9 obrigat\xF3rio"),
  country: z.string().min(2).max(2),
  // ISO 3166-1 country code (e.g., "br", "us", "gb")
  location: z.string().optional(),
  // City/State/Region (e.g., "São Paulo", "California")
  remote: z.boolean().default(false),
  // Filter for remote jobs
  resultsPerPage: z.number().min(1).max(50).default(20),
  page: z.number().min(1).default(1)
});
var jobSuggestionsResponseSchema = z.object({
  jobs: z.array(jobSuggestionSchema),
  totalResults: z.number(),
  page: z.number(),
  resultsPerPage: z.number(),
  targetRole: z.string(),
  location: z.string().optional(),
  country: z.string()
});
var createCVRequestSchema = z.object({
  userData: z.string().min(50, "Please provide more information about yourself (minimum 50 characters)"),
  photoBase64: z.string().optional()
  // Optional base64 encoded photo
});
var createCVResponseSchema = z.object({
  markdown: z.string(),
  fileName: z.string()
});

// server/db.ts
import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
neonConfig.webSocketConstructor = ws;
if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?"
  );
}
var pool = new Pool({ connectionString: process.env.DATABASE_URL });
var db = drizzle({ client: pool, schema: schema_exports });

// server/storage.ts
import { eq, desc, and } from "drizzle-orm";
var DatabaseStorage = class {
  // User operations
  async getUser(id) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  async getUserByEmail(email) {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }
  async getUserByVerificationToken(token) {
    const [user] = await db.select().from(users).where(eq(users.verificationToken, token));
    return user;
  }
  async getUserByProviderId(provider, providerId) {
    const [user] = await db.select().from(users).where(and(eq(users.provider, provider), eq(users.providerId, providerId)));
    return user;
  }
  async updateUserProvider(id, provider, providerId) {
    await db.update(users).set({
      provider,
      providerId,
      updatedAt: /* @__PURE__ */ new Date()
    }).where(eq(users.id, id));
  }
  async createUser(userData) {
    const [user] = await db.insert(users).values({
      id: userData.id,
      email: userData.email,
      passwordHash: userData.passwordHash || null,
      firstName: userData.firstName || null,
      lastName: userData.lastName || null,
      profileImageUrl: userData.profileImageUrl || null,
      isVerified: userData.isVerified ?? false,
      verificationToken: userData.verificationToken || null,
      verificationExpires: userData.verificationExpires || null,
      provider: userData.provider || "email",
      providerId: userData.providerId || null
    }).returning();
    return user;
  }
  async verifyUser(id) {
    await db.update(users).set({
      isVerified: true,
      verificationToken: null,
      verificationExpires: null,
      updatedAt: /* @__PURE__ */ new Date()
    }).where(eq(users.id, id));
  }
  async updateVerificationToken(id, token, expires) {
    await db.update(users).set({
      verificationToken: token,
      verificationExpires: expires,
      updatedAt: /* @__PURE__ */ new Date()
    }).where(eq(users.id, id));
  }
  async upsertUser(userData) {
    const [user] = await db.insert(users).values(userData).onConflictDoUpdate({
      target: users.id,
      set: {
        ...userData,
        updatedAt: /* @__PURE__ */ new Date()
      }
    }).returning();
    return user;
  }
  // Gap Analysis operations
  async createGapAnalysis(analysis) {
    const [result] = await db.insert(gapAnalyses).values(analysis).returning();
    return result;
  }
  async getGapAnalysesByUser(userId) {
    return await db.select().from(gapAnalyses).where(eq(gapAnalyses.userId, userId)).orderBy(desc(gapAnalyses.createdAt));
  }
  async getGapAnalysis(id) {
    const [result] = await db.select().from(gapAnalyses).where(eq(gapAnalyses.id, id));
    return result;
  }
  // Interview operations
  async createInterview(interview) {
    const [result] = await db.insert(interviews).values(interview).returning();
    return result;
  }
  async updateInterview(id, data) {
    const [result] = await db.update(interviews).set({ ...data, updatedAt: /* @__PURE__ */ new Date() }).where(eq(interviews.id, id)).returning();
    return result;
  }
  async getInterviewsByUser(userId) {
    return await db.select().from(interviews).where(eq(interviews.userId, userId)).orderBy(desc(interviews.createdAt));
  }
  async getInterview(id) {
    const [result] = await db.select().from(interviews).where(eq(interviews.id, id));
    return result;
  }
};
var storage = new DatabaseStorage();

// server/auth.ts
import session from "express-session";
import connectPg from "connect-pg-simple";
import crypto from "crypto";
import argon2 from "argon2";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";

// server/mail.ts
import { Resend } from "resend";
var connectionSettings;
async function getCredentials() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY ? "repl " + process.env.REPL_IDENTITY : process.env.WEB_REPL_RENEWAL ? "depl " + process.env.WEB_REPL_RENEWAL : null;
  if (!xReplitToken) {
    throw new Error("X_REPLIT_TOKEN not found for repl/depl");
  }
  connectionSettings = await fetch(
    "https://" + hostname + "/api/v2/connection?include_secrets=true&connector_names=resend",
    {
      headers: {
        "Accept": "application/json",
        "X_REPLIT_TOKEN": xReplitToken
      }
    }
  ).then((res) => res.json()).then((data) => data.items?.[0]);
  if (!connectionSettings || !connectionSettings.settings.api_key) {
    throw new Error("Resend not connected");
  }
  return {
    apiKey: connectionSettings.settings.api_key,
    fromEmail: connectionSettings.settings.from_email
  };
}
async function getResendClient() {
  const { apiKey, fromEmail } = await getCredentials();
  return {
    client: new Resend(apiKey),
    fromEmail
  };
}
async function sendVerificationEmail(to, firstName, verificationToken, language = "pt") {
  const { client, fromEmail } = await getResendClient();
  const baseUrl = process.env.REPLIT_DEPLOYMENT ? `https://${process.env.REPLIT_DEPLOYMENT}` : process.env.REPL_SLUG ? `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co` : "http://localhost:5000";
  const verifyUrl = `${baseUrl}/api/auth/verify?token=${verificationToken}`;
  const isPT = language.startsWith("pt");
  const subject = isPT ? "Confirme seu cadastro - JobGuru AI" : "Confirm your registration - JobGuru AI";
  const html = isPT ? `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #9333ea, #ec4899, #f97316); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .header h1 { color: white; margin: 0; font-size: 28px; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: linear-gradient(135deg, #9333ea, #ec4899); color: white; padding: 14px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>JobGuru AI</h1>
        </div>
        <div class="content">
          <h2>Ol\xE1 ${firstName}! \u{1F44B}</h2>
          <p>Obrigado por se cadastrar no <strong>JobGuru AI</strong>!</p>
          <p>Para ativar sua conta e come\xE7ar a acelerar sua carreira, clique no bot\xE3o abaixo:</p>
          <p style="text-align: center;">
            <a href="${verifyUrl}" class="button">Confirmar Email</a>
          </p>
          <p>Ou copie e cole este link no seu navegador:</p>
          <p style="word-break: break-all; color: #666; font-size: 12px;">${verifyUrl}</p>
          <p><strong>Este link expira em 24 horas.</strong></p>
          <p>Se voc\xEA n\xE3o criou esta conta, pode ignorar este email.</p>
        </div>
        <div class="footer">
          <p>&copy; 2025 JobGuru AI - Sua carreira acelerada com IA</p>
        </div>
      </div>
    </body>
    </html>
  ` : `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #9333ea, #ec4899, #f97316); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .header h1 { color: white; margin: 0; font-size: 28px; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: linear-gradient(135deg, #9333ea, #ec4899); color: white; padding: 14px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>JobGuru AI</h1>
        </div>
        <div class="content">
          <h2>Hello ${firstName}! \u{1F44B}</h2>
          <p>Thank you for signing up for <strong>JobGuru AI</strong>!</p>
          <p>To activate your account and start accelerating your career, click the button below:</p>
          <p style="text-align: center;">
            <a href="${verifyUrl}" class="button">Confirm Email</a>
          </p>
          <p>Or copy and paste this link in your browser:</p>
          <p style="word-break: break-all; color: #666; font-size: 12px;">${verifyUrl}</p>
          <p><strong>This link expires in 24 hours.</strong></p>
          <p>If you didn't create this account, you can ignore this email.</p>
        </div>
        <div class="footer">
          <p>&copy; 2025 JobGuru AI - Your AI-powered career acceleration</p>
        </div>
      </div>
    </body>
    </html>
  `;
  const result = await client.emails.send({
    from: fromEmail || "JobGuru AI <noreply@resend.dev>",
    to: [to],
    subject,
    html
  });
  console.log("[Mail] Verification email sent to:", to, "Result:", result);
  return result;
}

// server/auth.ts
function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1e3;
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions"
  });
  const isSecure = process.env.NODE_ENV === "production" || !!process.env.REPL_SLUG;
  return session({
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isSecure,
      sameSite: "lax",
      maxAge: sessionTtl,
      domain: void 0
    }
  });
}
function generateToken() {
  return crypto.randomBytes(32).toString("hex");
}
function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
async function setupAuth(app2) {
  app2.set("trust proxy", 1);
  app2.use(getSession());
  app2.use(passport.initialize());
  app2.use(passport.session());
  passport.serializeUser((user, cb) => cb(null, user));
  passport.deserializeUser((user, cb) => cb(null, user));
  const googleClientId = process.env.GOOGLE_CLIENT_ID;
  const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (googleClientId && googleClientSecret) {
    const getCallbackURL = () => {
      if (process.env.REPL_SLUG && process.env.REPL_OWNER) {
        return `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co/api/auth/google/callback`;
      }
      return process.env.GOOGLE_CALLBACK_URL || "http://localhost:5000/api/auth/google/callback";
    };
    passport.use(new GoogleStrategy({
      clientID: googleClientId,
      clientSecret: googleClientSecret,
      callbackURL: getCallbackURL(),
      scope: ["profile", "email"]
    }, async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        const googleId = profile.id;
        if (!email) {
          return done(new Error("No email found in Google profile"), void 0);
        }
        let user = await storage.getUserByProviderId("google", googleId);
        if (!user) {
          user = await storage.getUserByEmail(email);
          if (user) {
            await storage.updateUserProvider(user.id, "google", googleId);
          } else {
            const userId = crypto.randomUUID();
            await storage.createUser({
              id: userId,
              email,
              firstName: profile.name?.givenName || null,
              lastName: profile.name?.familyName || null,
              profileImageUrl: profile.photos?.[0]?.value || null,
              isVerified: true,
              // Google accounts are already verified
              provider: "google",
              providerId: googleId
            });
            user = await storage.getUser(userId);
          }
        }
        if (!user) {
          return done(new Error("Failed to create or find user"), void 0);
        }
        return done(null, { id: user.id, email: user.email });
      } catch (error) {
        console.error("[Auth] Google OAuth error:", error);
        return done(error, void 0);
      }
    }));
    app2.get("/api/auth/google", passport.authenticate("google", {
      scope: ["profile", "email"]
    }));
    app2.get(
      "/api/auth/google/callback",
      passport.authenticate("google", { failureRedirect: "/auth?error=google_failed" }),
      (req, res) => {
        const user = req.user;
        if (user && user.id) {
          req.session.userId = user.id;
          req.session.save((err) => {
            if (err) {
              console.error("[Auth] Session save error:", err);
            }
            res.redirect("/");
          });
        } else {
          res.redirect("/auth?error=google_failed");
        }
      }
    );
  }
  app2.post("/api/auth/register", async (req, res) => {
    try {
      const result = registerUserSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({
          message: result.error.errors[0]?.message || "Dados inv\xE1lidos"
        });
      }
      const { email, password, firstName, lastName } = result.data;
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "Este email j\xE1 est\xE1 cadastrado" });
      }
      const passwordHash = await argon2.hash(password);
      const verificationToken = generateToken();
      const hashedToken = hashToken(verificationToken);
      const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1e3);
      const userId = crypto.randomUUID();
      await storage.createUser({
        id: userId,
        email,
        passwordHash,
        firstName,
        lastName: lastName || null,
        isVerified: false,
        verificationToken: hashedToken,
        verificationExpires,
        provider: "email"
      });
      const language = req.headers["accept-language"]?.startsWith("pt") ? "pt" : "en";
      try {
        await sendVerificationEmail(email, firstName, verificationToken, language);
      } catch (mailError) {
        console.error("[Auth] Failed to send verification email:", mailError);
      }
      res.status(201).json({
        message: "Cadastro realizado! Verifique seu email para ativar sua conta.",
        success: true
      });
    } catch (error) {
      console.error("[Auth] Registration error:", error);
      res.status(500).json({ message: "Erro ao criar conta. Tente novamente." });
    }
  });
  app2.get("/api/auth/verify", async (req, res) => {
    try {
      const { token } = req.query;
      if (!token || typeof token !== "string") {
        return res.redirect("/?error=invalid_token");
      }
      const hashedToken = hashToken(token);
      const user = await storage.getUserByVerificationToken(hashedToken);
      if (!user) {
        return res.redirect("/?error=invalid_token");
      }
      if (user.verificationExpires && /* @__PURE__ */ new Date() > user.verificationExpires) {
        return res.redirect("/?error=token_expired");
      }
      await storage.verifyUser(user.id);
      req.session.userId = user.id;
      req.session.save((err) => {
        if (err) {
          console.error("[Auth] Session save error:", err);
        }
        res.redirect("/?verified=true");
      });
    } catch (error) {
      console.error("[Auth] Verification error:", error);
      res.redirect("/?error=verification_failed");
    }
  });
  app2.post("/api/auth/login", async (req, res) => {
    try {
      const result = loginUserSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({
          message: result.error.errors[0]?.message || "Dados inv\xE1lidos"
        });
      }
      const { email, password } = result.data;
      const user = await storage.getUserByEmail(email);
      if (!user || !user.passwordHash) {
        return res.status(401).json({ message: "Email ou senha incorretos" });
      }
      const validPassword = await argon2.verify(user.passwordHash, password);
      if (!validPassword) {
        return res.status(401).json({ message: "Email ou senha incorretos" });
      }
      if (!user.isVerified) {
        return res.status(403).json({
          message: "Por favor, verifique seu email antes de fazer login",
          needsVerification: true
        });
      }
      req.session.userId = user.id;
      req.session.save((err) => {
        if (err) {
          console.error("[Auth] Session save error:", err);
          return res.status(500).json({ message: "Erro ao fazer login" });
        }
        res.json({
          success: true,
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            profileImageUrl: user.profileImageUrl
          }
        });
      });
    } catch (error) {
      console.error("[Auth] Login error:", error);
      res.status(500).json({ message: "Erro ao fazer login. Tente novamente." });
    }
  });
  app2.post("/api/auth/resend-verification", async (req, res) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ message: "Email \xE9 obrigat\xF3rio" });
      }
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(200).json({ message: "Se o email existir, voc\xEA receber\xE1 um link de verifica\xE7\xE3o." });
      }
      if (user.isVerified) {
        return res.status(400).json({ message: "Este email j\xE1 foi verificado" });
      }
      const verificationToken = generateToken();
      const hashedToken = hashToken(verificationToken);
      const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1e3);
      await storage.updateVerificationToken(user.id, hashedToken, verificationExpires);
      const language = req.headers["accept-language"]?.startsWith("pt") ? "pt" : "en";
      await sendVerificationEmail(email, user.firstName || "Usu\xE1rio", verificationToken, language);
      res.json({ message: "Email de verifica\xE7\xE3o reenviado!" });
    } catch (error) {
      console.error("[Auth] Resend verification error:", error);
      res.status(500).json({ message: "Erro ao reenviar email. Tente novamente." });
    }
  });
  app2.get("/api/auth/user", async (req, res) => {
    try {
      const userId = req.session?.userId;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      res.json({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        profileImageUrl: user.profileImageUrl
      });
    } catch (error) {
      console.error("[Auth] Get user error:", error);
      res.status(500).json({ message: "Erro ao buscar usu\xE1rio" });
    }
  });
  app2.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        console.error("[Auth] Logout error:", err);
        return res.status(500).json({ message: "Erro ao fazer logout" });
      }
      res.clearCookie("connect.sid");
      res.json({ success: true });
    });
  });
  app2.get("/api/auth/providers", (req, res) => {
    res.json({
      google: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
      email: true
    });
  });
}
var isAuthenticated = async (req, res, next) => {
  const userId = req.session?.userId;
  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const user = await storage.getUser(userId);
  if (!user || !user.isVerified) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  req.user = user;
  next();
};

// server/gemini.ts
import { GoogleGenAI, Type } from "@google/genai";
import { Document, Paragraph, TextRun, ImageRun, AlignmentType, Packer } from "docx";
var ai = new GoogleGenAI({
  apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY,
  httpOptions: {
    apiVersion: "",
    baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL
  }
});
var GeminiEmptyResponseError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "GeminiEmptyResponseError";
  }
};
function getLanguageInstruction(language) {
  if (!language) return "";
  const languageMap = {
    "pt-BR": "IDIOMA: Responda SEMPRE em Portugu\xEAs do Brasil (pt-BR).",
    "pt": "IDIOMA: Responda SEMPRE em Portugu\xEAs do Brasil (pt-BR).",
    "en-US": "LANGUAGE: Respond ALWAYS in English (en-US).",
    "en": "LANGUAGE: Respond ALWAYS in English (en-US)."
  };
  return languageMap[language] || languageMap["en-US"];
}
async function retryWithBackoff(fn, maxRetries = 3, initialDelay = 1e3) {
  let lastError = null;
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const result = await fn();
      if (attempt > 0) {
        console.log(`[Gemini] Retry succeeded on attempt ${attempt + 1}`);
      }
      return result;
    } catch (error) {
      lastError = error;
      if (error instanceof GeminiEmptyResponseError && attempt < maxRetries - 1) {
        const delay = initialDelay * Math.pow(2, attempt) + Math.random() * 1e3;
        console.log(`[Gemini] Empty response on attempt ${attempt + 1}, retrying in ${Math.round(delay)}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      } else if (attempt === maxRetries - 1) {
        console.error(`[Gemini] All ${maxRetries} retry attempts failed`);
        throw error;
      } else {
        throw error;
      }
    }
  }
  throw lastError || new Error("Unexpected error in retry logic");
}
async function analyzeGap(cvText, targetRole, linkedinData, language) {
  const langInstruction = getLanguageInstruction(language);
  let linkedinContext = "";
  if (linkedinData) {
    linkedinContext = `

DADOS ADICIONAIS DO LINKEDIN:
${linkedinData.headline ? `Headline atual: ${linkedinData.headline}` : ""}
${linkedinData.about ? `
Sobre: ${linkedinData.about}` : ""}
${linkedinData.skills?.length ? `
Habilidades no LinkedIn: ${linkedinData.skills.join(", ")}` : ""}
${linkedinData.experience?.length ? `
\xDAltimas experi\xEAncias: ${linkedinData.experience.slice(0, 3).map((exp) => `${exp.title} na ${exp.company}`).join(", ")}` : ""}

NOTA: Use estes dados do LinkedIn para enriquecer sua an\xE1lise e fornecer recomenda\xE7\xF5es mais precisas.`;
  }
  const prompt = `${langInstruction}

An\xE1lise de Headhunter: Voc\xEA \xE9 um especialista de RH com acesso a milh\xF5es de perfis de sucesso. O usu\xE1rio com o seguinte CV busca a fun\xE7\xE3o de "${targetRole}".

CV:
${cvText}${linkedinContext}

TAREFA IMPORTANTE: Compare o CV${linkedinData ? " e os dados do LinkedIn" : ""} com o perfil ideal para "${targetRole}" e identifique EXATAMENTE:
- 3 Hard Skills (habilidades t\xE9cnicas) que faltam ou precisam ser desenvolvidas
- 3 Soft Skills (habilidades comportamentais) que faltam ou precisam ser desenvolvidas

Para cada uma das 6 skills identificadas:
1. skillName: Nome claro da habilidade
2. skillType: "hard" para hard skills, "soft" para soft skills
3. gapLevel: N\xEDvel de lacuna de 1 (pequena) a 5 (grande)
4. description: Breve descri\xE7\xE3o do porqu\xEA essa skill \xE9 importante para o cargo
5. recommendedAction: A\xE7\xE3o pr\xE1tica e espec\xEDfica (Ex: "Fazer curso X na plataforma Y", "Liderar projeto Z", "Participar de workshop sobre...")

IMPORTANTE: Voc\xEA DEVE retornar EXATAMENTE 3 hardSkills e 3 softSkills. N\xE3o retorne menos nem mais.`;
  console.log(`[Gemini] Starting gap analysis for role: ${targetRole}`);
  const startTime = Date.now();
  const result = await retryWithBackoff(async () => {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hardSkills: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  skillName: { type: Type.STRING },
                  skillType: { type: Type.STRING },
                  gapLevel: { type: Type.INTEGER },
                  recommendedAction: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["skillName", "skillType", "gapLevel", "recommendedAction", "description"]
              }
            },
            softSkills: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  skillName: { type: Type.STRING },
                  skillType: { type: Type.STRING },
                  gapLevel: { type: Type.INTEGER },
                  recommendedAction: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["skillName", "skillType", "gapLevel", "recommendedAction", "description"]
              }
            },
            summary: { type: Type.STRING },
            targetRole: { type: Type.STRING }
          },
          required: ["hardSkills", "softSkills", "summary", "targetRole"]
        }
      }
    });
    const text2 = response.text;
    if (!text2 || text2.trim() === "" || text2 === "{}") {
      console.error(`[Gemini] Empty response detected - text length: ${text2?.length || 0}`);
      throw new GeminiEmptyResponseError("Gemini returned empty response");
    }
    console.log(`[Gemini] Response received - text length: ${text2.length}`);
    let parsedResult;
    try {
      parsedResult = JSON.parse(text2);
    } catch (parseError) {
      console.error(`[Gemini] JSON parse error:`, parseError);
      console.error(`[Gemini] Raw text (first 500 chars):`, text2.substring(0, 500));
      throw new Error("Erro ao processar resposta da IA. Por favor, tente novamente.");
    }
    return parsedResult;
  });
  const duration = Date.now() - startTime;
  console.log(`[Gemini] Gap analysis completed in ${duration}ms - Hard: ${result.hardSkills?.length || 0}, Soft: ${result.softSkills?.length || 0}`);
  return processGapAnalysisResult(result, targetRole);
}
function processGapAnalysisResult(result, targetRole) {
  if (!result.hardSkills || !Array.isArray(result.hardSkills)) {
    console.warn("[Gemini] hardSkills not an array, initializing empty");
    result.hardSkills = [];
  }
  if (!result.softSkills || !Array.isArray(result.softSkills)) {
    console.warn("[Gemini] softSkills not an array, initializing empty");
    result.softSkills = [];
  }
  while (result.hardSkills.length < 3) {
    console.warn(`[Gemini] Adding fallback hard skill (current count: ${result.hardSkills.length})`);
    result.hardSkills.push({
      skillName: "Habilidade T\xE9cnica Adicional",
      skillType: "hard",
      gapLevel: 3,
      recommendedAction: "Identificar e desenvolver habilidades t\xE9cnicas relevantes para o cargo",
      description: "Analisar requisitos do cargo e desenvolver compet\xEAncias t\xE9cnicas necess\xE1rias"
    });
  }
  while (result.softSkills.length < 3) {
    console.warn(`[Gemini] Adding fallback soft skill (current count: ${result.softSkills.length})`);
    result.softSkills.push({
      skillName: "Habilidade Comportamental Adicional",
      skillType: "soft",
      gapLevel: 3,
      recommendedAction: "Desenvolver habilidades de comunica\xE7\xE3o e lideran\xE7a",
      description: "Participar de treinamentos de desenvolvimento profissional"
    });
  }
  return {
    summary: result.summary || `An\xE1lise de lacunas para o cargo de ${targetRole}`,
    targetRole: result.targetRole || targetRole,
    hardSkills: result.hardSkills.slice(0, 3),
    softSkills: result.softSkills.slice(0, 3)
  };
}
async function generateInterviewQuestion(role, history) {
  const historyText = history.length === 0 ? "Esta \xE9 a primeira pergunta da entrevista." : history.map((h, i) => `
Pergunta ${i + 1}: ${h.question}
Resposta: ${h.answer}
`).join("\n");
  const prompt = `Simulador de Recrutamento: Voc\xEA \xE9 um entrevistador t\xE9cnico experiente focado na fun\xE7\xE3o de "${role}".

Hist\xF3rico da conversa:
${historyText}

Com base no hist\xF3rico acima, fa\xE7a a pr\xF3xima pergunta mais relevante e desafiadora. Mantenha um tom profissional e exigente. 

IMPORTANTE: Retorne APENAS a pergunta, sem introdu\xE7\xF5es, sem numera\xE7\xE3o, sem explica\xE7\xF5es adicionais. Apenas a pergunta pura.`;
  const response = await ai.models.generateContent({
    model: "gemini-2.5-pro",
    contents: [{ role: "user", parts: [{ text: prompt }] }]
  });
  const text2 = response.text || "";
  return text2.trim() || "Conte-me sobre sua experi\xEAncia profissional mais relevante.";
}
async function provideRealtimeFeedback(lastQuestion, userAnswer) {
  const prompt = `Copiloto de Entrevista: Voc\xEA acabou de ouvir a seguinte pergunta e resposta:

Pergunta: ${lastQuestion}

Resposta do Candidato: ${userAnswer}

Se a resposta precisar de melhoria imediata em estrutura (STAR - Situa\xE7\xE3o, Tarefa, A\xE7\xE3o, Resultado) ou conte\xFAdo, forne\xE7a uma dica de aprimoramento MUITO concisa (m\xE1ximo 20 palavras) para ele usar agora.

Se a resposta for perfeita ou muito boa, retorne exatamente "OK" sem explica\xE7\xF5es adicionais.

Seja direto e objetivo. Apenas a dica ou "OK".`;
  const response = await ai.models.generateContent({
    model: "gemini-2.5-pro",
    contents: [{ role: "user", parts: [{ text: prompt }] }]
  });
  const text2 = response.text || "";
  const feedback = text2.trim() || "Tente ser mais espec\xEDfico na resposta.";
  const isOk = feedback.toUpperCase() === "OK" || feedback.toLowerCase().includes("perfeita") || feedback.toLowerCase().includes("excelente");
  return {
    feedback: isOk ? "Resposta perfeita! Continue assim." : feedback,
    feedbackType: isOk ? "ok" : "improvement",
    isGood: isOk
  };
}
async function generateAnswerSuggestion(question, role, language) {
  const languageInstruction = getLanguageInstruction(language);
  const prompt = `${languageInstruction}

Coach de Entrevistas: Voc\xEA \xE9 um mentor experiente ajudando um candidato a melhorar suas respostas de entrevista para o cargo de "${role}".

Pergunta da Entrevista: ${question}

INSTRU\xC7\xD5ES:
1. Crie uma resposta EXEMPLO usando o m\xE9todo STAR (Situa\xE7\xE3o, Tarefa, A\xE7\xE3o, Resultado)
2. A resposta deve ser educativa e demonstrar como estruturar uma boa resposta
3. Seja espec\xEDfico, concreto e profissional
4. Use aproximadamente 100-150 palavras
5. Destaque pontos-chave que tornam a resposta eficaz

REGRAS ABSOLUTAS DE FORMATA\xC7\xC3O:
- NUNCA use s\xEDmbolos de asterisco (*) em NENHUM lugar do texto
- NUNCA use dois asteriscos (**) para negrito
- NUNCA use underline (_) ou h\xEDfen (-) para formata\xE7\xE3o
- NUNCA use marcadores de lista (\u2022, -, *, 1., 2.)
- NUNCA use hashtags (#) para t\xEDtulos
- Escreva como se estivesse falando naturalmente em um documento de texto simples
- Separe ideias diferentes em par\xE1grafos distintos
- Deixe UMA linha em branco entre cada par\xE1grafo (espa\xE7amento duplo)
- Use apenas palavras e pontua\xE7\xE3o normal (. , : ; ! ?)

ESTRUTURA:
Par\xE1grafo 1: Explique brevemente o m\xE9todo STAR e sua import\xE2ncia

Par\xE1grafo 2: Apresente um exemplo de resposta estruturada (Situa\xE7\xE3o e Tarefa)

Par\xE1grafo 3: Continue o exemplo (A\xE7\xE3o e Resultado)

Par\xE1grafo 4: D\xEA 1-2 dicas do que torna essa resposta forte

Lembre-se: Texto puro, sem qualquer formata\xE7\xE3o especial. Apenas par\xE1grafos bem espa\xE7ados.`;
  const response = await ai.models.generateContent({
    model: "gemini-2.5-pro",
    contents: [{ role: "user", parts: [{ text: prompt }] }]
  });
  const text2 = response.text || "";
  const cleanText = text2.replace(/\*\*/g, "").replace(/\*/g, "").trim();
  return cleanText || "Estruture sua resposta usando o m\xE9todo STAR: Situa\xE7\xE3o, Tarefa, A\xE7\xE3o e Resultado. Seja espec\xEDfico e demonstre o impacto das suas a\xE7\xF5es.";
}
async function extractTextFromImage(imageBase64, mimeType) {
  const prompt = `Voc\xEA \xE9 um especialista em extra\xE7\xE3o de texto de imagens de curr\xEDculos (CV/Resume). 
  
Analise esta imagem e extraia TODO o texto do curr\xEDculo de forma estruturada e organizada.

INSTRU\xC7\xD5ES IMPORTANTES:
- Extraia TODO o conte\xFAdo de texto vis\xEDvel
- Mantenha a estrutura l\xF3gica (se\xE7\xF5es, t\xEDtulos, listas)
- Preserve informa\xE7\xF5es de experi\xEAncia profissional, educa\xE7\xE3o, habilidades, contato
- Se houver tabelas ou listas, formate-as de forma leg\xEDvel
- Corrija erros evidentes de OCR se houver
- Se n\xE3o conseguir ler algo claramente, indique com [ileg\xEDvel]

Retorne apenas o texto extra\xEDdo, sem coment\xE1rios adicionais.`;
  console.log(`[Gemini] Extracting text from CV image (${mimeType})`);
  const startTime = Date.now();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: [{
        role: "user",
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType,
              data: imageBase64
            }
          }
        ]
      }]
    });
    const text2 = response.text || "";
    const duration = Date.now() - startTime;
    if (!text2 || text2.length < 20) {
      console.error(`[Gemini] Extracted text too short or empty (${text2.length} chars) in ${duration}ms`);
      throw new Error("N\xE3o foi poss\xEDvel extrair texto suficiente da imagem. Verifique se a imagem est\xE1 leg\xEDvel.");
    }
    console.log(`[Gemini] Successfully extracted ${text2.length} characters in ${duration}ms`);
    return text2.trim();
  } catch (error) {
    console.error(`[Gemini] Text extraction failed:`, error);
    throw new Error("Erro ao extrair texto da imagem. Por favor, tente uma imagem mais clara ou digite o texto manualmente.");
  }
}
async function generateCopilotSuggestion(question, targetRole) {
  const prompt = `Voc\xEA \xE9 um coach de carreira experiente ajudando um candidato durante uma entrevista REAL para a vaga de "${targetRole}".

O entrevistador acabou de fazer a seguinte pergunta:
"${question}"

TAREFA: Forne\xE7a uma sugest\xE3o de resposta CONCISA (m\xE1ximo 80 palavras) que o candidato pode usar como base.

DIRETRIZES:
- Use STAR compacto quando comportamental (1-2 frases por elemento: Situa\xE7\xE3o/Tarefa, A\xE7\xE3o, Resultado)
- Se t\xE9cnica: mencione 2-3 conceitos-chave espec\xEDficos do cargo
- Destaque 1-2 compet\xEAncias relevantes para "${targetRole}"
- Seja espec\xEDfico e pr\xE1tico, n\xE3o gen\xE9rico
- Tom profissional e confiante

IMPORTANTE: Retorne APENAS a sugest\xE3o pr\xE1tica, sem introdu\xE7\xF5es. M\xE1xima brevidade mantendo qualidade e especificidade.`;
  console.log(`[Gemini] Generating copilot suggestion for role: ${targetRole}`);
  const startTime = Date.now();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: [{ role: "user", parts: [{ text: prompt }] }]
    });
    const suggestion = response.text || "";
    const duration = Date.now() - startTime;
    if (!suggestion || suggestion.length < 20) {
      console.error(`[Gemini] Suggestion too short or empty (${suggestion.length} chars) in ${duration}ms`);
      throw new Error("N\xE3o foi poss\xEDvel gerar uma sugest\xE3o adequada.");
    }
    console.log(`[Gemini] Successfully generated suggestion (${suggestion.length} chars) in ${duration}ms`);
    return suggestion.trim();
  } catch (error) {
    console.error(`[Gemini] Copilot suggestion failed:`, error);
    throw new Error("Erro ao gerar sugest\xE3o. Por favor, tente novamente.");
  }
}
async function extractLinkedInProfile(imageBase64, mimeType) {
  const prompt = `Voc\xEA \xE9 um especialista em extra\xE7\xE3o de dados de perfis do LinkedIn. 

Analise este screenshot do perfil do LinkedIn e extraia os dados estruturados em formato JSON.

INSTRU\xC7\xD5ES IMPORTANTES:
- Extraia o nome, headline (t\xEDtulo profissional atual)
- Extraia a se\xE7\xE3o "Sobre" ou "About" (resumo profissional)
- Extraia todas as experi\xEAncias profissionais vis\xEDveis (t\xEDtulo do cargo, empresa, dura\xE7\xE3o, descri\xE7\xE3o)
- Extraia informa\xE7\xF5es de educa\xE7\xE3o (institui\xE7\xE3o, curso/grau, \xE1rea de estudo)
- Extraia habilidades (skills) listadas no perfil
- Se alguma informa\xE7\xE3o n\xE3o estiver vis\xEDvel ou leg\xEDvel, omita do JSON
- Corrija erros evidentes de OCR

FORMATO DE SA\xCDDA (JSON):
{
  "headline": "T\xEDtulo profissional atual",
  "about": "Resumo profissional completo",
  "experience": [
    {
      "title": "Cargo",
      "company": "Nome da empresa",
      "duration": "Jan 2020 - Presente",
      "description": "Descri\xE7\xE3o do que fez nesta posi\xE7\xE3o"
    }
  ],
  "education": [
    {
      "school": "Nome da institui\xE7\xE3o",
      "degree": "Bacharelado/Mestrado/etc",
      "field": "\xC1rea de estudo"
    }
  ],
  "skills": ["Skill 1", "Skill 2", "Skill 3"]
}

Retorne APENAS o JSON, sem coment\xE1rios adicionais.`;
  console.log(`[Gemini] Extracting LinkedIn profile data from image (${mimeType})`);
  const startTime = Date.now();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: [{
        role: "user",
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType,
              data: imageBase64
            }
          }
        ]
      }],
      config: {
        responseMimeType: "application/json"
      }
    });
    const text2 = response.text || "";
    const duration = Date.now() - startTime;
    if (!text2 || text2.length < 10) {
      console.error(`[Gemini] Extracted LinkedIn data too short or empty (${text2.length} chars) in ${duration}ms`);
      throw new Error("N\xE3o foi poss\xEDvel extrair dados do perfil do LinkedIn. Verifique se a imagem est\xE1 leg\xEDvel.");
    }
    const linkedinData = JSON.parse(text2);
    linkedinData.extractedFrom = "screenshot";
    console.log(`[Gemini] Successfully extracted LinkedIn profile in ${duration}ms`);
    return linkedinData;
  } catch (error) {
    console.error(`[Gemini] LinkedIn extraction failed:`, error);
    throw new Error("Erro ao extrair dados do LinkedIn. Por favor, tente uma imagem mais clara ou digite as informa\xE7\xF5es manualmente.");
  }
}
async function generateCareerOutlook(cvText, targetRole, linkedinData, language) {
  const langInstruction = getLanguageInstruction(language);
  let context = `CV: ${cvText}`;
  if (linkedinData) {
    context += `

Dados do LinkedIn: ${linkedinData.headline || ""} - ${linkedinData.about || ""}`;
  }
  const prompt = `${langInstruction}

An\xE1lise de Futuro Profissional: Voc\xEA \xE9 um analista de mercado de trabalho e tend\xEAncias de carreira com expertise em previs\xF5es baseadas em dados.

${context}

Cargo Alvo: "${targetRole}"

TAREFA: Analise o futuro desta profiss\xE3o nos pr\xF3ximos 2-3 anos considerando:
1. Demanda de mercado (growing/stable/declining) e percentual de crescimento estimado
2. Risco de automa\xE7\xE3o (low/medium/high) - considere impacto de IA e tecnologia
3. Tecnologias emergentes relevantes para este cargo (m\xEDnimo 3)
4. Tend\xEAncias da ind\xFAstria que impactam esta fun\xE7\xE3o (m\xEDnimo 3)
5. Oportunidades de crescimento e especializa\xE7\xE3o (m\xEDnimo 3)
6. Desafios que profissionais enfrentar\xE3o (m\xEDnimo 2)
7. Posicionamento recomendado para se destacar no mercado (1 par\xE1grafo estrat\xE9gico)

IMPORTANTE: Base suas previs\xF5es em tend\xEAncias reais de mercado, dados de emprego e evolu\xE7\xE3o tecnol\xF3gica.`;
  console.log(`[Gemini] Generating career outlook for: ${targetRole}`);
  const startTime = Date.now();
  const result = await retryWithBackoff(async () => {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            marketDemand: { type: Type.STRING },
            growthPercentage: { type: Type.NUMBER },
            automationRisk: { type: Type.STRING },
            emergingTechnologies: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            industryTrends: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            opportunities: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            challenges: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            recommendedPositioning: { type: Type.STRING }
          },
          required: ["marketDemand", "automationRisk", "emergingTechnologies", "industryTrends", "opportunities", "challenges", "recommendedPositioning"]
        }
      }
    });
    const text2 = response.text;
    if (!text2 || text2.trim() === "" || text2 === "{}") {
      throw new GeminiEmptyResponseError("Gemini returned empty response for career outlook");
    }
    const parsed = JSON.parse(text2);
    return parsed;
  });
  const duration = Date.now() - startTime;
  console.log(`[Gemini] Career outlook generated in ${duration}ms`);
  return result;
}
async function generateSkillRoadmap(cvText, targetRole, hardSkills, softSkills, linkedinData, language) {
  const langInstruction = getLanguageInstruction(language);
  let context = `CV: ${cvText}`;
  if (linkedinData) {
    context += `

Dados do LinkedIn: ${linkedinData.headline || ""}`;
  }
  const skillGaps = [
    ...hardSkills.map((s) => `${s.skillName} (Hard Skill, n\xEDvel ${s.gapLevel}/5)`),
    ...softSkills.map((s) => `${s.skillName} (Soft Skill, n\xEDvel ${s.gapLevel}/5)`)
  ].join(", ");
  const prompt = `${langInstruction}

Planejador de Desenvolvimento de Carreira: Crie um roadmap temporal detalhado para desenvolver as habilidades necess\xE1rias.

${context}

Cargo Alvo: "${targetRole}"
Lacunas Identificadas: ${skillGaps}

TAREFA: Crie um roadmap de desenvolvimento dividido em trimestres (quarters) para os pr\xF3ximos 6-12 meses:

1. Para cada trimestre (Q1 2025, Q2 2025, etc):
   - Liste 2-3 habilidades espec\xEDficas a desenvolver
   - Defina 3-4 a\xE7\xF5es pr\xE1ticas concretas (cursos, projetos, certifica\xE7\xF5es)
   - Descreva o resultado esperado ao final do trimestre

2. Identifique as top 3-5 habilidades priorit\xE1rias para focar primeiro

3. Estime o tempo total necess\xE1rio para atingir n\xEDvel competitivo

IMPORTANTE: Seja espec\xEDfico, pr\xE1tico e realista. Priorize habilidades com maior impacto na carreira.`;
  console.log(`[Gemini] Generating skill roadmap for: ${targetRole}`);
  const startTime = Date.now();
  const result = await retryWithBackoff(async () => {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            milestones: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  quarter: { type: Type.STRING },
                  skills: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  actions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  expectedOutcome: { type: Type.STRING }
                },
                required: ["quarter", "skills", "actions", "expectedOutcome"]
              }
            },
            prioritySkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            estimatedTimeframe: { type: Type.STRING }
          },
          required: ["milestones", "prioritySkills", "estimatedTimeframe"]
        }
      }
    });
    const text2 = response.text;
    if (!text2 || text2.trim() === "" || text2 === "{}") {
      throw new GeminiEmptyResponseError("Gemini returned empty response for skill roadmap");
    }
    const parsed = JSON.parse(text2);
    return parsed;
  });
  const duration = Date.now() - startTime;
  console.log(`[Gemini] Skill roadmap generated in ${duration}ms with ${result.milestones.length} milestones`);
  return result;
}
async function generateCVWithAI(userData, photoBase64, userEmail) {
  console.log("[Gemini] Generating CV with AI...");
  const startTime = Date.now();
  const prompt = `Voc\xEA \xE9 um especialista em cria\xE7\xE3o de curr\xEDculos profissionais. Crie um curr\xEDculo completo e profissional em TEXTO LIMPO (SEM MARKDOWN) baseado nas informa\xE7\xF5es fornecidas pelo usu\xE1rio.

IMPORTANTE: N\xC3O USE NENHUM S\xCDMBOLO DE MARKDOWN. Use apenas texto simples sem formata\xE7\xE3o especial.

INFORMA\xC7\xD5ES DO USU\xC1RIO:
${userData}

${userEmail ? `E-mail: ${userEmail}` : ""}

${photoBase64 ? "NOTA: O usu\xE1rio forneceu uma foto profissional. Mencione no cabe\xE7alho que foto est\xE1 anexada." : ""}

INSTRU\xC7\xD5ES DE FORMATA\xC7\xC3O:

1. ESTRUTURA DO CURR\xCDCULO:
   - Cabe\xE7alho: Nome completo em LETRAS MAI\xDASCULAS
   - Informa\xE7\xF5es de contato logo abaixo do nome
   - Se\xE7\xF5es principais separadas por linhas em branco
   - Use as se\xE7\xF5es: Resumo Profissional, Experi\xEAncia Profissional, Forma\xE7\xE3o Acad\xEAmica, Habilidades T\xE9cnicas, Habilidades Interpessoais, Certifica\xE7\xF5es (se houver), Idiomas (se houver), Projetos Relevantes (se houver)

2. REGRAS DE FORMATA\xC7\xC3O OBRIGAT\xD3RIAS (SIGA RIGOROSAMENTE):
   - PROIBIDO usar s\xEDmbolos: # * ** *** _ __ - + (backtick) > [ ] ( ) | ~
   - PROIBIDO usar markdown de qualquer tipo
   - PROIBIDO usar listas com s\xEDmbolos (-, *, +, n\xFAmeros seguidos de ponto)
   - Use APENAS texto puro sem qualquer s\xEDmbolo especial
   - T\xCDTULOS DE SE\xC7\xD5ES: Use LETRAS MAI\xDASCULAS seguidas de dois pontos
   - Subt\xEDtulos (cargos, empresas, cursos): Primeira letra mai\xFAscula de cada palavra importante
   - Todas as frases devem come\xE7ar com letra MAI\xDASCULA
   - Separa\xE7\xE3o visual: use APENAS linhas em branco (n\xE3o s\xEDmbolos)

3. ESPA\xC7AMENTO E ORGANIZA\xC7\xC3O:
   - 2 linhas em branco entre se\xE7\xF5es principais
   - 1 linha em branco entre itens dentro da mesma se\xE7\xE3o
   - Informa\xE7\xF5es de contato em linhas separadas
   - Datas entre par\xEAnteses ap\xF3s o t\xEDtulo do cargo/curso

4. EXEMPLO DE ESTRUTURA:

NOME COMPLETO DA PESSOA
E-mail: email@exemplo.com
Telefone: (XX) XXXXX-XXXX
Localiza\xE7\xE3o: Cidade, Estado
LinkedIn: linkedin.com/in/perfil
${photoBase64 ? "Foto: Anexada" : ""}


RESUMO PROFISSIONAL:

Breve descri\xE7\xE3o da experi\xEAncia e objetivos profissionais.


EXPERI\xCANCIA PROFISSIONAL:

Cargo na Empresa (M\xEAs/Ano - M\xEAs/Ano)
Empresa: Nome da Empresa
Principais responsabilidades e conquistas. Use verbos de a\xE7\xE3o e quantifique resultados sempre que poss\xEDvel.

Cargo Anterior na Outra Empresa (M\xEAs/Ano - M\xEAs/Ano)
Empresa: Nome da Empresa
Descri\xE7\xE3o das atividades e resultados alcan\xE7ados.


FORMA\xC7\xC3O ACAD\xCAMICA:

Grau - Curso (M\xEAs/Ano - M\xEAs/Ano)
Institui\xE7\xE3o: Nome da Universidade
Localiza\xE7\xE3o: Cidade, Estado


HABILIDADES T\xC9CNICAS:

Linguagens de Programa\xE7\xE3o: Lista de linguagens
Frameworks: Lista de frameworks
Ferramentas: Lista de ferramentas


HABILIDADES INTERPESSOAIS:

Lista de habilidades separadas por v\xEDrgula.


IDIOMAS:

Portugu\xEAs: N\xEDvel
Ingl\xEAs: N\xEDvel


5. IMPORTANTE:
   - Ortografia impec\xE1vel em portugu\xEAs brasileiro
   - Seja conciso e profissional
   - Use verbos de a\xE7\xE3o no pret\xE9rito para experi\xEAncias passadas
   - Quantifique resultados quando poss\xEDvel (Ex: "Aumentou vendas em 30%")
   - Mantenha formata\xE7\xE3o consistente em todo o documento
   - Se faltar informa\xE7\xE3o cr\xEDtica, use (A PREENCHER)
   - N\xE3o invente informa\xE7\xF5es n\xE3o fornecidas
   - O curr\xEDculo deve ter entre 1-2 p\xE1ginas de conte\xFAdo

6. N\xC3O INCLUA:
   - Informa\xE7\xF5es sens\xEDveis (CPF, RG, data de nascimento)
   - NENHUM s\xEDmbolo de markdown: # * ** _  __ - + (backtick) > --- === [ ] ( ) |
   - NENHUM s\xEDmbolo de lista ou formata\xE7\xE3o especial
   - Coment\xE1rios ou observa\xE7\xF5es adicionais
   - Informa\xE7\xF5es n\xE3o fornecidas pelo usu\xE1rio

LEMBRE-SE: Este curr\xEDculo ser\xE1 usado em texto puro. N\xC3O use markdown. Use APENAS texto simples.

Gere APENAS o conte\xFAdo do curr\xEDculo em texto limpo sem s\xEDmbolos especiais.`;
  const response = await ai.models.generateContent({
    model: "gemini-2.5-pro",
    contents: [{ role: "user", parts: [{ text: prompt }] }]
  });
  let cvText = response.text || "";
  cvText = cvText.trim();
  cvText = cvText.replace(/```[\s\S]*?```/g, "");
  cvText = cvText.replace(/`([^`]+)`/g, "$1");
  cvText = cvText.replace(/^#{1,6}\s+/gm, "");
  cvText = cvText.replace(/\*\*\*([^*]+)\*\*\*/g, "$1");
  cvText = cvText.replace(/\*\*([^*]+)\*\*/g, "$1");
  cvText = cvText.replace(/\*([^*]+)\*/g, "$1");
  cvText = cvText.replace(/__([^_]+)__/g, "$1");
  cvText = cvText.replace(/_([^_]+)_/g, "$1");
  cvText = cvText.replace(/^[-*+]\s+/gm, "");
  cvText = cvText.replace(/^\d+\.\s+/gm, "");
  cvText = cvText.replace(/^[=\-]{3,}$/gm, "");
  cvText = cvText.replace(/\[([^\]]+)\]\([^\)]+\)/g, "$1");
  cvText = cvText.replace(/!\[([^\]]*)\]\([^\)]+\)/g, "");
  cvText = cvText.replace(/^>\s+/gm, "");
  if (!cvText || cvText.length < 50) {
    throw new Error("Falha ao gerar curr\xEDculo. Por favor, tente novamente com mais informa\xE7\xF5es.");
  }
  const duration = Date.now() - startTime;
  console.log(`[Gemini] CV generated in ${duration}ms, length: ${cvText.length} chars`);
  return cvText;
}
async function convertCVToDocx(cvText, photoBase64) {
  console.log("[Gemini] Converting CV to .docx format...");
  const sections = [];
  const lines = cvText.split("\n");
  if (photoBase64) {
    try {
      const base64Data = photoBase64.replace(/^data:image\/\w+;base64,/, "");
      if (!base64Data || base64Data.length < 100) {
        console.warn("[Gemini] Invalid or too small photo base64, skipping photo");
      } else {
        const imageBuffer = Buffer.from(base64Data, "base64");
        if (imageBuffer.length > 100) {
          sections.push(
            new Paragraph({
              children: [
                new ImageRun({
                  data: imageBuffer,
                  transformation: {
                    width: 120,
                    height: 120
                  }
                })
              ],
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 }
            })
          );
          console.log("[Gemini] Photo added to CV (", imageBuffer.length, "bytes)");
        } else {
          console.warn("[Gemini] Photo buffer too small, skipping");
        }
      }
    } catch (error) {
      console.error("[Gemini] Error adding photo to docx, continuing without photo:", error);
    }
  }
  let firstNonEmptyLine = true;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) {
      continue;
    }
    const isSectionHeader = /^[A-ZÀ-Ú\s]+:/.test(line);
    const isName = firstNonEmptyLine && /^[A-ZÀ-Úa-zà-ú\s]+$/.test(line) && !line.endsWith(":") && line.length >= 3 && line.length <= 60;
    const wasFirstLine = firstNonEmptyLine;
    firstNonEmptyLine = false;
    const isSubsection = /^[A-ZÀ-Ú].+\(.*\d{4}.*(Atual|Presente|\d{4}).*\)/i.test(line);
    const fieldLabelMatch = line.match(/^([A-ZÀ-Ú][A-ZÀ-Úa-zà-ú\s-]+?):\s*(.+)/);
    const isFieldLabel = fieldLabelMatch !== null && fieldLabelMatch[1].length < 30;
    if (isName) {
      sections.push(
        new Paragraph({
          children: [
            new TextRun({
              text: line,
              bold: true,
              size: 32
              // 16pt
            })
          ],
          alignment: AlignmentType.CENTER,
          spacing: { after: 100 }
        })
      );
    } else if (isSectionHeader) {
      sections.push(
        new Paragraph({
          children: [
            new TextRun({
              text: line,
              bold: true,
              size: 28
              // 14pt
            })
          ],
          spacing: { before: 300, after: 150 }
        })
      );
    } else if (isSubsection) {
      sections.push(
        new Paragraph({
          children: [
            new TextRun({
              text: line,
              bold: true,
              size: 24
              // 12pt
            })
          ],
          spacing: { before: 200, after: 100 }
        })
      );
    } else if (fieldLabelMatch) {
      const label = fieldLabelMatch[1];
      const value = fieldLabelMatch[2];
      sections.push(
        new Paragraph({
          children: [
            new TextRun({
              text: label + ": ",
              bold: true,
              size: 22
              // 11pt
            }),
            new TextRun({
              text: value,
              size: 22
            })
          ],
          spacing: { after: 80 }
        })
      );
    } else {
      sections.push(
        new Paragraph({
          children: [
            new TextRun({
              text: line,
              size: 22
              // 11pt
            })
          ],
          spacing: { after: 80 }
        })
      );
    }
  }
  if (sections.length === 0) {
    console.warn("[Gemini] No content generated, adding placeholder message");
    sections.push(
      new Paragraph({
        children: [
          new TextRun({
            text: "Curr\xEDculo vazio \u2013 nenhuma informa\xE7\xE3o fornecida.",
            size: 22,
            italics: true
          })
        ],
        alignment: AlignmentType.CENTER
      })
    );
  }
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: sections
      }
    ]
  });
  const buffer = await Packer.toBuffer(doc);
  console.log("[Gemini] CV converted to .docx, size:", buffer.length, "bytes");
  return buffer;
}

// server/courseService.ts
var PLATFORMS = [
  { name: "Coursera", baseUrl: "https://www.coursera.org", cost: "subscription", searchPath: "/search?query=" },
  { name: "edX", baseUrl: "https://www.edx.org", cost: "free", searchPath: "/search?q=" },
  { name: "Udemy", baseUrl: "https://www.udemy.com", cost: "paid", searchPath: "/courses/search/?q=" },
  { name: "Alura", baseUrl: "https://www.alura.com.br", cost: "subscription", searchPath: "/busca?query=" },
  { name: "Udacity", baseUrl: "https://www.udacity.com", cost: "paid", searchPath: "/courses/all?search=" },
  { name: "Pluralsight", baseUrl: "https://www.pluralsight.com", cost: "subscription", searchPath: "/search?q=" },
  { name: "LinkedIn Learning", baseUrl: "https://www.linkedin.com/learning", cost: "subscription", searchPath: "/search?keywords=" },
  { name: "DataCamp", baseUrl: "https://www.datacamp.com", cost: "subscription", searchPath: "/search?q=" },
  { name: "Khan Academy", baseUrl: "https://www.khanacademy.org", cost: "free", searchPath: "/search?page_search_query=" },
  { name: "FreeCodeCamp", baseUrl: "https://www.freecodecamp.org", cost: "free", searchPath: "/news/search/?query=" },
  { name: "MIT OpenCourseWare", baseUrl: "https://ocw.mit.edu", cost: "free", searchPath: "/search/?q=" },
  { name: "YouTube", baseUrl: "https://www.youtube.com", cost: "free", searchPath: "/results?search_query=" }
];
async function searchCourses(skillKeywords, targetRole) {
  console.log(`[CourseService] Searching courses for ${skillKeywords.length} skills`);
  const courses = [];
  const maxSkills = Math.min(skillKeywords.length, 6);
  for (let i = 0; i < maxSkills; i++) {
    const skill = skillKeywords[i];
    const platformsToUse = selectPlatformsForSkill(skill, i);
    for (const platform of platformsToUse) {
      try {
        const course = await findBestCourseForSkill(skill, targetRole, platform);
        if (course) {
          courses.push(course);
        }
      } catch (error) {
        console.error(`[CourseService] Error finding course for ${skill} on ${platform.name}:`, error);
      }
      if (courses.length >= 12) break;
    }
    if (courses.length >= 12) break;
  }
  const uniqueCourses = deduplicateCourses(courses);
  console.log(`[CourseService] Found ${uniqueCourses.length} unique courses`);
  return uniqueCourses.slice(0, 10);
}
function selectPlatformsForSkill(skill, skillIndex) {
  const skillLower = skill.toLowerCase();
  const selected = [];
  if (skillLower.includes("python") || skillLower.includes("data") || skillLower.includes("machine learning")) {
    selected.push(
      PLATFORMS.find((p) => p.name === "Coursera"),
      PLATFORMS.find((p) => p.name === "DataCamp")
    );
  } else if (skillLower.includes("web") || skillLower.includes("javascript") || skillLower.includes("react")) {
    selected.push(
      PLATFORMS.find((p) => p.name === "Udemy"),
      PLATFORMS.find((p) => p.name === "FreeCodeCamp")
    );
  } else if (skillLower.includes("cloud") || skillLower.includes("aws") || skillLower.includes("devops")) {
    selected.push(
      PLATFORMS.find((p) => p.name === "Udacity"),
      PLATFORMS.find((p) => p.name === "Pluralsight")
    );
  } else {
    const startIndex = skillIndex % (PLATFORMS.length - 3);
    selected.push(
      PLATFORMS[startIndex],
      PLATFORMS[(startIndex + 3) % PLATFORMS.length]
    );
  }
  return selected.filter((p) => p !== void 0);
}
async function findBestCourseForSkill(skill, targetRole, platform) {
  const level = inferLevel(skill);
  const searchUrl = platform.baseUrl + (platform.searchPath || "/search?q=") + encodeURIComponent(skill);
  const course = {
    title: formatCourseTitle(skill, platform.name),
    provider: platform.name,
    url: searchUrl,
    skillTarget: skill,
    level,
    estimatedHours: estimateHours(skill, level),
    cost: platform.cost,
    format: inferFormat(platform.name)
  };
  return course;
}
function formatCourseTitle(skill, provider) {
  const templates = {
    "Coursera": `${skill} Specialization`,
    "edX": `${skill} Professional Certificate`,
    "Udemy": `Curso Completo de ${skill}`,
    "Alura": `Forma\xE7\xE3o ${skill}`,
    "Udacity": `${skill} Nanodegree`,
    "Pluralsight": `${skill} Path`,
    "LinkedIn Learning": `${skill} Essential Training`,
    "DataCamp": `${skill} Track`,
    "Khan Academy": `${skill} Fundamentals`,
    "FreeCodeCamp": `${skill} Certification`,
    "MIT OpenCourseWare": `Introduction to ${skill}`,
    "YouTube": `${skill} - Tutorial Completo`
  };
  return templates[provider] || `${skill} Course`;
}
function inferFormat(provider) {
  const interactive = ["DataCamp", "FreeCodeCamp", "Khan Academy"];
  const mixed = ["Coursera", "edX", "Udacity"];
  if (interactive.includes(provider)) return "interactive";
  if (mixed.includes(provider)) return "mixed";
  return "video";
}
function inferLevel(skill) {
  const beginnerKeywords = ["b\xE1sico", "introdu\xE7\xE3o", "fundamentos", "iniciante"];
  const advancedKeywords = ["avan\xE7ado", "expert", "master", "senior", "arquitetura"];
  const skillLower = skill.toLowerCase();
  if (beginnerKeywords.some((k) => skillLower.includes(k))) {
    return "beginner";
  }
  if (advancedKeywords.some((k) => skillLower.includes(k))) {
    return "advanced";
  }
  return "intermediate";
}
function estimateHours(skill, level) {
  const skillLower = skill.toLowerCase();
  let baseHours = 15;
  if (skillLower.includes("framework") || skillLower.includes("library")) {
    baseHours = 20;
  } else if (skillLower.includes("linguagem") || skillLower.includes("programming") || skillLower.includes("language")) {
    baseHours = 40;
  } else if (skillLower.includes("soft skill") || skillLower.includes("comunica\xE7\xE3o") || skillLower.includes("communication")) {
    baseHours = 10;
  } else if (skillLower.includes("data") || skillLower.includes("machine learning") || skillLower.includes("ai")) {
    baseHours = 30;
  }
  if (level === "beginner") return baseHours;
  if (level === "advanced") return baseHours * 1.5;
  return baseHours * 1.2;
}
function deduplicateCourses(courses) {
  const seen = /* @__PURE__ */ new Set();
  const unique = [];
  for (const course of courses) {
    const key = `${course.provider}-${course.skillTarget}`.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(course);
    }
  }
  return unique;
}
function generateSuggestedOrder(courses) {
  const beginnerCourses = courses.filter((c) => c.level === "beginner");
  const intermediateCourses = courses.filter((c) => c.level === "intermediate");
  const advancedCourses = courses.filter((c) => c.level === "advanced");
  return [
    ...beginnerCourses.map((c) => c.title),
    ...intermediateCourses.map((c) => c.title),
    ...advancedCourses.map((c) => c.title)
  ];
}

// server/adzuna.ts
var ADZUNA_COUNTRIES = {
  BR: "br",
  // Brazil
  US: "us",
  // United States
  GB: "gb",
  // United Kingdom
  CA: "ca",
  // Canada
  AU: "au",
  // Australia
  DE: "de",
  // Germany
  FR: "fr",
  // France
  IN: "in",
  // India
  IT: "it",
  // Italy
  AT: "at",
  // Austria
  NL: "nl",
  // Netherlands
  NZ: "nz",
  // New Zealand
  PL: "pl",
  // Poland
  RU: "ru",
  // Russia
  SG: "sg",
  // Singapore
  ZA: "za"
  // South Africa
};
function isSupportedCountry(countryCode) {
  return Object.values(ADZUNA_COUNTRIES).includes(countryCode.toLowerCase());
}
async function searchJobs(params) {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;
  if (!appId || !appKey) {
    throw new Error(
      "Adzuna API credentials not configured. Please set ADZUNA_APP_ID and ADZUNA_APP_KEY environment variables."
    );
  }
  const { country, what, where, remote = false, page = 1, resultsPerPage = 20 } = params;
  if (!isSupportedCountry(country)) {
    throw new Error(
      `Country "${country}" is not supported by Adzuna. Supported countries: ${Object.values(ADZUNA_COUNTRIES).join(", ")}`
    );
  }
  const baseUrl = `https://api.adzuna.com/v1/api/jobs/${country.toLowerCase()}/search/${page}`;
  const queryParams = new URLSearchParams({
    app_id: appId,
    app_key: appKey,
    results_per_page: resultsPerPage.toString(),
    what
  });
  if (where && where.trim()) {
    queryParams.append("where", where);
  }
  if (remote) {
    queryParams.append("what", `${what} remote`);
  }
  const url = `${baseUrl}?${queryParams.toString()}`;
  console.log(`[Adzuna] Searching jobs: country=${country}, role="${what}", location="${where || "any"}", remote=${remote}`);
  try {
    const response = await fetch(url);
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[Adzuna] API error (${response.status}):`, errorText);
      throw new Error(`Adzuna API error: ${response.status} ${response.statusText}`);
    }
    const data = await response.json();
    console.log(`[Adzuna] Found ${data.count} jobs (showing ${data.results.length})`);
    return data;
  } catch (error) {
    console.error("[Adzuna] Search failed:", error);
    throw error;
  }
}
function calculateMatchScore(job, userSkills, targetRole) {
  if (!userSkills || userSkills.length === 0) {
    return 50;
  }
  const jobText = `${job.title} ${job.description} ${job.company.display_name}`.toLowerCase();
  const matchedSkills = userSkills.filter(
    (skill) => jobText.includes(skill.toLowerCase())
  );
  const skillMatchPercent = matchedSkills.length / userSkills.length * 100;
  const titleMatchBonus = job.title.toLowerCase().includes(targetRole.toLowerCase()) ? 20 : 0;
  const score = Math.min(100, Math.round(skillMatchPercent * 0.7 + titleMatchBonus));
  return score;
}
function transformAdzunaJob(job, matchScore) {
  return {
    id: job.id,
    title: job.title,
    company: job.company.display_name,
    location: job.location.display_name,
    description: job.description,
    salary: job.salary_min || job.salary_max ? {
      min: job.salary_min,
      max: job.salary_max,
      currency: "USD"
      // Adzuna typically returns local currency, but we'll default to USD
    } : void 0,
    url: job.redirect_url,
    createdAt: job.created,
    matchScore
  };
}

// server/routes.ts
async function registerRoutes(app2) {
  app2.post("/api/extract-cv-text", isAuthenticated, async (req, res) => {
    console.log("[API] /api/extract-cv-text - Request received");
    try {
      const { imageData, mimeType } = req.body;
      console.log("[API] imageData length:", imageData?.length, "MIME type:", mimeType);
      if (!imageData || typeof imageData !== "string") {
        console.error("[API] Invalid imageData");
        return res.status(400).json({ error: "Imagem inv\xE1lida" });
      }
      const validMimeTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
      if (!mimeType || !validMimeTypes.includes(mimeType)) {
        console.error("[API] Invalid MIME type:", mimeType);
        return res.status(400).json({ error: "Tipo de imagem n\xE3o suportado. Use JPG, PNG ou WEBP." });
      }
      const sizeInBytes = imageData.length * 3 / 4;
      console.log("[API] Image size:", (sizeInBytes / 1024 / 1024).toFixed(2), "MB");
      if (sizeInBytes > 10 * 1024 * 1024) {
        console.error("[API] Image too large:", sizeInBytes);
        return res.status(400).json({ error: "Imagem muito grande. Tamanho m\xE1ximo: 10MB" });
      }
      console.log("[API] Calling Gemini Vision OCR...");
      const extractedText = await extractTextFromImage(imageData, mimeType);
      console.log("[API] Text extraction successful, length:", extractedText.length);
      res.json({ text: extractedText });
    } catch (error) {
      console.error("[API] Text extraction error:", error);
      res.status(500).json({
        error: "Erro ao extrair texto",
        message: error.message || "Erro desconhecido"
      });
    }
  });
  app2.post("/api/extract-linkedin-profile", isAuthenticated, async (req, res) => {
    console.log("[API] /api/extract-linkedin-profile - Request received");
    try {
      const { imageData, mimeType } = req.body;
      console.log("[API] imageData length:", imageData?.length, "MIME type:", mimeType);
      if (!imageData || typeof imageData !== "string") {
        console.error("[API] Invalid imageData");
        return res.status(400).json({ error: "Imagem inv\xE1lida" });
      }
      const validMimeTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
      if (!mimeType || !validMimeTypes.includes(mimeType)) {
        console.error("[API] Invalid MIME type:", mimeType);
        return res.status(400).json({ error: "Tipo de imagem n\xE3o suportado. Use JPG, PNG ou WEBP." });
      }
      const sizeInBytes = imageData.length * 3 / 4;
      console.log("[API] Image size:", (sizeInBytes / 1024 / 1024).toFixed(2), "MB");
      if (sizeInBytes > 10 * 1024 * 1024) {
        console.error("[API] Image too large:", sizeInBytes);
        return res.status(400).json({ error: "Imagem muito grande. Tamanho m\xE1ximo: 10MB" });
      }
      console.log("[API] Calling Gemini Vision for LinkedIn profile extraction...");
      const linkedinData = await extractLinkedInProfile(imageData, mimeType);
      console.log("[API] LinkedIn extraction successful");
      res.json({ linkedinData });
    } catch (error) {
      console.error("[API] LinkedIn extraction error:", error);
      res.status(500).json({
        error: "Erro ao extrair dados do LinkedIn",
        message: error.message || "Erro desconhecido"
      });
    }
  });
  app2.post("/api/gap-analysis", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.id;
      const validatedData = gapAnalysisRequestSchema.parse(req.body);
      console.log("[API] Starting comprehensive gap analysis for:", validatedData.targetRole, "Language:", validatedData.language || "auto");
      const result = await analyzeGap(
        validatedData.cvText,
        validatedData.targetRole,
        validatedData.linkedinData,
        validatedData.language
      );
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
            ...result.hardSkills.map((s) => s.skillName),
            ...result.softSkills.map((s) => s.skillName)
          ];
          const courses = await searchCourses(allSkills, validatedData.targetRole);
          return {
            courses,
            totalEstimatedHours: courses.reduce((sum, c) => sum + (c.estimatedHours || 15), 0),
            suggestedOrder: generateSuggestedOrder(courses)
          };
        })()
      ]);
      const careerOutlook = careerOutlookResult.status === "fulfilled" ? careerOutlookResult.value : void 0;
      const skillRoadmap = skillRoadmapResult.status === "fulfilled" ? skillRoadmapResult.value : void 0;
      const learningPlan = coursesResult.status === "fulfilled" ? coursesResult.value : void 0;
      if (careerOutlookResult.status === "rejected") {
        console.error("[API] Career outlook generation failed:", careerOutlookResult.reason);
      }
      if (skillRoadmapResult.status === "rejected") {
        console.error("[API] Skill roadmap generation failed:", skillRoadmapResult.reason);
      }
      if (coursesResult.status === "rejected") {
        console.error("[API] Course search failed:", coursesResult.reason);
      }
      console.log("[API] Analysis complete - Career outlook:", !!careerOutlook, "Roadmap:", !!skillRoadmap, "Courses:", learningPlan?.courses.length || 0);
      const savedAnalysis = await storage.createGapAnalysis({
        userId,
        cvText: validatedData.cvText,
        targetRole: validatedData.targetRole,
        linkedinUrl: validatedData.linkedinUrl,
        linkedinData: validatedData.linkedinData,
        summary: result.summary,
        hardSkills: result.hardSkills,
        softSkills: result.softSkills,
        careerOutlook,
        skillRoadmap,
        learningPlan
      });
      const response = {
        id: savedAnalysis.id,
        hardSkills: result.hardSkills,
        softSkills: result.softSkills,
        summary: result.summary,
        targetRole: result.targetRole,
        careerOutlook,
        skillRoadmap,
        learningPlan,
        createdAt: savedAnalysis.createdAt
      };
      res.json(response);
    } catch (error) {
      console.error("Gap analysis error:", error);
      res.status(400).json({
        error: "Erro ao processar an\xE1lise",
        message: error.message || "Erro desconhecido"
      });
    }
  });
  app2.get("/api/gap-analyses", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.id;
      const analyses = await storage.getGapAnalysesByUser(userId);
      const response = analyses.map((a) => ({
        id: a.id,
        targetRole: a.targetRole,
        summary: a.summary,
        hardSkills: a.hardSkills,
        softSkills: a.softSkills,
        careerOutlook: a.careerOutlook,
        skillRoadmap: a.skillRoadmap,
        learningPlan: a.learningPlan,
        createdAt: a.createdAt
      }));
      res.json(response);
    } catch (error) {
      console.error("Error fetching gap analyses:", error);
      res.status(500).json({ error: "Erro ao buscar hist\xF3rico" });
    }
  });
  app2.post("/api/simulate-interview", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.id;
      const validatedData = simulateInterviewRequestSchema.parse(req.body);
      const question = await generateInterviewQuestion(
        validatedData.role,
        validatedData.history
      );
      let interviewId = validatedData.interviewId;
      if (interviewId) {
        await storage.updateInterview(interviewId, {
          history: validatedData.history
        });
      } else {
        const interview = await storage.createInterview({
          userId,
          role: validatedData.role,
          history: validatedData.history
        });
        interviewId = interview.id;
      }
      res.json({
        question,
        questionNumber: validatedData.history.length + 1,
        interviewId
      });
    } catch (error) {
      console.error("Interview simulation error:", error);
      res.status(400).json({
        error: "Erro ao gerar pergunta",
        message: error.message || "Erro desconhecido"
      });
    }
  });
  app2.get("/api/interviews", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.id;
      const interviews2 = await storage.getInterviewsByUser(userId);
      res.json(interviews2);
    } catch (error) {
      console.error("Error fetching interviews:", error);
      res.status(500).json({ error: "Erro ao buscar hist\xF3rico de entrevistas" });
    }
  });
  app2.get("/api/interviews/:id", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.id;
      const interview = await storage.getInterview(req.params.id);
      if (!interview || interview.userId !== userId) {
        return res.status(404).json({ error: "Entrevista n\xE3o encontrada" });
      }
      res.json(interview);
    } catch (error) {
      console.error("Error fetching interview:", error);
      res.status(500).json({ error: "Erro ao buscar entrevista" });
    }
  });
  app2.post("/api/realtime-feedback", async (req, res) => {
    try {
      const validatedData = realtimeFeedbackRequestSchema.parse(req.body);
      const result = await provideRealtimeFeedback(
        validatedData.lastQuestion,
        validatedData.userAnswer
      );
      res.json(result);
    } catch (error) {
      console.error("Realtime feedback error:", error);
      res.status(400).json({
        error: "Erro ao processar feedback",
        message: error.message || "Erro desconhecido"
      });
    }
  });
  app2.post("/api/copilot-suggestion", isAuthenticated, async (req, res) => {
    console.log("[API] /api/copilot-suggestion - Request received");
    try {
      const { question, targetRole } = req.body;
      console.log("[API] Question:", question?.substring(0, 50), "Role:", targetRole);
      if (!question || typeof question !== "string" || question.length < 5) {
        return res.status(400).json({ error: "Pergunta inv\xE1lida ou muito curta" });
      }
      if (!targetRole || typeof targetRole !== "string") {
        return res.status(400).json({ error: "Cargo alvo \xE9 obrigat\xF3rio" });
      }
      console.log("[API] Generating copilot suggestion...");
      const suggestion = await generateCopilotSuggestion(question, targetRole);
      console.log("[API] Suggestion generated successfully");
      res.json({ suggestion });
    } catch (error) {
      console.error("[API] Copilot suggestion error:", error);
      res.status(500).json({
        error: "Erro ao gerar sugest\xE3o",
        message: error.message || "Erro desconhecido"
      });
    }
  });
  app2.post("/api/interview/suggest-answer", isAuthenticated, async (req, res) => {
    console.log("[API] /api/interview/suggest-answer - Request received");
    try {
      const validatedData = answerSuggestionRequestSchema.parse(req.body);
      console.log("[API] Question:", validatedData.question.substring(0, 50), "Role:", validatedData.role);
      console.log("[API] Generating educational answer suggestion...");
      const suggestion = await generateAnswerSuggestion(
        validatedData.question,
        validatedData.role,
        validatedData.language
      );
      console.log("[API] Suggestion generated successfully");
      res.json({ suggestion });
    } catch (error) {
      console.error("[API] Answer suggestion error:", error);
      res.status(400).json({
        error: "Erro ao gerar sugest\xE3o",
        message: error.message || "Erro desconhecido"
      });
    }
  });
  app2.post("/api/job-suggestions", isAuthenticated, async (req, res) => {
    console.log("[API] /api/job-suggestions - Request received");
    try {
      const userId = req.user.id;
      const validatedData = jobSuggestionsRequestSchema.parse(req.body);
      console.log("[API] Job search params:", {
        targetRole: validatedData.targetRole,
        country: validatedData.country,
        location: validatedData.location,
        remote: validatedData.remote,
        page: validatedData.page
      });
      let userSkills = [];
      let cvText = validatedData.cvText || "";
      if (validatedData.gapAnalysisId) {
        console.log("[API] Fetching gap analysis:", validatedData.gapAnalysisId);
        const gapAnalyses2 = await storage.getGapAnalysesByUser(userId);
        const gapAnalysis = gapAnalyses2.find((ga) => ga.id === validatedData.gapAnalysisId);
        if (gapAnalysis) {
          cvText = gapAnalysis.cvText;
          const hardSkills = gapAnalysis.hardSkills || [];
          const softSkills = gapAnalysis.softSkills || [];
          userSkills = [
            ...hardSkills.map((s) => s.skillName),
            ...softSkills.map((s) => s.skillName)
          ];
          console.log("[API] Extracted", userSkills.length, "skills from gap analysis");
        }
      }
      if (userSkills.length === 0 && cvText) {
        const commonSkills = [
          "javascript",
          "typescript",
          "react",
          "node",
          "python",
          "java",
          "sql",
          "aws",
          "docker",
          "kubernetes",
          "git",
          "agile",
          "scrum",
          "leadership",
          "communication",
          "teamwork",
          "problem solving",
          "design",
          "ui",
          "ux"
        ];
        userSkills = commonSkills.filter(
          (skill) => cvText.toLowerCase().includes(skill.toLowerCase())
        );
        console.log("[API] Extracted", userSkills.length, "skills from CV text");
      }
      console.log("[API] Calling Adzuna API...");
      const adzunaResponse = await searchJobs({
        country: validatedData.country,
        what: validatedData.targetRole,
        where: validatedData.location,
        remote: validatedData.remote,
        page: validatedData.page,
        resultsPerPage: validatedData.resultsPerPage
      });
      const jobs = adzunaResponse.results.map((job) => {
        const matchScore = calculateMatchScore(job, userSkills, validatedData.targetRole);
        return transformAdzunaJob(job, matchScore);
      });
      jobs.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
      console.log("[API] Returning", jobs.length, "jobs with match scores");
      res.json({
        jobs,
        totalResults: adzunaResponse.count,
        page: validatedData.page,
        resultsPerPage: validatedData.resultsPerPage,
        targetRole: validatedData.targetRole,
        location: validatedData.location,
        country: validatedData.country
      });
    } catch (error) {
      console.error("[API] Job suggestions error:", error);
      if (error.message?.includes("credentials not configured")) {
        return res.status(503).json({
          error: "Servi\xE7o de vagas n\xE3o configurado",
          message: "As credenciais da API de vagas ainda n\xE3o foram configuradas. Entre em contato com o administrador."
        });
      }
      res.status(500).json({
        error: "Erro ao buscar vagas",
        message: error.message || "Erro desconhecido"
      });
    }
  });
  app2.post("/api/generate-cv", isAuthenticated, async (req, res) => {
    console.log("[API] /api/generate-cv - Request received");
    try {
      const validatedData = createCVRequestSchema.parse(req.body);
      const userId = req.user.id;
      const userEmail = req.user.claims.email || "";
      console.log("[API] Generating CV text for user:", userId);
      console.log("[API] User data length:", validatedData.userData.length);
      const cvText = await generateCVWithAI(validatedData.userData, validatedData.photoBase64, userEmail);
      console.log("[API] CV text generated, length:", cvText.length);
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.send(cvText);
    } catch (error) {
      console.error("[API] Generate CV text error:", error);
      res.status(500).json({
        error: "Erro ao gerar curr\xEDculo",
        message: error.message || "Erro desconhecido"
      });
    }
  });
  app2.post("/api/create-cv", isAuthenticated, async (req, res) => {
    console.log("[API] /api/create-cv - Request received");
    try {
      const validatedData = createCVRequestSchema.parse(req.body);
      const userId = req.user.id;
      const userEmail = req.user.claims.email || "";
      console.log("[API] Generating CV for user:", userId);
      console.log("[API] User data length:", validatedData.userData.length);
      console.log("[API] Has photo:", !!validatedData.photoBase64);
      const cvText = await generateCVWithAI(validatedData.userData, validatedData.photoBase64, userEmail);
      console.log("[API] CV text generated, length:", cvText.length);
      const docxBuffer = await convertCVToDocx(cvText, validatedData.photoBase64);
      const timestamp2 = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
      const fileName = `Curriculo_${timestamp2}.docx`;
      console.log("[API] CV converted to .docx successfully, size:", docxBuffer.length, "bytes");
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
      res.setHeader("Content-Length", docxBuffer.length);
      res.send(docxBuffer);
    } catch (error) {
      console.error("[API] CV creation error:", error);
      res.status(500).json({
        error: "Erro ao criar curr\xEDculo",
        message: error.message || "Erro desconhecido"
      });
    }
  });
  const httpServer = createServer(app2);
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs from "fs";
import path2 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      ),
      await import("@replit/vite-plugin-dev-banner").then(
        (m) => m.devBanner()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}

// server/index.ts
function serveStaticProduction(app2) {
  const distPath = path3.resolve(process.cwd(), "dist", "public");
  console.log(`[production] Serving static files from: ${distPath}`);
  console.log(`[production] Directory exists: ${fs2.existsSync(distPath)}`);
  if (!fs2.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express2.static(distPath));
  app2.use("*", (req, res, next) => {
    if (req.originalUrl.startsWith("/api")) {
      return next();
    }
    res.sendFile(path3.resolve(distPath, "index.html"));
  });
}
var app = express2();
app.use(express2.json({
  limit: "20mb",
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express2.urlencoded({ extended: false, limit: "20mb" }));
app.use((req, res, next) => {
  const start = Date.now();
  const path4 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path4.startsWith("/api")) {
      let logLine = `${req.method} ${path4} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  await setupAuth(app);
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStaticProduction(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`serving on port ${port}`);
  });
})();
