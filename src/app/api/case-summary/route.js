// POST /api/case-summary   body: { kind: "thread" | "appointment", id, ifMissing? }
// ifMissing: true = only make one if there isn't a summary yet (used when a page opens)
// Makes (or updates) the AI case summary the vet sees for a live chat or a booking.
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { gatherCase, writeCaseSummary } from "@/lib/caseSummary";
import { isRateLimited } from "@/lib/rateLimit";

const KINDS = {
  thread:      { table: "expert_threads", reasonColumn: "topic" },
  appointment: { table: "appointments",   reasonColumn: "reason" },
};
const COOLDOWN_SECONDS = 60;

export async function POST(request) {
  const { kind, id, ifMissing } = await request.json().catch(() => ({}));
  const config = KINDS[kind];
  if (!config || typeof id !== "string") return NextResponse.json({ error: "Bad request." }, { status: 400 });

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) return NextResponse.json({ error: "Please log in again." }, { status: 401 });

  // 1) Can this user see this chat/booking? RLS answers that: owner, its vet, or (for a waiting chat) any vet.
  const { data: row } = await supabase
    .from(config.table)
    .select(`id, owner_id, pet_id, ${config.reasonColumn}, ai_summary, ai_summary_at`)
    .eq("id", id)
    .maybeSingle();
  if (!row) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (!row.pet_id) return NextResponse.json({ error: "No pet is linked to this case." }, { status: 400 });
  if (ifMissing && row.ai_summary) return NextResponse.json({ summary: row.ai_summary }); // already done

  // 2) Protect the OpenAI bill: an owner opening lots of chats/bookings in an hour gets stopped
  if (row.owner_id === userId && (await isRateLimited(supabase, { table: config.table, minutes: 60, max: 10 }))) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }

  // 3) Only one summary at a time per case, and at most one a minute
  const admin = createAdminClient();
  const cutoff = new Date(Date.now() - COOLDOWN_SECONDS * 1000).toISOString();
  // (We ask for a count of updated rows, not the rows themselves: with .select(), Supabase
  //  re-checks the filter on the *new* time, which never matches, so the lock always "failed".)
  const { count: locked, error: lockError } = await admin
    .from(config.table)
    .update({ ai_summary_at: new Date().toISOString() }, { count: "exact" })
    .eq("id", id)
    // the time has ":" and "." in it, so it must be in double quotes inside .or()
    .or(`ai_summary_at.is.null,ai_summary_at.lt."${cutoff}"`);
  if (lockError) {
    console.error("Case summary lock error:", lockError.message);
    return NextResponse.json({ error: "The AI summary isn't available right now. Try again in a minute." }, { status: 503 });
  }
  if (!locked) {
    return NextResponse.json({ busy: true, error: "A summary was just made. Try again in a minute." }, { status: 429 });
  }

  // 4) Collect the pet's details and ask the AI
  try {
    const data = await gatherCase(admin, {
      petId: row.pet_id,
      reason: row[config.reasonColumn],
      threadId: kind === "thread" ? id : null,
    });
    const summary = await writeCaseSummary(data, row.owner_id);
    await admin.from(config.table).update({ ai_summary: summary, ai_summary_at: new Date().toISOString() }).eq("id", id);
    return NextResponse.json({ summary });
  } catch (error) {
    console.error("Case summary error:", error.message);
    await admin.from(config.table).update({ ai_summary_at: row.ai_summary_at }).eq("id", id); // allow a retry
    return NextResponse.json({ error: "The AI summary isn't available right now. Try again in a minute." }, { status: 503 });
  }
}
