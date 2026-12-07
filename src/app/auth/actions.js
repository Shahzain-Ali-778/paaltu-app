"use server";

// These functions run ONLY on the server, even though forms in the browser call them
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// Turn Supabase's technical errors into friendly messages
function friendly(message) {
  if (message.includes("Invalid login credentials")) return "Wrong email or password.";
  if (message.includes("already registered")) return "An account with this email already exists. Try logging in.";
  if (message.includes("Password should be")) return "Password must be at least 6 characters.";
  if (message.includes("Email not confirmed")) return "Please confirm your email first (check your inbox).";
  if (message.includes("rate limit")) return "Too many tries. Please wait a few minutes.";
  return message;
}

export async function login(prevState, formData) {
  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email")).trim(),
    password: String(formData.get("password")),
  });

  if (error) return { error: friendly(error.message) };

  revalidatePath("/", "layout");
  redirect("/");
}

export async function signup(prevState, formData) {
  const supabase = await createClient();
  const fullName = String(formData.get("full_name")).trim();

  if (!fullName) return { error: "Please enter your name." };

  const { data, error } = await supabase.auth.signUp({
    email: String(formData.get("email")).trim(),
    password: String(formData.get("password")),
    options: { data: { full_name: fullName } }, // saved into profiles by our database trigger
  });

  if (error) return { error: friendly(error.message) };

  // If email confirmation is ON, there's no session yet
  if (!data.session) {
    return { message: "Account created! Check your email to confirm, then log in." };
  }

  revalidatePath("/", "layout");
  redirect("/");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

export async function updateProfile(prevState, formData) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: String(formData.get("full_name")).trim() || null,
      city: String(formData.get("city")).trim() || null,
    })
    .eq("id", data.claims.sub);

  if (error) return { error: error.message };

  revalidatePath("/", "layout");
  return { message: "Saved ✓" };
}