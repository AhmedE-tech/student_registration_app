import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import * as exportService from "./export";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  classes: router({
    list: protectedProcedure.query(({ ctx }) =>
      db.getClassesByUserId(ctx.user.id)
    ),
    create: protectedProcedure
      .input(z.object({ name: z.string().min(1), description: z.string().optional() }))
      .mutation(({ ctx, input }) =>
        db.createClass(ctx.user.id, input.name, input.description)
      ),
    delete: protectedProcedure
      .input(z.object({ classId: z.number() }))
      .mutation(({ ctx, input }) =>
        db.deleteClass(input.classId, ctx.user.id)
      ),
  }),

  students: router({
    listByClass: protectedProcedure
      .input(z.object({ classId: z.number() }))
      .query(({ ctx, input }) =>
        db.getStudentsByClassId(input.classId, ctx.user.id)
      ),
    create: protectedProcedure
      .input(z.object({
        classId: z.number(),
        studentName: z.string().min(1),
        studentPhone: z.string().min(1),
        parentPhone: z.string().min(1),
        schoolName: z.string().min(1),
        address: z.string().min(1),
      }))
      .mutation(({ input }) =>
        db.createStudent(input.classId, {
          studentName: input.studentName,
          studentPhone: input.studentPhone,
          parentPhone: input.parentPhone,
          schoolName: input.schoolName,
          address: input.address,
        })
      ),
    update: protectedProcedure
      .input(z.object({
        studentId: z.number(),
        studentName: z.string().optional(),
        studentPhone: z.string().optional(),
        parentPhone: z.string().optional(),
        schoolName: z.string().optional(),
        address: z.string().optional(),
      }))
      .mutation(({ input }) =>
        db.updateStudent(input.studentId, {
          studentName: input.studentName,
          studentPhone: input.studentPhone,
          parentPhone: input.parentPhone,
          schoolName: input.schoolName,
          address: input.address,
        })
      ),
    delete: protectedProcedure
      .input(z.object({ studentId: z.number() }))
      .mutation(({ ctx, input }) =>
        db.deleteStudent(input.studentId, ctx.user.id)
      ),
    exportPDF: protectedProcedure
      .input(z.object({ classId: z.number(), className: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const students = await db.getStudentsByClassId(input.classId, ctx.user.id);
        const buffer = await exportService.generatePDFFile(students, input.className);
        return buffer.toString("base64");
      }),
    exportDOC: protectedProcedure
      .input(z.object({ classId: z.number(), className: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const students = await db.getStudentsByClassId(input.classId, ctx.user.id);
        const buffer = await exportService.generateDOCFile(students, input.className);
        return buffer.toString("base64");
      }),
    exportExcel: protectedProcedure
      .input(z.object({ classId: z.number(), className: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const students = await db.getStudentsByClassId(input.classId, ctx.user.id);
        const buffer = await exportService.generateExcelFile(students, input.className);
        return buffer.toString("base64");
      }),
  }),
});

export type AppRouter = typeof appRouter;
