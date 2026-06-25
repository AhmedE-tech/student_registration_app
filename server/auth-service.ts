import { supabase } from "./supabase";
import bcryptjs from "bcryptjs";

export interface AuthUser {
  id: number;
  email: string;
  username: string;
  name: string | null;
  role: string;
}

export interface AuthResponse {
  success: boolean;
  user?: AuthUser;
  token?: string;
  error?: string;
}

/**
 * Sign up a new user with email and password
 */
export async function signUp(
  email: string,
  username: string,
  password: string,
  name?: string
): Promise<AuthResponse> {
  try {
    // Validate inputs
    if (!email || !username || !password) {
      return { success: false, error: "Email, username, and password are required" };
    }

    // Check if user already exists
    const { data: existingUser } = await supabase
      .from("users")
      .select("id")
      .or(`email.eq.${email},username.eq.${username}`)
      .limit(1);

    if (existingUser && existingUser.length > 0) {
      return { success: false, error: "Email or username already exists" };
    }

    // Hash password
    const passwordHash = await bcryptjs.hash(password, 10);

    // Create user
    const { data, error } = await supabase
      .from("users")
      .insert({
        email,
        username,
        password_hash: passwordHash,
        name: name || null,
        role: "user",
      })
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    // Generate JWT token (simple implementation)
    const token = Buffer.from(JSON.stringify({ id: data.id, email: data.email })).toString("base64");

    return {
      success: true,
      user: {
        id: data.id,
        email: data.email,
        username: data.username,
        name: data.name,
        role: data.role,
      },
      token,
    };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

/**
 * Sign in with email and password
 */
export async function signIn(email: string, password: string): Promise<AuthResponse> {
  try {
    if (!email || !password) {
      return { success: false, error: "Email and password are required" };
    }

    // Find user by email
    const { data: users, error } = await supabase
      .from("users")
      .select("*")
      .eq("email", email)
      .limit(1);

    if (error || !users || users.length === 0) {
      return { success: false, error: "Invalid email or password" };
    }

    const user = users[0];

    // Verify password
    const passwordMatch = await bcryptjs.compare(password, user.password_hash);
    if (!passwordMatch) {
      return { success: false, error: "Invalid email or password" };
    }

    // Update last signed in
    await supabase
      .from("users")
      .update({ last_signed_in: new Date().toISOString() })
      .eq("id", user.id);

    // Generate JWT token
    const token = Buffer.from(JSON.stringify({ id: user.id, email: user.email })).toString("base64");

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        name: user.name,
        role: user.role,
      },
      token,
    };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

/**
 * Verify JWT token and get user
 */
export async function verifyToken(token: string): Promise<AuthUser | null> {
  try {
    const decoded = JSON.parse(Buffer.from(token, "base64").toString());
    const { data: users } = await supabase.from("users").select("*").eq("id", decoded.id).limit(1);

    if (!users || users.length === 0) {
      return null;
    }

    const user = users[0];
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      name: user.name,
      role: user.role,
    };
  } catch {
    return null;
  }
}

/**
 * Get user by ID
 */
export async function getUserById(id: number): Promise<AuthUser | null> {
  try {
    const { data: users } = await supabase.from("users").select("*").eq("id", id).limit(1);

    if (!users || users.length === 0) {
      return null;
    }

    const user = users[0];
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      name: user.name,
      role: user.role,
    };
  } catch {
    return null;
  }
}
