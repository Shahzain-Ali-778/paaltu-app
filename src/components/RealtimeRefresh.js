"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// Invisible helper: reloads the page's data when rows in a table change.
// RLS still applies — you only hear about rows you're allowed to see.
export default function RealtimeRefresh({ table, filter, channelName }) {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    let channel;
    let stopped = false;

    async function start() {
      await supabase.realtime.setAuth(); // listen as the logged-in user
      if (stopped) return; // the page was left while we were waiting
      channel = supabase
        // A unique name each time, so an old channel can never be reused by mistake
        .channel(`${channelName}-${Math.random().toString(36).slice(2)}`)
        .on("postgres_changes", { event: "*", schema: "public", table, ...(filter ? { filter } : {}) }, () =>
          router.refresh()
        )
        .subscribe();
    }
    start();

    return () => {
      stopped = true;
      if (channel) supabase.removeChannel(channel);
    };
  }, [table, filter, channelName, router]);

  return null;
}
