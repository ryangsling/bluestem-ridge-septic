"use client";

import { MessageCircle, Phone, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

import { AskButton } from "@/components/assistant/AskButton";
import { CallView } from "@/components/assistant/CallView";
import { ChatView } from "@/components/assistant/ChatView";
import { business } from "@/config/business";
import { closeAssistant, openAssistant, useAssistant } from "@/lib/assistant-store";
import { useAgentCall } from "@/lib/call/use-agent-call";
import { useChat } from "@/lib/chat/use-chat";
import { cn } from "@/lib/utils";

const { assistant } = business;

/** Wyatt: one panel for typing and talking. Mounted once, in the layout. */
export function Assistant() {
  const { open, mode } = useAssistant();
  const pathname = usePathname();
  const [bookingVisible, setBookingVisible] = useState(false);
  const chat = useChat();
  const call = useAgentCall(assistant.call.maxSeconds);
  const panel = useRef<HTMLDivElement>(null);
  const onCall = call.state.status === "connecting" || call.state.status === "live";

  // Call buttons come and go as a call moves on, so focus returns to the panel.
  useEffect(() => {
    if (open) panel.current?.focus({ preventScroll: true });
  }, [open, mode, call.state.status]);

  useEffect(() => {
    const form = document.getElementById(business.booking.anchor);
    if (!form) return;
    const observer = new IntersectionObserver(([entry]) => setBookingVisible(entry.isIntersecting));
    observer.observe(form);
    return () => observer.disconnect();
  }, [pathname]);

  function close() {
    if (onCall) call.end();
    closeAssistant();
  }

  function switchTo(next: "chat" | "call") {
    if (next === "chat" && onCall) call.end();
    openAssistant({ mode: next });
  }

  if (!open) {
    if (pathname === "/" && bookingVisible) return null;
    return (
      <div className="fixed right-6 bottom-6 z-30 hidden md:block">
        <AskButton variant="outline" className="bg-paper hover:bg-mist">
          <MessageCircle aria-hidden="true" className="size-5" />
          {assistant.launcher}
        </AskButton>
      </div>
    );
  }

  return (
    <div
      ref={panel}
      role="dialog"
      aria-label={`${assistant.name}, ${assistant.role}`}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === "Escape") close();
      }}
      className={cn(
        "fixed inset-x-0 bottom-0 z-50 flex flex-col rounded-t-3xl border border-ink bg-paper outline-none sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[25rem] sm:rounded-3xl",
        mode === "chat" && "h-[min(36rem,calc(100dvh-4rem))]",
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border py-2.5 pr-2.5 pl-5">
        <div className="leading-tight">
          <p className="type-h3">{assistant.name}</p>
          <p className="type-small text-muted-foreground">{assistant.role}</p>
        </div>
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => switchTo(mode === "chat" ? "call" : "chat")}
            className="flex min-h-11 items-center gap-2 rounded-full px-3 font-medium hover:bg-mist"
          >
            {mode === "chat" ? <Phone aria-hidden="true" className="size-5" /> : <MessageCircle aria-hidden="true" className="size-5" />}
            {mode === "chat" ? assistant.talk : assistant.backToChat}
          </button>
          <button type="button" aria-label={assistant.close} onClick={close} className="flex size-11 items-center justify-center rounded-full hover:bg-mist">
            <X aria-hidden="true" className="size-6" />
          </button>
        </div>
      </div>
      {mode === "chat" ? <ChatView chat={chat} /> : <CallView call={call} />}
    </div>
  );
}
