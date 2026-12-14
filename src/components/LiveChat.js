"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatTime } from "@/lib/appointments";

// Real-time chat between a pet owner and a vet.
// New messages arrive through Supabase Realtime — no refreshing needed.
export default function LiveChat({ thread, initialMessages, myUserId, otherName, canSend }) {
  const router = useRouter();
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [connected, setConnected] = useState(false);
  const bottomRef = useRef(null);

  // Add a message once (it can arrive both from our own insert and from Realtime)
  function addMessage(msg) {
    setMessages((list) => (list.some((m) => m.id === msg.id) ? list : [...list, msg]));
  }

  // Listen for new messages and thread changes (vet joins / chat closed)
  useEffect(() => {
    const supabase = createClient();
    let channel;
    let stopped = false;

    async function start() {
      await supabase.realtime.setAuth(); // listen as the logged-in user, so RLS applies
      if (stopped) return; // the page was left while we were waiting
      channel = supabase
        // A unique name each time, so an old channel can never be reused by mistake
        .channel(`thread-${thread.id}-${Math.random().toString(36).slice(2)}`)
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "expert_messages", filter: `thread_id=eq.${thread.id}` },
          (payload) => addMessage(payload.new)
        )
        .on(
          "postgres_changes",
          { event: "UPDATE", schema: "public", table: "expert_threads", filter: `id=eq.${thread.id}` },
          () => router.refresh() // e.g. "Dr. Ayesha joined" or "chat closed"
        )
        .subscribe((status) => setConnected(status === "SUBSCRIBED"));
    }
    start();

    return () => {
      stopped = true;
      if (channel) supabase.removeChannel(channel);
    };
  }, [thread.id, router]);

  // Scroll to the newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(e) {
    e.preventDefault();
    const content = input.trim();
    if (!content || sending) return;
    setSending(true);
    setError(null);

    const supabase = createClient();
    const { data, error: sendError } = await supabase
      .from("expert_messages")
      .insert({ thread_id: thread.id, content })
      .select("id, sender_id, content, created_at")
      .single();

    setSending(false);
    if (sendError) {
      setError(sendError.message);
      return;
    }
    setInput("");
    addMessage(data);
  }

  return (
    <>
      <p className="mb-3 flex items-center justify-center gap-1.5 text-xs text-muted">
        <span className={`h-2 w-2 rounded-full ${connected ? "bg-green-500" : "bg-black/20"}`} />
        {connected ? "Live" : "Connecting…"}
      </p>

      <div className="space-y-3 pb-44">
        {messages.length === 0 && (
          <p className="py-6 text-center text-sm text-muted">No messages yet. Say hello 👋</p>
        )}

        {messages.map((m) => {
          const mine = m.sender_id === myUserId;
          return (
            <div key={m.id} className={`flex flex-col ${mine ? "items-end" : "items-start"}`}>
              <div
                className={`max-w-[85%] rounded-[1.5rem] px-5 py-3 ${
                  mine ? "rounded-br-md bg-brand text-white" : "rounded-bl-md bg-white"
                }`}
              >
                {m.content}
              </div>
              <span className="mt-1 px-2 text-[11px] text-muted">
                {mine ? "You" : otherName} · {formatTime(m.created_at)}
              </span>
            </div>
          );
        })}

        {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        <div ref={bottomRef} />
      </div>

      {canSend ? (
        <form
          onSubmit={send}
          className="fixed inset-x-0 bottom-24 z-40 mx-auto flex w-[calc(100%-2.5rem)] max-w-sm items-center gap-2 rounded-full bg-white p-2 pl-5 shadow-lg shadow-black/5"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={1000}
            placeholder="Type a message…"
            className="min-w-0 flex-1 bg-transparent py-2 outline-none"
          />
          <button
            disabled={sending || !input.trim()}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand text-white disabled:opacity-40"
            aria-label="Send"
          >
            <ArrowUp size={20} />
          </button>
        </form>
      ) : null}
    </>
  );
}
