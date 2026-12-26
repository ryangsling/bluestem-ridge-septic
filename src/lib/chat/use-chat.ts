"use client";

import { useCallback, useRef, useState } from "react";

import type { BookingConfirmation } from "@/lib/booking/types";

import type { ChatReply, ChatTurn } from "./types";

export type ChatError = "not_configured" | "too_many" | "failed";
export type ChatEntry = ChatTurn & { confirmation?: BookingConfirmation };

/** One conversation with the website assistant. Kept until the page reloads. */
export function useChat() {
  const [entries, setEntries] = useState<ChatEntry[]>([]);
  const [error, setError] = useState<ChatError | null>(null);
  const [busy, setBusy] = useState(false);
  const history = useRef<ChatEntry[]>([]);
  const inFlight = useRef(false);

  const send = useCallback(async (raw: string) => {
    const text = raw.trim();
    if (!text || inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError(null);

    // After a failure the last message is still unanswered, so it is replaced
    // instead of sending two visitor messages in a row.
    const last = history.current[history.current.length - 1];
    const before = last?.role === "user" ? history.current.slice(0, -1) : history.current;
    history.current = [...before, { role: "user", text }];
    setEntries(history.current);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.current.map((entry) => ({ role: entry.role, text: entry.text })),
        }),
      });
      if (!response.ok) {
        setError(response.status === 503 ? "not_configured" : response.status === 429 ? "too_many" : "failed");
        return;
      }
      const { reply, confirmation } = (await response.json()) as ChatReply;
      history.current = [...history.current, { role: "assistant", text: reply, confirmation }];
      setEntries(history.current);
    } catch {
      setError("failed");
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }, []);

  return { entries, error, busy, send };
}
