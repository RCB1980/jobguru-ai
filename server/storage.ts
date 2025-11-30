import {
  users,
  gapAnalyses,
  interviews,
  type User,
  type UpsertUser,
  type GapAnalysis,
  type InsertGapAnalysis,
  type Interview,
  type InsertInterview,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

// Storage interface
export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Gap Analysis operations
  createGapAnalysis(analysis: InsertGapAnalysis): Promise<GapAnalysis>;
  getGapAnalysesByUser(userId: string): Promise<GapAnalysis[]>;
  getGapAnalysis(id: string): Promise<GapAnalysis | undefined>;
  
  // Interview operations
  createInterview(interview: InsertInterview): Promise<Interview>;
  updateInterview(id: string, data: Partial<InsertInterview>): Promise<Interview | undefined>;
  getInterviewsByUser(userId: string): Promise<Interview[]>;
  getInterview(id: string): Promise<Interview | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Gap Analysis operations
  async createGapAnalysis(analysis: InsertGapAnalysis): Promise<GapAnalysis> {
    const [result] = await db
      .insert(gapAnalyses)
      .values(analysis)
      .returning();
    return result;
  }

  async getGapAnalysesByUser(userId: string): Promise<GapAnalysis[]> {
    return await db
      .select()
      .from(gapAnalyses)
      .where(eq(gapAnalyses.userId, userId))
      .orderBy(desc(gapAnalyses.createdAt));
  }

  async getGapAnalysis(id: string): Promise<GapAnalysis | undefined> {
    const [result] = await db
      .select()
      .from(gapAnalyses)
      .where(eq(gapAnalyses.id, id));
    return result;
  }

  // Interview operations
  async createInterview(interview: InsertInterview): Promise<Interview> {
    const [result] = await db
      .insert(interviews)
      .values(interview)
      .returning();
    return result;
  }

  async updateInterview(id: string, data: Partial<InsertInterview>): Promise<Interview | undefined> {
    const [result] = await db
      .update(interviews)
      .set({...data, updatedAt: new Date()})
      .where(eq(interviews.id, id))
      .returning();
    return result;
  }

  async getInterviewsByUser(userId: string): Promise<Interview[]> {
    return await db
      .select()
      .from(interviews)
      .where(eq(interviews.userId, userId))
      .orderBy(desc(interviews.createdAt));
  }

  async getInterview(id: string): Promise<Interview | undefined> {
    const [result] = await db
      .select()
      .from(interviews)
      .where(eq(interviews.id, id));
    return result;
  }
}

export const storage = new DatabaseStorage();
