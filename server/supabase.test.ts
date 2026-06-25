import { describe, it, expect } from "vitest";
import { supabase } from "./supabase";

describe("Supabase Connection", () => {
  it("should connect to Supabase and list tables", async () => {
    try {
      // Try to query the users table to verify connection
      const { data, error } = await supabase.from("users").select("id").limit(1);

      if (error) {
        console.error("Supabase error:", error);
        throw error;
      }

      // If we get here, the connection is successful
      expect(data).toBeDefined();
      expect(Array.isArray(data)).toBe(true);
    } catch (error) {
      console.error("Connection test failed:", error);
      throw error;
    }
  });

  it("should verify all required tables exist", async () => {
    const tables = ["users", "classes", "students"];

    for (const table of tables) {
      const { data, error } = await supabase.from(table).select("*").limit(1);

      if (error && error.code !== "PGRST116") {
        // PGRST116 means no rows, which is fine
        console.error(`Table ${table} error:`, error);
        throw new Error(`Failed to access ${table} table`);
      }

      expect(data).toBeDefined();
    }
  });
});
