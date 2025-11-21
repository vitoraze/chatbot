import { eq, and, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, assessmentSessions, conversationMessages, AssessmentSession, ConversationMessage, assessmentLeads, InsertAssessmentLead } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUser(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Create a new assessment session for a user
 */
export async function createAssessmentSession(userId: number, language: string = "en") {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const result = await db.insert(assessmentSessions).values({
    userId,
    language,
    status: "in_progress",
    responses: {},
  });

  return result;
}

/**
 * Get assessment session by ID
 */
export async function getAssessmentSession(sessionId: number): Promise<AssessmentSession | undefined> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const result = await db.select().from(assessmentSessions).where(eq(assessmentSessions.id, sessionId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

/**
 * Get latest assessment session for a user
 */
export async function getLatestAssessmentSession(userId: number): Promise<AssessmentSession | undefined> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const result = await db
    .select()
    .from(assessmentSessions)
    .where(eq(assessmentSessions.userId, userId))
    .orderBy(desc(assessmentSessions.createdAt))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Update assessment session responses and status
 */
export async function updateAssessmentSession(
  sessionId: number,
  updates: {
    responses?: Record<string, unknown>;
    status?: "in_progress" | "completed";
    recommendedType?: "uni" | "haw" | "undecided";
    recommendedUniversities?: unknown[];
    explanation?: string;
  }
) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  await db.update(assessmentSessions).set(updates).where(eq(assessmentSessions.id, sessionId));
}

/**
 * Add a message to the conversation
 */
export async function addConversationMessage(
  sessionId: number,
  role: "user" | "assistant",
  content: string,
  messageIndex: number
) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const result = await db.insert(conversationMessages).values({
    sessionId,
    role,
    content,
    messageIndex,
  });

  return result;
}

/**
 * Get all messages for a session
 */
export async function getSessionMessages(sessionId: number): Promise<ConversationMessage[]> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const result = await db
    .select()
    .from(conversationMessages)
    .where(eq(conversationMessages.sessionId, sessionId))
    .orderBy(conversationMessages.messageIndex);

  return result;
}



/**
 * Save assessment lead (name and email from non-authenticated user)
 */
export async function saveAssessmentLead(lead: InsertAssessmentLead) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const result = await db.insert(assessmentLeads).values(lead);
  return result;
}

