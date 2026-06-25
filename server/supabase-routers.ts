import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import { signUp, signIn, verifyToken, getUserById } from "./auth-service";
import * as db from "./supabase-db";
import { TRPCError } from "@trpc/server";

// Helper to verify user from token
async function getUserFromToken(token: string) {
  const user = await verifyToken(token);
  if (!user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid or expired token" });
  }
  return user;
}

export const supabaseRouter = router({
  // ============ AUTH ROUTES ============
  auth: router({
    signup: publicProcedure
      .input(
        z.object({
          email: z.string().email(),
          username: z.string().min(3),
          password: z.string().min(6),
          name: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const result = await signUp(input.email, input.username, input.password, input.name);
        if (!result.success) {
          throw new TRPCError({ code: "BAD_REQUEST", message: result.error });
        }
        return result;
      }),

    signin: publicProcedure
      .input(
        z.object({
          email: z.string().email(),
          password: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        const result = await signIn(input.email, input.password);
        if (!result.success) {
          throw new TRPCError({ code: "UNAUTHORIZED", message: result.error });
        }
        return result;
      }),

    me: publicProcedure
      .input(z.object({ token: z.string() }))
      .query(async ({ input }) => {
        const user = await getUserFromToken(input.token);
        return user;
      }),
  }),

  // ============ CLASSES ROUTES ============
  classes: router({
    create: publicProcedure
      .input(
        z.object({
          token: z.string(),
          className: z.string().min(1),
        })
      )
      .mutation(async ({ input }) => {
        const user = await getUserFromToken(input.token);
        return db.createClass(user.id, input.className);
      }),

    list: publicProcedure
      .input(z.object({ token: z.string() }))
      .query(async ({ input }) => {
        const user = await getUserFromToken(input.token);
        return db.getClassesByUserId(user.id);
      }),

    delete: publicProcedure
      .input(
        z.object({
          token: z.string(),
          classId: z.number(),
        })
      )
      .mutation(async ({ input }) => {
        const user = await getUserFromToken(input.token);
        return db.deleteClass(input.classId, user.id);
      }),
  }),

  // ============ STUDENTS ROUTES ============
  students: router({
    create: publicProcedure
      .input(
        z.object({
          token: z.string(),
          classId: z.number(),
          studentName: z.string(),
          studentPhone: z.string(),
          parentPhone: z.string(),
          schoolName: z.string(),
          address: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        const user = await getUserFromToken(input.token);
        return db.createStudent(
          input.classId,
          input.studentName,
          input.studentPhone,
          input.parentPhone,
          input.schoolName,
          input.address,
          user.id
        );
      }),

    list: publicProcedure
      .input(
        z.object({
          token: z.string(),
          classId: z.number(),
        })
      )
      .query(async ({ input }) => {
        const user = await getUserFromToken(input.token);
        return db.getStudentsByClassId(input.classId, user.id);
      }),

    update: publicProcedure
      .input(
        z.object({
          token: z.string(),
          studentId: z.number(),
          classId: z.number(),
          studentName: z.string().optional(),
          studentPhone: z.string().optional(),
          parentPhone: z.string().optional(),
          schoolName: z.string().optional(),
          address: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const user = await getUserFromToken(input.token);
        return db.updateStudent(input.studentId, input.classId, user.id, {
          studentName: input.studentName,
          studentPhone: input.studentPhone,
          parentPhone: input.parentPhone,
          schoolName: input.schoolName,
          address: input.address,
        });
      }),

    delete: publicProcedure
      .input(
        z.object({
          token: z.string(),
          studentId: z.number(),
        })
      )
      .mutation(async ({ input }) => {
        const user = await getUserFromToken(input.token);
        return db.deleteStudent(input.studentId, user.id);
      }),

    exportPDF: publicProcedure
      .input(
        z.object({
          token: z.string(),
          classId: z.number(),
          className: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        const user = await getUserFromToken(input.token);
        const students = await db.getStudentsByClassId(input.classId, user.id);
        // Import export service from existing code
        const { generatePDFFile } = await import("./export");
        const buffer = await generatePDFFile(students as any, input.className);
        return buffer.toString("base64");
      }),

    exportDOC: publicProcedure
      .input(
        z.object({
          token: z.string(),
          classId: z.number(),
          className: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        const user = await getUserFromToken(input.token);
        const students = await db.getStudentsByClassId(input.classId, user.id);
        const { generateDOCFile } = await import("./export");
        const buffer = await generateDOCFile(students as any, input.className);
        return buffer.toString("base64");
      }),

    exportExcel: publicProcedure
      .input(
        z.object({
          token: z.string(),
          classId: z.number(),
          className: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        const user = await getUserFromToken(input.token);
        const students = await db.getStudentsByClassId(input.classId, user.id);
        const { generateExcelFile } = await import("./export");
        const buffer = await generateExcelFile(students as any, input.className);
        return buffer.toString("base64");
      }),
  }),
});

export type SupabaseRouter = typeof supabaseRouter;
