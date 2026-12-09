"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { supabase } from "@/lib/supabase";

export type ChatMessage = {
  id: number;
  customer_email: string;
  sender_role: "customer" | "admin";
  body: string;
  created_at: string;
};

interface ChatThreadProps {
  customerEmail: string;
  senderRole: "customer" | "admin";
  emptyText?: string;
  heightClass?: string;
}

const POLL_INTERVAL_MS = 5000;
const MAX_LENGTH = 2000;

async function fetchConversation(
  customerEmail: string
): Promise<{ data: ChatMessage[]; error: string | null }> {
  const { data, error } = await supabase
    .from("chat_messages")
    .select("id, customer_email, sender_role, body, created_at")
    .eq("customer_email", customerEmail)
    .order("created_at", { ascending: true })
    .limit(300);
  if (error) return { data: [], error: error.message };
  return { data: (data as ChatMessage[]) || [], error: null };
}

// Satu percakapan antara pembeli (customerEmail) dan admin.
// Pesan diambil ulang secara berkala, jadi balasan admin muncul tanpa reload.
export default function ChatThread({
  customerEmail,
  senderRole,
  emptyText = "Belum ada pesan. Mulai percakapan dengan mengetik di bawah.",
  heightClass = "h-96",
}: ChatThreadProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const { data, error } = await fetchConversation(customerEmail);
    if (error) {
      setError(`Gagal memuat pesan: ${error}`);
      return;
    }
    setError(null);
    setMessages(data);
  }, [customerEmail]);

  // Pesan diambil ulang tiap beberapa detik. Pembersihan timer dilakukan saat email berganti.
  useEffect(() => {
    let cancelled = false;
    const poll = async () => {
      const { data, error } = await fetchConversation(customerEmail);
      if (cancelled) return;
      if (error) {
        setError(`Gagal memuat pesan: ${error}`);
        return;
      }
      setError(null);
      setMessages(data);
    };
    void poll();
    const timer = setInterval(poll, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [customerEmail]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    const { error } = await supabase.from("chat_messages").insert({
      customer_email: customerEmail,
      sender_role: senderRole,
      body,
    });
    setSending(false);
    if (error) {
      setError(`Gagal mengirim pesan: ${error.message}`);
      return;
    }
    setDraft("");
    await load();
  };

  return (
    <div className="bloom-panel flex flex-col overflow-hidden">
      <div
        ref={listRef}
        className={`${heightClass} overflow-y-auto p-5 space-y-3 bg-[var(--bg-canvas)]`}
      >
        {messages.length === 0 && (
          <p className="text-xs opacity-70 text-center pt-10">{emptyText}</p>
        )}
        {messages.map((m) => {
          const mine = m.sender_role === senderRole;
          return (
            <div
              key={m.id}
              className={`flex flex-col max-w-[78%] ${mine ? "ml-auto items-end" : "items-start"}`}
            >
              <p className="text-[10px] font-bold opacity-60 mb-1">
                {mine ? "Anda" : m.sender_role === "admin" ? "Admin Invitas" : "Pembeli"}
              </p>
              <div
                className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words ${
                  mine
                    ? "bg-[#3D1546] dark:bg-[#D26230] text-white rounded-br-sm"
                    : "bg-[var(--bg-pill)] rounded-bl-sm"
                }`}
              >
                {m.body}
              </div>
              <p className="text-[10px] opacity-50 mt-1">
                {new Date(m.created_at).toLocaleString("id-ID", {
                  dateStyle: "short",
                  timeStyle: "short",
                })}
              </p>
            </div>
          );
        })}
      </div>

      {error && (
        <p className="px-5 pt-3 text-xs text-red-600 dark:text-red-400">{error}</p>
      )}

      <form
        onSubmit={send}
        className="flex items-end gap-3 p-4 border-t border-[var(--border-subtle)]"
      >
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
          maxLength={MAX_LENGTH}
          rows={2}
          placeholder={
            senderRole === "admin"
              ? "Balas pesan pembeli... (Enter untuk kirim)"
              : "Tulis pesan untuk admin... (Enter untuk kirim)"
          }
          className="flex-1 resize-none rounded-2xl px-4 py-2.5 text-sm bg-[var(--bg-pill)] border border-transparent focus:border-[#D26230] outline-none"
        />
        <button
          type="submit"
          disabled={sending || !draft.trim()}
          className="h-11 px-5 rounded-full bg-[#D26230] text-white text-xs font-extrabold flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
          <span>Kirim</span>
        </button>
      </form>
    </div>
  );
}
