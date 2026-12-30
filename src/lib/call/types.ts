/** What the browser needs to join one call. The token is short-lived. */
export type CallSession = { url: string; token: string; maxSeconds?: number };

export type CallError = "mic" | "busy" | "failed";

export type CallState =
  | { status: "ready" }
  | { status: "connecting" }
  | { status: "live"; agentSpeaking: boolean; muted: boolean }
  | { status: "ended" }
  | { status: "error"; reason: CallError };
