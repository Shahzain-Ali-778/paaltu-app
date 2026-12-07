import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/auth/actions";
import ProfileForm from "@/components/ProfileForm";

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  // RLS makes sure this only ever returns YOUR profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, city")
    .eq("id", data.claims.sub)
    .single();

  const name = profile?.full_name || "Pet parent";

  return (
    <main className="space-y-6">
      <div className="text-center">
        <div className="mx-auto mb-4 grid h-24 w-24 place-items-center rounded-full bg-peach text-4xl font-semibold">
          {name.charAt(0).toUpperCase()}
        </div>
        <h1 className="text-2xl font-semibold">{name}</h1>
        <p className="text-muted">{data.claims.email}</p>
      </div>

      <ProfileForm fullName={profile?.full_name} city={profile?.city} />

      <form action={logout}>
        <button className="flex w-full items-center justify-center gap-2 rounded-full border border-black/10 bg-white py-4 font-medium text-red-600">
          <LogOut size={18} /> Log out
        </button>
      </form>
    </main>
  );
}