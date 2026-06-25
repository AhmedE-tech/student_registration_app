import { supabase } from "./supabase";
import type { Database } from "./supabase";

type UsersTable = Database["public"]["Tables"]["users"]["Row"];
type ClassesTable = Database["public"]["Tables"]["classes"]["Row"];
type StudentsTable = Database["public"]["Tables"]["students"]["Row"];

// ============ CLASSES OPERATIONS ============

export async function createClass(userId: number, className: string) {
  const { data, error } = await supabase
    .from("classes")
    .insert({ user_id: userId, class_name: className })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getClassesByUserId(userId: number) {
  const { data, error } = await supabase
    .from("classes")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getClassById(classId: number, userId: number) {
  const { data, error } = await supabase
    .from("classes")
    .select("*")
    .eq("id", classId)
    .eq("user_id", userId)
    .single();

  if (error) throw error;
  return data;
}

export async function deleteClass(classId: number, userId: number) {
  // First verify ownership
  const classData = await getClassById(classId, userId);
  if (!classData) throw new Error("Class not found or unauthorized");

  const { error } = await supabase.from("classes").delete().eq("id", classId);

  if (error) throw error;
  return true;
}

// ============ STUDENTS OPERATIONS ============

export async function createStudent(
  classId: number,
  studentName: string,
  studentPhone: string,
  parentPhone: string,
  schoolName: string,
  address: string,
  userId: number
) {
  // Verify class ownership
  const classData = await getClassById(classId, userId);
  if (!classData) throw new Error("Class not found or unauthorized");

  // Get the next row number
  const { data: students } = await supabase
    .from("students")
    .select("row_number")
    .eq("class_id", classId)
    .order("row_number", { ascending: false })
    .limit(1);

  const nextRowNumber = (students?.[0]?.row_number || 0) + 1;

  const { data, error } = await supabase
    .from("students")
    .insert({
      class_id: classId,
      student_name: studentName,
      student_phone: studentPhone,
      parent_phone: parentPhone,
      school_name: schoolName,
      address: address,
      row_number: nextRowNumber,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getStudentsByClassId(classId: number, userId: number) {
  // Verify class ownership
  const classData = await getClassById(classId, userId);
  if (!classData) throw new Error("Class not found or unauthorized");

  const { data, error } = await supabase
    .from("students")
    .select("*")
    .eq("class_id", classId)
    .order("row_number", { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function updateStudent(
  studentId: number,
  classId: number,
  userId: number,
  updates: {
    studentName?: string;
    studentPhone?: string;
    parentPhone?: string;
    schoolName?: string;
    address?: string;
  }
) {
  // Verify class ownership
  const classData = await getClassById(classId, userId);
  if (!classData) throw new Error("Class not found or unauthorized");

  const { data, error } = await supabase
    .from("students")
    .update({
      ...(updates.studentName && { student_name: updates.studentName }),
      ...(updates.studentPhone && { student_phone: updates.studentPhone }),
      ...(updates.parentPhone && { parent_phone: updates.parentPhone }),
      ...(updates.schoolName && { school_name: updates.schoolName }),
      ...(updates.address && { address: updates.address }),
      updated_at: new Date().toISOString(),
    })
    .eq("id", studentId)
    .eq("class_id", classId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteStudent(studentId: number, userId: number) {
  // Get student to verify class ownership
  const { data: student, error: getError } = await supabase
    .from("students")
    .select("class_id")
    .eq("id", studentId)
    .single();

  if (getError || !student) throw new Error("Student not found");

  // Verify class ownership
  const classData = await getClassById(student.class_id, userId);
  if (!classData) throw new Error("Unauthorized");

  const { error } = await supabase.from("students").delete().eq("id", studentId);

  if (error) throw error;
  return true;
}
