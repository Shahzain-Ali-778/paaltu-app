// Sends emails: through Brevo (or any SMTP service) if SMTP_HOST is set, otherwise through Gmail
import "server-only";
import nodemailer from "nodemailer";

let transporter = null;

// Option A: Brevo (or any SMTP service) — used if SMTP_HOST is set
// Option B: Gmail with an App Password — used otherwise
function getTransporter() {
  if (transporter) return transporter;
  if (process.env.SMTP_HOST) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  } else {
    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
      throw new Error("Email isn't set up. Add SMTP_* or GMAIL_* settings to .env.local (and to Vercel).");
    }
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
    });
  }
  return transporter;
}

// The "From" address users see
const FROM_ADDRESS = () => process.env.MAIL_FROM || process.env.GMAIL_USER;

export async function sendOtpEmail({ to, name, code, minutes }) {
  const html = `
  <div style="background:#f6f1ee;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#1c1c1e">
    <div style="max-width:420px;margin:0 auto;background:#ffffff;border-radius:24px;padding:32px;text-align:center">
      <div style="font-size:40px">🐾</div>
      <h1 style="margin:8px 0 4px;font-size:22px">Your Paaltu code</h1>
      <p style="margin:0 0 24px;color:#8a8a8e">Assalam-o-Alaikum${name ? `, ${escapeHtml(name)}` : ""}! Enter this code to finish signing up.</p>
      <div style="display:inline-block;background:#cbc4f5;border-radius:16px;padding:16px 28px;font-size:36px;font-weight:bold;letter-spacing:10px">${code}</div>
      <p style="margin:24px 0 0;color:#8a8a8e;font-size:14px">This code expires in <b>${minutes} minutes</b>.<br>If you didn't try to sign up, you can ignore this email.</p>
    </div>
  </div>`;

  const info = await getTransporter().sendMail({
    from: `"Paaltu" <${FROM_ADDRESS()}>`,
    to,
    subject: `${code} is your Paaltu sign-up code`,
    text: `Your Paaltu sign-up code is ${code}. It expires in ${minutes} minutes.`,
    html,
  });
 
    console.log("Email accepted:", info.response, info.messageId);
  if (process.env.NODE_ENV === "development") console.log(`DEV ONLY - code for ${to}: ${code}`);
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}