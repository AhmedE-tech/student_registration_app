import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, classes, students, InsertStudent } from "../drizzle/schema";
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
    } else if (user.openId === ENV.ownerOpenId) {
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

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getClassesByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(classes).where(eq(classes.userId, userId));
}

export async function getStudentsByClassId(classId: number, userId?: number) {
  const db = await getDb();
  if (!db) return [];
  // If userId provided, verify class ownership
  if (userId) {
    const classRecord = await db.select().from(classes).where(eq(classes.id, classId)).limit(1);
    if (!classRecord.length || classRecord[0].userId !== userId) {
      throw new Error("Unauthorized: Class not found or does not belong to user");
    }
  }
  return db.select().from(students).where(eq(students.classId, classId));
}

export async function createClass(userId: number, name: string, description?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(classes).values({ userId, name, description });
  return result;
}

export async function deleteClass(classId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Verify ownership before deleting
  const classRecord = await db.select().from(classes).where(eq(classes.id, classId)).limit(1);
  if (!classRecord.length || classRecord[0].userId !== userId) {
    throw new Error("Unauthorized: Class not found or does not belong to user");
  }
  return db.delete(classes).where(eq(classes.id, classId));
}

export async function createStudent(classId: number, data: Omit<InsertStudent, 'classId'>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(students).values({ classId, ...data });
}

export async function updateStudent(studentId: number, data: Partial<Omit<InsertStudent, 'classId'>>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const updateData: Record<string, any> = {};
  if (data.studentName !== undefined) updateData.studentName = data.studentName;
  if (data.studentPhone !== undefined) updateData.studentPhone = data.studentPhone;
  if (data.parentPhone !== undefined) updateData.parentPhone = data.parentPhone;
  if (data.schoolName !== undefined) updateData.schoolName = data.schoolName;
  if (data.address !== undefined) updateData.address = data.address;
  return db.update(students).set(updateData).where(eq(students.id, studentId));
}

export async function deleteStudent(studentId: number, userId?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // If userId provided, verify ownership through class
  if (userId) {
    const student = await db.select().from(students).where(eq(students.id, studentId)).limit(1);
    if (!student.length) throw new Error("Student not found");
    const classRecord = await db.select().from(classes).where(eq(classes.id, student[0].classId)).limit(1);
    if (!classRecord.length || classRecord[0].userId !== userId) {
      throw new Error("Unauthorized: Student does not belong to user's class");
    }
  }
  return db.delete(students).where(eq(students.id, studentId));
}

// TODO: add feature queries here as your schema grows.
