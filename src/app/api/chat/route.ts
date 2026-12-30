import { chatInstructions } from "@/lib/chat/instructions";
import { chatTools, runChatTool, soundsLikeEmergency } from "@/lib/chat/tools";
import type { ChatReply, ChatTurn } from "@/lib/chat/types";
import type { BookingConfirmation } from "@/lib/booking/types";
import { createLimiter, isSameOrigin, visitorOf } from "@/lib/guard";

/**
 * POST /api/chat { messages } -> { reply, confirmation? }
 *
 * Answers the website chat through OpenRouter. The key stays on the server.
 * Each message costs money, so length, history and rate are all capped.
 */

const MODELS = ["openai/gpt-5.4-mini", "anthropic/claude-haiku-4.5"];
const MAX_TURNS = 24;
const MAX_CHARS = 600;
const MAX_TOOL_ROUNDS = 5;
const TIMEOUT_MS = 25_000;

const isOverLimit = createLimiter(40, 10 * 60 * 1000);

type ToolCall = { id: string; type: "function"; function: { name: string; arguments: string } };
type ModelMessage =
  | { role: "system" | "user" | "assistant"; content: string | null; tool_calls?: ToolCall[] }
  | { role: "tool"; tool_call_id: string; content: string };

function fail(error: string, status: number) {
  return Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

function readTurns(body: unknown): ChatTurn[] | null {
  const list = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(list) || list.length === 0) return null;
  const turns: ChatTurn[] = [];
  for (const item of list.slice(-MAX_TURNS)) {
    const { role, text } = (item ?? {}) as Partial<ChatTurn>;
    if ((role !== "user" && role !== "assistant") || typeof text !== "string") return null;
    turns.push({ role, text: text.slice(0, MAX_CHARS) });
  }
  return turns[turns.length - 1].role === "user" ? turns : null;
}

function parseArguments(raw: string): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(raw || "{}");
    return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** Smaller models sometimes write the same paragraph twice in one reply. */
function withoutRepeats(reply: string): string {
  const paragraphs = reply.split(/\n+/).map((paragraph) => paragraph.trim());
  return paragraphs.filter((paragraph, index) => paragraph && paragraphs.indexOf(paragraph) === index).join("\n\n");
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    console.error("[chat] OPENROUTER_API_KEY is not set.");
    return fail("not_configured", 503);
  }
  if (!isSameOrigin(request)) return fail("forbidden", 403);
  if (isOverLimit(visitorOf(request))) return fail("too_many", 429);

  const turns = readTurns(await request.json().catch(() => null));
  if (!turns) return fail("invalid", 400);

  const baseUrl = process.env.OPENROUTER_BASE_URL ?? "https://openrouter.ai/api/v1";
  const messages: ModelMessage[] = [
    { role: "system", content: chatInstructions(new Date()) },
    ...turns.map((turn) => ({ role: turn.role, content: turn.text })),
  ];
  const isBackup = soundsLikeEmergency(turns.filter((turn) => turn.role === "user").map((turn) => turn.text));
  let confirmation: BookingConfirmation | undefined;

  try {
    for (let round = 0; round <= MAX_TOOL_ROUNDS; round += 1) {
      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          models: MODELS,
          provider: { require_parameters: true },
          messages,
          tools: chatTools,
          // On the last round it has to answer with what it has.
          tool_choice: round === MAX_TOOL_ROUNDS ? "none" : "auto",
          max_tokens: 400,
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) {
        console.error(`[chat] OpenRouter answered ${response.status}: ${(await response.text()).slice(0, 300)}`);
        return fail("failed", 502);
      }

      const data = (await response.json()) as {
        choices?: { message?: { content?: string | null; tool_calls?: ToolCall[] } }[];
      };
      const message = data.choices?.[0]?.message;
      if (!message) return fail("failed", 502);

      if (!message.tool_calls?.length) {
        const reply = withoutRepeats(message.content ?? "");
        if (!reply) return fail("failed", 502);
        return Response.json({ reply, confirmation } satisfies ChatReply, {
          headers: { "Cache-Control": "no-store" },
        });
      }

      messages.push({ role: "assistant", content: message.content ?? null, tool_calls: message.tool_calls });
      for (const call of message.tool_calls) {
        const outcome = await runChatTool(call.function.name, parseArguments(call.function.arguments), isBackup);
        confirmation = outcome.confirmation ?? confirmation;
        messages.push({ role: "tool", tool_call_id: call.id, content: JSON.stringify(outcome.result) });
      }
    }
    return fail("failed", 502);
  } catch (error) {
    console.error("[chat] Request failed:", error instanceof Error ? error.message : "unknown error");
    return fail("failed", 502);
  }
}
