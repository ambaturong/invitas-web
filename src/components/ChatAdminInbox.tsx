"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import ChatThread, { type ChatMessage } from "./ChatThread";

type Conversation = {
  email: string;
  name: string;
  last: ChatMessage;
  needsReply: boolean;
};

const INBOX_POLL_MS = 10000;

// Daftar percakapan pembeli di dashboard admin.
export default function ChatAdminInbox() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const poll = async () => {
      const result = await fetchInbox();
      if (cancelled) return;
      if (result.error) {
        setError(`Gagal memuat pesan: ${result.error}`);
        return;
      }
      setError(null);
      setConversations(result.conversations);
    };
    void poll();
    const timer = setInterval(poll, INBOX_POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  const activeEmail = useMemo(() => {
    if (selectedEmail && conversations.some((c) => c.email === selectedEmail)) {
      return selectedEmail;
    }
    return conversations[0]?.email ?? null;
  }, [selectedEmail, conversations]);

  const active = conversations.find((c) => c.email === activeEmail) ?? null;
  const waitingCount = conversations.filter((c) => c.needsReply).length;

  return (
    <div className="space-y-4">
      <div className="bloom-panel p-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold">Pesan Pelanggan</h2>
          <p className="text-xs opacity-70">
            {conversations.length} percakapan • {waitingCount} menunggu balasan
          </p>
        </div>
      </div>

      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}

      {conversations.length === 0 ? (
        <div className="bloom-panel p-10 text-center text-sm opacity-70">
          Belum ada pesan masuk dari pembeli.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 bloom-panel p-2 max-h-[560px] overflow-y-auto space-y-1">
            {conversations.map((c) => {
              const selected = c.email === activeEmail;
              return (
                <button
                  key={c.email}
                  type="button"
                  onClick={() => setSelectedEmail(c.email)}
                  className={`w-full text-left p-3 rounded-2xl cursor-pointer transition-colors ${
                    selected
                      ? "bg-[#DFD1B8]/65 dark:bg-[#3D1546]"
                      : "hover:bg-[var(--bg-pill)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold truncate">{c.name}</p>
                    {c.needsReply && (
                      <span className="shrink-0 px-2 py-0.5 rounded-full bg-[#D26230] text-white text-[10px] font-extrabold">
                        Perlu dibalas
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] opacity-70 truncate">{c.email}</p>
                  <p className="text-xs opacity-80 truncate mt-1">{c.last.body}</p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 space-y-3">
            {active && (
              <>
                <div className="px-1">
                  <p className="text-sm font-extrabold">{active.name}</p>
                  <p className="text-xs opacity-70">{active.email}</p>
                </div>
                <ChatThread
                  key={active.email}
                  customerEmail={active.email}
                  senderRole="admin"
                  emptyText="Belum ada pesan dari pembeli ini."
                  heightClass="h-[460px]"
                />
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

async function fetchInbox(): Promise<{
  conversations: Conversation[];
  error: string | null;
}> {
  const [msgRes, userRes] = await Promise.all([
    supabase
      .from("chat_messages")
      .select("id, customer_email, sender_role, body, created_at")
      .order("created_at", { ascending: false })
      .limit(1000),
    supabase.from("users").select("email, name"),
  ]);

  if (msgRes.error) return { conversations: [], error: msgRes.error.message };

  const names = new Map<string, string>();
  for (const u of (userRes.data as { email: string; name: string }[]) || []) {
    if (u.email) names.set(u.email.toLowerCase(), u.name);
  }

  // Data sudah urut terbaru dulu, jadi pesan pertama per email adalah yang terakhir.
  const latest = new Map<string, ChatMessage>();
  for (const m of (msgRes.data as ChatMessage[]) || []) {
    const key = m.customer_email.toLowerCase();
    if (!latest.has(key)) latest.set(key, m);
  }

  const conversations: Conversation[] = Array.from(latest.entries()).map(
    ([email, last]) => ({
      email,
      name: names.get(email) || email,
      last,
      needsReply: last.sender_role === "customer",
    })
  );
  conversations.sort((a, b) => {
    if (a.needsReply !== b.needsReply) return a.needsReply ? -1 : 1;
    return b.last.created_at.localeCompare(a.last.created_at);
  });
  return { conversations, error: null };
}
