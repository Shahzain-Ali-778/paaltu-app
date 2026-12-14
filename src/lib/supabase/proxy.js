// Runs before every page loads: keeps the login fresh and protects private pages
import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

// Pages anyone can open without logging in
const PUBLIC_PAGES = ["/login", "/signup"];
// Sign-up code endpoints must work before the user has an account
const PUBLIC_API = ["/api/otp"];

export async function updateSession(request) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
          // Stop browsers/CDNs from caching pages that carry login cookies
          Object.entries(headers ?? {}).forEach(([key, value]) =>
            supabaseResponse.headers.set(key, value)
          );
        },
      },
    }
  );

  // ⚠️ Don't put any code between createServerClient and getClaims
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;

  const path = request.nextUrl.pathname;
  const isPublic = PUBLIC_PAGES.some((p) => path.startsWith(p));
  if (PUBLIC_API.some((p) => path.startsWith(p))) return supabaseResponse;

  // Not logged in + private page → send to /login
  if (!user && !isPublic) {
    return redirectKeepingCookies(request, supabaseResponse, "/login");
  }

  // Already logged in + on login/signup page → send home
  if (user && isPublic) {
    return redirectKeepingCookies(request, supabaseResponse, "/");
  }

  return supabaseResponse;
}

// A redirect that keeps any refreshed login cookies
function redirectKeepingCookies(request, supabaseResponse, pathname) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  const redirect = NextResponse.redirect(url);
  supabaseResponse.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}
