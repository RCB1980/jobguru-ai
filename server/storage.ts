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
import { eq, desc, and } from "drizzle-orm";

// Storage interface
export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByVerificationToken(token: string): Promise<User | undefined>;
  getUserByProviderId(provider: string, providerId: string): Promise<User | undefined>;
  createUser(user: Partial<User> & { id: string; email: string }): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  verifyUser(id: string): Promise<void>;
  updateVerificationToken(id: string, token: string, expires: Date): Promise<void>;
  updateUserProvider(id: string, provider: string, providerId: string): Promise<void>;
  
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

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getUserByVerificationToken(token: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.verificationToken, token));
    return user;
  }

  async getUserByProviderId(provider: string, providerId: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(and(eq(users.provider, provider), eq(users.providerId, providerId)));
    return user;
  }

  async updateUserProvider(id: string, provider: string, providerId: string): Promise<void> {
    await db
      .update(users)
      .set({
        provider,
        providerId,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id));
  }

  async createUser(userData: Partial<User> & { id: string; email: string }): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        id: userData.id,
        email: userData.email,
        passwordHash: userData.passwordHash || null,
        firstName: userData.firstName || null,
        lastName: userData.lastName || null,
        profileImageUrl: userData.profileImageUrl || null,
        isVerified: userData.isVerified ?? false,
        verificationToken: userData.verificationToken || null,
        verificationExpires: userData.verificationExpires || null,
        provider: userData.provider || 'email',
        providerId: userData.providerId || null,
      })
      .returning();
    return user;
  }

  async verifyUser(id: string): Promise<void> {
    await db
      .update(users)
      .set({
        isVerified: true,
        verificationToken: null,
        verificationExpires: null,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id));
  }

  async updateVerificationToken(id: string, token: string, expires: Date): Promise<void> {
    await db
      .update(users)
      .set({
        verificationToken: token,
        verificationExpires: expires,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id));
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
