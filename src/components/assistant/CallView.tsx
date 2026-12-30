"use client";

import { Mic, MicOff, PhoneOff } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { buttonClasses } from "@/components/button-styles";
import { business } from "@/config/business";
import { closeAssistant } from "@/lib/assistant-store";
import type { useAgentCall } from "@/lib/call/use-agent-call";

const { assistant, contact } = business;
const words = assistant.call;

function clock(total: number): string {
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

function statusText({ state }: ReturnType<typeof useAgentCall>): string {
  switch (state.status) {
    case "ready":
      return words.intro;
    case "connecting":
      return words.connecting;
    case "ended":
      return words.ended;
    case "error":
      return words.errors[state.reason];
    case "live":
      if (state.agentSpeaking) return words.speaking;
      return state.muted ? words.muted : words.listening;
  }
}

export function CallView({ call }: { call: ReturnType<typeof useAgentCall> }) {
  const { state, seconds, start, end, toggleMute } = call;
  const intro = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    void import("livekit-client").catch(() => undefined);
  }, []);

  return (
    <div className="p-4">
      <audio ref={intro} preload="auto" src="/wyatt-intro.mp3" />
      <div className="flex items-baseline justify-between gap-4">
        <p role="status" className="text-lg">{statusText(call)}</p>
        {state.status === "live" ? <p className="type-h3 tabular-nums">{clock(seconds)}</p> : null}
      </div>

      {state.status === "live" ? (
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button type="button" aria-pressed={state.muted} onClick={toggleMute} className={buttonClasses("outline")}>
            {state.muted ? <MicOff aria-hidden="true" className="size-5" /> : <Mic aria-hidden="true" className="size-5" />}
            {state.muted ? words.unmute : words.mute}
          </button>
          <button type="button" onClick={end} className={buttonClasses("dark")}>
            <PhoneOff aria-hidden="true" className="size-5" />
            {words.hangUp}
          </button>
        </div>
      ) : (
        <>
          <button type="button" disabled={state.status === "connecting"} onClick={() => start(intro.current)} className={buttonClasses("main", "mt-5 w-full")}>
            <Mic aria-hidden="true" className="size-5" />
            {state.status === "ready" || state.status === "connecting" ? words.start : words.startAgain}
          </button>
          <p className="type-small mt-4 text-muted-foreground">
            {words.notice}{" "}
            <a href={contact.phoneHref} className="font-medium text-foreground underline underline-offset-4">
              {words.orCall} <span className="whitespace-nowrap tabular-nums">{contact.phoneDisplay}</span>
            </a>
          </p>
        </>
      )}
      <p className="type-small mt-3 text-muted-foreground">
        {business.privacy.shortNotice}{" "}
        <Link href={business.privacy.href} onClick={() => {
          if (state.status === "connecting" || state.status === "live") end();
          closeAssistant();
        }} className="underline underline-offset-4">
          {business.privacy.linkText}
        </Link>
      </p>
    </div>
  );
}
