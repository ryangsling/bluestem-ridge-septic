import { business } from "@/config/business";
import { practiceCall, practiceSession } from "@/lib/call/practice";
import type { CallSession } from "@/lib/call/types";
import { createLimiter, isSameOrigin, visitorOf } from "@/lib/guard";

/**
 * POST /api/call-session -> { url, token }
 *
 * Starts a browser call with the Cartesia voice agent. The API key stays on
 * the server; the browser only receives a short-lived token for one call.
 *
 * Every call costs money, so this only answers requests from our own pages
 * and limits how often one visitor can start a call.
 */

const API_VERSION = "2026-08-14";
const UPSTREAM_TIMEOUT_MS = 10_000;

/** Five calls per visitor every ten minutes. */
const isOverLimit = createLimiter(5, 10 * 60 * 1000);

function fail(error: string, status: number) {
  return Response.json(
    { ok: false, error },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const apiKey = process.env.CARTESIA_API_KEY;
  const agentId = process.env.CARTESIA_AGENT_ID;
  const baseUrl = process.env.CARTESIA_BASE_URL ?? "https://api.cartesia.ai";

  if (!apiKey || !agentId) {
    console.error("[call-session] CARTESIA_API_KEY or CARTESIA_AGENT_ID is not set.");
    return fail("not_configured", 503);
  }
  if (!isSameOrigin(request)) return fail("forbidden", 403);

  if (isOverLimit(visitorOf(request))) return fail("too_many_calls", 429);

  try {
    const code = new URL(request.url).searchParams.get("for");
    const localIntro = request.headers.get("X-Wyatt-Intro") === "local";
    const practice = code === null ? null : practiceSession(code, localIntro);
    if (code !== null && !practice) return fail("unknown_practice_link", 404);
    const response = await fetch(
      `${baseUrl}/v1/agents/webrtc/${encodeURIComponent(agentId)}/sessions`,
      {
        method: "POST",
        headers: {
          "Cartesia-Version": API_VERSION,
          "Content-Type": "application/json",
          "X-API-Key": apiKey,
        },
        body: JSON.stringify(practice ?? {
          dynamic_variables: { practice_mode: false },
          config_overrides: localIntro ? { initial_message: business.assistant.call.openingQuestion } : undefined,
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      },
    );
    if (!response.ok) {
      // The body explains the failure and holds no credentials.
      const detail = (await response.text()).slice(0, 300);
      console.error(`[call-session] Cartesia answered ${response.status}: ${detail}`);
      return fail("upstream", 502);
    }
    const { url, token, call_id } = await response.json();
    if (!url || !token) {
      console.error("[call-session] Cartesia answered without a url or token.");
      return fail("upstream", 502);
    }
    if (practice) await practiceCall(call_id, true);
    return Response.json({ url, token, ...(practice && { maxSeconds: business.practice.seconds }) } satisfies CallSession, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("[call-session] Could not reach Cartesia:", error);
    return fail("upstream", 502);
  }
}
