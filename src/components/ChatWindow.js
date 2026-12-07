"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUp, History, Plus, ExternalLink, TriangleAlert } from "lucide-react";
import { SPECIES } from "@/lib/pets";
import MessageText from "@/components/MessageText";

export default function ChatWindow({ pets, initialPetId, conversation, initialMessages, recentChats }) {
  const router = useRouter();
  const [petId, setPetId] = useState(conversation?.pet_id ?? initialPetId ?? pets[0]?.id ?? null);
  const [conversationId, setConversationId] = useState(conversation?.id ?? null);
  const [messages, setMessages] = useState(initialMessages ?? []);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const bottomRef = useRef(null);

  const pet = pets.find((p) => p.id === petId);
  const started = messages.length > 0;

  // Scroll to the newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const suggestions = pet
    ? [
        `What should I feed ${pet.name}?`,
        `${pet.name} is not eating since yesterday`,
        pet.species === "parrot" ? `Can ${pet.name} eat hari mirch?` : `How do I keep ${pet.name} cool in summer?`,
        `Which vaccines does ${pet.name} need?`,
      ]
    : ["I found a kitten. What should I feed it?", "How do I keep my dog cool in summer?", "What should a parrot eat?"];

  async function send(text) {
    const message = (text ?? input).trim();
    if (!message || sending) return;
    setInput("");
    setError(null);
    setSending(true);
    setMessages((m) => [...m, { id: `temp-${Date.now()}`, role: "user", content: message }]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, petId, conversationId }),
      });
      const data = await res.json();
      if (data.conversationId && !conversationId) {
        setConversationId(data.conversationId);
        // Put the chat id in the address bar, so refreshing keeps this chat
        window.history.replaceState(null, "", `/chat?c=${data.conversationId}`);
      }
      if (!res.ok) throw new Error(data.error);
      setMessages((m) => [...m, data.message]);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSending(false);
    }
  }

  function newChat() {
    router.push(petId ? `/chat?pet=${petId}` : "/chat");
  }

  return (
    <main className="pb-24">
      {/* Header */}
      <header className="mb-5 flex items-center justify-between">
        <button
          onClick={() => setShowHistory((s) => !s)}
          className="grid h-11 w-11 place-items-center rounded-full bg-white"
          aria-label="Past chats"
        >
          <History size={20} />
        </button>
        <h1 className="text-lg font-medium">Ask Paaltu</h1>
        <button onClick={newChat} className="grid h-11 w-11 place-items-center rounded-full bg-white" aria-label="New chat">
          <Plus size={20} />
        </button>
      </header>

      {/* Past chats */}
      {showHistory && (
        <div className="mb-5 rounded-[1.5rem] bg-white p-4">
          <p className="mb-2 text-sm font-medium">Past chats</p>
          {recentChats.length === 0 && <p className="text-sm text-muted">No chats yet.</p>}
          <ul className="space-y-1">
            {recentChats.map((c) => (
              <li key={c.id}>
                <Link href={`/chat?c=${c.id}`} className="block truncate rounded-xl px-3 py-2 text-sm hover:bg-cream">
                  {c.pets ? `${SPECIES[c.pets.species]?.emoji} ` : "💬 "}
                  {c.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Which pet is this about? (locked once the chat starts) */}
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {(started ? pets.filter((p) => p.id === petId) : pets).map((p) => (
          <button
            key={p.id}
            disabled={started}
            onClick={() => setPetId(p.id)}
            className={`shrink-0 rounded-full px-5 py-3 text-sm font-medium ${
              p.id === petId ? "bg-ink text-white" : "bg-white text-ink"
            }`}
          >
            {SPECIES[p.species].emoji} {p.name}
          </button>
        ))}
        {!started && (
          <button
            onClick={() => setPetId(null)}
            className={`shrink-0 rounded-full px-5 py-3 text-sm font-medium ${
              petId === null ? "bg-ink text-white" : "bg-white text-ink"
            }`}
          >
            💬 General
          </button>
        )}
        {started && !pet && (
          <span className="rounded-full bg-ink px-5 py-3 text-sm font-medium text-white">💬 General</span>
        )}
      </div>

      {/* Empty state */}
      {!started && (
        <div className="mb-6 rounded-[1.75rem] bg-lavender p-6">
          <p className="text-2xl font-semibold">Assalam-o-Alaikum! 🐾</p>
          <p className="mt-1 text-ink/70">
            Ask me anything about {pet ? pet.name : "your pet"}: food, health, behaviour. English or Roman Urdu is fine.
          </p>
          <div className="mt-4 flex flex-col gap-2">
            {suggestions.map((s) => (
              <button key={s} onClick={() => send(s)} className="rounded-2xl bg-white/80 px-4 py-3 text-left text-sm">
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="space-y-4">
        {messages.map((m) => (
          <Bubble key={m.id} message={m} />
        ))}

        {sending && (
          <div className="w-fit animate-pulse rounded-[1.5rem] rounded-bl-md bg-white px-5 py-4 text-sm text-muted">
            Paaltu is thinking…
          </div>
        )}

        {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        <div ref={bottomRef} />
      </div>

      {/* Input bar (sits above the bottom menu) */}
      <form
        onSubmit={(e) => { e.preventDefault(); send(); }}
        className="fixed inset-x-0 bottom-24 z-40 mx-auto flex w-[calc(100%-2.5rem)] max-w-sm items-center gap-2 rounded-full bg-white p-2 pl-5 shadow-lg shadow-black/5"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={pet ? `Ask about ${pet.name}…` : "Ask about your pet…"}
          maxLength={1000}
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

      <p className="mt-6 text-center text-xs text-muted">
        Paaltu gives general guidance, not a diagnosis. In an emergency, go to a vet.
      </p>
    </main>
  );
}

function Bubble({ message }) {
  if (message.role === "user") {
    return (
      <div className="ml-auto w-fit max-w-[85%] rounded-[1.5rem] rounded-br-md bg-brand px-5 py-3 text-white">
        {message.content}
      </div>
    );
  }

  const isEmergency = message.safety_flag === "emergency";

  return (
    <div className="max-w-[92%] space-y-2">
      <div
        className={`rounded-[1.5rem] rounded-bl-md px-5 py-4 text-[15px] leading-relaxed ${
          isEmergency ? "border-2 border-red-300 bg-red-50 text-red-900" : "bg-white"
        }`}
      >
        <MessageText text={message.content} />
        {isEmergency && (
          <Link href="/vet" className="mt-4 block rounded-full bg-red-600 py-3 text-center font-medium text-white">
            Find a vet now
          </Link>
        )}
      </div>

      {message.safety_flag === "toxic_food" && (
        <p className="flex items-center gap-1.5 text-xs text-red-700">
          <TriangleAlert size={14} /> Paaltu safety rules flagged a dangerous food
        </p>
      )}

      {message.sources?.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {message.sources.map((s) => (
            <a
              key={s.url}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs"
            >
              <span className="rounded bg-lavender px-1 font-semibold">{s.n}</span>
              {s.source}
              <ExternalLink size={12} className="text-muted" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
