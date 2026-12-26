"use client";

import type { ReactNode } from "react";

import { buttonClasses, type ButtonVariant } from "@/components/button-styles";
import { openAssistant, type AssistantState } from "@/lib/assistant-store";

/** Opens the assistant panel. */
export function AskButton({
  mode,
  message,
  variant,
  className,
  children,
}: {
  mode?: AssistantState["mode"];
  message?: string;
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={() => openAssistant({ mode, message })}
      className={buttonClasses(variant, className)}
    >
      {children}
    </button>
  );
}
