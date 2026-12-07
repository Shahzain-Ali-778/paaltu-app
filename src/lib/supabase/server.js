// Supabase helper for code that runs on the SERVER (pages, server actions, API routes)
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Always create a new client for each request — never store it in a global variable
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a page — safe to ignore, because proxy.js refreshes the login
          }
        },
      },
    }
  );
}