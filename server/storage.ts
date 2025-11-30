import {
  users,
  oauthAccounts,
  gapAnalyses,
  interviews,
  type User,
  type UpsertUser,
  type OAuthAccount,
  type InsertOAuthAccount,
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
  createUser(user: Omit<UpsertUser, 'id'> & { id?: string }): Promise<User>;
  updateUser(id: string, data: Partial<UpsertUser>): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Verification operations
  setVerificationToken(userId: string, token: string, expiresAt: Date): Promise<void>;
  verifyEmail(token: string): Promise<User | undefined>;
  
  // OAuth operations
  getOAuthAccount(provider: string, providerAccountId: string): Promise<OAuthAccount | undefined>;
  createOAuthAccount(account: InsertOAuthAccount): Promise<OAuthAccount>;
  linkOAuthAccount(userId: string, account: Omit<InsertOAuthAccount, 'userId'>): Promise<OAuthAccount>;
  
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
    const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
    return user;
  }

  async createUser(userData: Omit<UpsertUser, 'id'> & { id?: string }): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        email: userData.email.toLowerCase(),
      })
      .returning();
    return user;
  }

  async updateUser(id: string, data: Partial<UpsertUser>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        email: userData.email.toLowerCase(),
      })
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

  // Verification operations
  async setVerificationToken(userId: string, token: string, expiresAt: Date): Promise<void> {
    await db
      .update(users)
      .set({
        verificationToken: token,
        verificationExpiresAt: expiresAt,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  }

  async verifyEmail(token: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.verificationToken, token));
    
    if (!user) return undefined;
    
    // Check if token is expired
    if (user.verificationExpiresAt && user.verificationExpiresAt < new Date()) {
      return undefined;
    }

    // Mark email as verified
    const [updatedUser] = await db
      .update(users)
      .set({
        emailVerified: true,
        verificationToken: null,
        verificationExpiresAt: null,
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id))
      .returning();
    
    return updatedUser;
  }

  // OAuth operations
  async getOAuthAccount(provider: string, providerAccountId: string): Promise<OAuthAccount | undefined> {
    const [account] = await db
      .select()
      .from(oauthAccounts)
      .where(
        and(
          eq(oauthAccounts.provider, provider),
          eq(oauthAccounts.providerAccountId, providerAccountId)
        )
      );
    return account;
  }

  async createOAuthAccount(account: InsertOAuthAccount): Promise<OAuthAccount> {
    const [result] = await db
      .insert(oauthAccounts)
      .values(account)
      .returning();
    return result;
  }

  async linkOAuthAccount(userId: string, account: Omit<InsertOAuthAccount, 'userId'>): Promise<OAuthAccount> {
    const [result] = await db
      .insert(oauthAccounts)
      .values({
        ...account,
        userId,
      })
      .returning();
    return result;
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
