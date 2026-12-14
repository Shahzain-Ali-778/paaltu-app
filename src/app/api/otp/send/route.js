// POST /api/otp/send   body: { name, email }
// Creates a 5-digit code, saves its hash, and emails it. Valid for 2 minutes.
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateCode, hashCode, normalizeEmail, isValidEmail, OTP_MINUTES, RESEND_SECONDS, MAX_CODES_PER_HOUR } from "@/lib/otp";
import { sendOtpEmail } from "@/lib/email";

export const runtime = "nodejs"; // the email library needs Node.js

export async function POST(request) {
  const { name, email: rawEmail } = await request.json();
  const email = normalizeEmail(rawEmail);
  const fullName = String(name ?? "").trim().slice(0, 80);

  if (!fullName) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  if (!isValidEmail(email)) return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });

  try {
    const admin = createAdminClient();

    // 1) Already registered?
    const { data: exists } = await admin.rpc("email_registered", { p_email: email });
    if (exists) {
      return NextResponse.json({ error: "An account with this email already exists. Try logging in." }, { status: 409 });
    }

    // 2) Don't allow spamming someone's inbox
    const { data: recent } = await admin
      .from("email_otps")
      .select("created_at")
      .eq("email", email)
      .gte("created_at", new Date(Date.now() - 3600000).toISOString())
      .order("created_at", { ascending: false });

    if ((recent?.length ?? 0) >= MAX_CODES_PER_HOUR) {
      return NextResponse.json({ error: "Too many codes requested. Please try again in an hour." }, { status: 429 });
    }
    const last = recent?.[0];
    if (last && Date.now() - new Date(last.created_at).getTime() < RESEND_SECONDS * 1000) {
      return NextResponse.json({ error: `Please wait ${RESEND_SECONDS} seconds before asking for a new code.` }, { status: 429 });
    }

    // 3) Old unused codes for this email stop working
    await admin.from("email_otps").update({ used: true }).eq("email", email).eq("used", false);

    // 4) New code: save ONLY its hash, then email the real code
    const code = generateCode();
    const expiresAt = new Date(Date.now() + OTP_MINUTES * 60000).toISOString();
    const { error: insertError } = await admin
      .from("email_otps")
      .insert({ email, code_hash: hashCode(email, code), expires_at: expiresAt });
    if (insertError) throw insertError;

    await sendOtpEmail({ to: email, name: fullName, code, minutes: OTP_MINUTES });

    return NextResponse.json({ ok: true, expiresAt });
  } catch (error) {
    console.error("OTP send error:", error.message);
    return NextResponse.json({ error: "We couldn't send the code. Please check the email and try again." }, { status: 500 });
  }
}
