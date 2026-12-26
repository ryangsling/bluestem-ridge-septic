import { useSyncExternalStore } from "react";

/** Lets any button open Wyatt's panel, with a first message or on a call. */
export type AssistantState = {
  open: boolean;
  mode: "chat" | "call";
  /** A message to send as soon as the panel opens. */
  pending: string | null;
};

const closed: AssistantState = { open: false, mode: "chat", pending: null };
let state = closed;
const listeners = new Set<() => void>();

function update(next: AssistantState) {
  state = next;
  listeners.forEach((listener) => listener());
}

export function openAssistant({
  mode = "chat",
  message = null,
}: { mode?: AssistantState["mode"]; message?: string | null } = {}) {
  update({ open: true, mode, pending: message });
}

export function closeAssistant() {
  update(closed);
}

/** Hands over the pending message once. */
export function takePendingMessage(): string | null {
  const { pending } = state;
  if (pending) update({ ...state, pending: null });
  return pending;
}

export function useAssistant(): AssistantState {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => state,
    () => closed,
  );
}
