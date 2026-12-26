"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { inputClass } from "@/components/button-styles";
import { business } from "@/config/business";
import { takePendingMessage, useAssistant } from "@/lib/assistant-store";
import type { useChat } from "@/lib/chat/use-chat";
import { cn } from "@/lib/utils";

const { assistant, contact } = business;
const fromWyatt = "self-start bg-mist text-foreground";

export function ChatView({ chat }: { chat: ReturnType<typeof useChat> }) {
  const { entries, error, busy, send } = chat;
  const { pending } = useAssistant();
  const [draft, setDraft] = useState("");
  const log = useRef<HTMLDivElement>(null);

  // A button elsewhere on the page opened the panel with a first message.
  useEffect(() => {
    if (!pending || busy) return;
    const message = takePendingMessage();
    if (message) void send(message);
  }, [pending, busy, send]);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [entries, busy, error]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy || !draft.trim()) return;
    void send(draft);
    setDraft("");
  }

  return (
    <>
      <div ref={log} role="log" aria-live="polite" tabIndex={0} aria-label={assistant.name} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        <p className={cn("max-w-[85%] rounded-2xl px-4 py-3", fromWyatt)}>{assistant.greeting}</p>

        {entries.length === 0 && !busy ? (
          <ul className="flex flex-wrap gap-2">
            {assistant.suggestions.map((suggestion) => (
              <li key={suggestion}>
                <button
                  type="button"
                  onClick={() => void send(suggestion)}
                  className="min-h-11 rounded-full border border-input px-4 text-left font-medium hover:border-ink"
                >
                  {suggestion}
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        {entries.map((entry, index) => (
          <div key={index} className={cn("flex max-w-[85%] flex-col gap-2", entry.role === "user" ? "self-end" : "self-start")}>
            <p className={cn("rounded-2xl px-4 py-3 whitespace-pre-line", entry.role === "user" ? "bg-ink text-paper" : fromWyatt)}>
              {entry.text}
            </p>
            {entry.confirmation ? (
              <div className="rounded-2xl border-2 border-leaf px-4 py-3">
                <p className="font-medium text-leaf">{assistant.booked}</p>
                <p className="type-h3">
                  {entry.confirmation.dayName}, {entry.confirmation.dateLabel}{" "}
                  <span className="whitespace-nowrap">{entry.confirmation.timeLabel}</span>
                </p>
                <p className="type-small mt-1 text-muted-foreground">{business.booking.demoNote}</p>
              </div>
            ) : null}
          </div>
        ))}

        {busy ? <p className={cn("type-small rounded-2xl px-4 py-3 text-muted-foreground", fromWyatt)}>{assistant.typing}</p> : null}
        {error ? (
          <p role="alert" className="rounded-2xl bg-alarm/10 px-4 py-3">
            {assistant.errors[error]}{" "}
            <a href={contact.phoneHref} className="font-medium whitespace-nowrap underline underline-offset-4">
              {contact.phoneDisplay}
            </a>
          </p>
        ) : null}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 border-t border-border p-3">
        <input
          type="text"
          value={draft}
          maxLength={600}
          autoComplete="off"
          enterKeyHint="send"
          aria-label={assistant.inputLabel}
          placeholder={assistant.placeholder}
          onChange={(event) => setDraft(event.target.value)}
          className={inputClass}
        />
        <button
          type="submit"
          aria-label={assistant.send}
          disabled={busy || !draft.trim()}
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-lamp text-ink hover:bg-lamp-dark disabled:opacity-50"
        >
          <ArrowUp aria-hidden="true" className="size-5" />
        </button>
      </form>
    </>
  );
}
