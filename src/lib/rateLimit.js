// Stops one user from sending too many AI requests (protects your OpenAI bill).
// It counts the user's own recent rows — RLS makes sure we only count THEIR rows.
export async function isRateLimited(supabase, { table, minutes, max, match = {} }) {
  const since = new Date(Date.now() - minutes * 60000).toISOString();
  let query = supabase.from(table).select("id", { count: "exact", head: true }).gte("created_at", since);
  for (const [column, value] of Object.entries(match)) query = query.eq(column, value);
  const { count } = await query;
  return (count ?? 0) >= max;
}
