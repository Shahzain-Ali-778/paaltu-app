// POST /api/otp/verify   body: { name, email, password, code }
// Checks the code. If correct and not expired → creates the account and logs the user in.
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { codesMatch, normalizeEmail, isValidEmail, OTP_MAX_ATTEMPTS } from "@/lib/otp";

export const runtime = "nodejs";

export async function POST(request) {
  const body = await request.json();
  const email = normalizeEmail(body.email);
  const fullName = String(body.name ?? "").trim().slice(0, 80);
  const password = String(body.password ?? "");
  const code = String(body.code ?? "").trim();

  if (!fullName || !isValidEmail(email)) return NextResponse.json({ error: "Please go back and check your details." }, { status: 400 });
  if (password.length < 6) return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
  if (!/^\d{5}$/.test(code)) return NextResponse.json({ error: "Enter the 5-digit code." }, { status: 400 });

  try {
    const admin = createAdminClient();

    // 1) Find the latest unused code for this email
    const { data: otp } = await admin
      .from("email_otps")
      .select("id, code_hash, expires_at, attempts")
      .eq("email", email)
      .eq("used", false)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!otp) return NextResponse.json({ error: "No active code. Please ask for a new one.", expired: true }, { status: 400 });

    // 2) Expired? (more than 2 minutes old)
    if (new Date(otp.expires_at).getTime() < Date.now()) {
      await admin.from("email_otps").update({ used: true }).eq("id", otp.id);
      return NextResponse.json({ error: "This code has expired. Please ask for a new one.", expired: true }, { status: 400 });
    }

    // 3) Too many wrong tries?
    if (otp.attempts >= OTP_MAX_ATTEMPTS) {
      await admin.from("email_otps").update({ used: true }).eq("id", otp.id);
      return NextResponse.json({ error: "Too many wrong tries. Please ask for a new code.", expired: true }, { status: 400 });
    }

    // 4) Wrong code → count the attempt
    if (!codesMatch(otp.code_hash, email, code)) {
      await admin.from("email_otps").update({ attempts: otp.attempts + 1 }).eq("id", otp.id);
      const left = OTP_MAX_ATTEMPTS - otp.attempts - 1;
      return NextResponse.json(
        { error: left > 0 ? `Wrong code. ${left} ${left === 1 ? "try" : "tries"} left.` : "Wrong code. Please ask for a new one.", expired: left <= 0 },
        { status: 400 }
      );
    }

    // 5) Correct! Use the code up so it can't be used twice
    await admin.from("email_otps").update({ used: true }).eq("id", otp.id);

    // 6) Create the account (email already proven, so it's confirmed)
    const { error: createError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName }, // our Phase 2 trigger copies this into profiles
    });
    if (createError) {
      const taken = /already|registered|exists/i.test(createError.message);
      return NextResponse.json(
        { error: taken ? "An account with this email already exists. Try logging in." : createError.message },
        { status: taken ? 409 : 400 }
      );
    }

    // 7) Log them in (sets the login cookie)
    const supabase = await createClient();
    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
    if (loginError) {
      return NextResponse.json({ ok: true, loginNeeded: true });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("OTP verify error:", error.message);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
