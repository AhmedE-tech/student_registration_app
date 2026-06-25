import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL || "";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || "";

if (!supabaseUrl || !supabaseServiceKey) {
  console.warn("[Supabase] Missing environment variables");
}

export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: number;
          email: string;
          password_hash: string;
          username: string;
          name: string | null;
          role: string;
          created_at: string;
          updated_at: string;
          last_signed_in: string;
        };
        Insert: {
          email: string;
          password_hash: string;
          username: string;
          name?: string | null;
          role?: string;
          created_at?: string;
          updated_at?: string;
          last_signed_in?: string;
        };
        Update: {
          email?: string;
          password_hash?: string;
          username?: string;
          name?: string | null;
          role?: string;
          updated_at?: string;
          last_signed_in?: string;
        };
      };
      classes: {
        Row: {
          id: number;
          user_id: number;
          class_name: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: number;
          class_name: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          class_name?: string;
          updated_at?: string;
        };
      };
      students: {
        Row: {
          id: number;
          class_id: number;
          student_name: string;
          student_phone: string | null;
          parent_phone: string | null;
          school_name: string | null;
          address: string | null;
          row_number: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          class_id: number;
          student_name: string;
          student_phone?: string | null;
          parent_phone?: string | null;
          school_name?: string | null;
          address?: string | null;
          row_number?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          student_name?: string;
          student_phone?: string | null;
          parent_phone?: string | null;
          school_name?: string | null;
          address?: string | null;
          updated_at?: string;
        };
      };
    };
  };
};
