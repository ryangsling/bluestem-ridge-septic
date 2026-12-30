import { business } from "@/config/business";
import { describeSlot } from "@/lib/booking/schedule";
import type { BookingRequest } from "@/lib/booking/types";
import { fill } from "@/lib/template";

type Turn = { role: string; text?: string; end_reason?: string };
const { voice } = business.booking;

function words(text: string) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

/** Only the caller's next complete answer to this exact review can authorize a write. */
export function accepted(transcript: Turn[], readback: string) {
  const turns = transcript.filter(turn => turn.text && ["user", "assistant"].includes(turn.role));
  const lastUser = turns.findLastIndex(turn => turn.role === "user");
  const reply = turns[lastUser];
  const question = turns[lastUser - 1];
  if (!reply || question?.role !== "assistant" || question.end_reason === "interrupted") return false;
  return /^yes(?: please| book it(?: please)?| that s correct| that is correct)?$/.test(words(reply.text!))
    && words(question.text!) === words(readback);
}

export function voiceReview(request: BookingRequest) {
  const { name, address, phone, date, time, service, notes, callId } = request;
  const town = business.serviceArea.towns.find(town => (` ${words(address)} `).includes(` ${words(town)} `));
  if (!callId || !town || !/^\d+\s+\S+/.test(address) || !/^\p{L}[\p{L}'’-]*\s+\p{L}[\p{L} '’-]*$/u.test(name)) {
    return { instruction: voice.missing };
  }
  const slot = describeSlot(date, time, false);
  const price = business.services.find(entry => entry.name === service)!.price;
  const readback = fill(voice.readback, {
    name, address, service, price, day: slot.dayName, date: slot.dateLabel, time: slot.timeLabel,
    phone: phone.split("").join(" "), notes: notes ? fill(voice.notes, { notes }) : "",
  });
  return { readback, instruction: voice.review };
}

export async function confirmedAfterCall(callId: string, readback: string) {
  const { CARTESIA_API_KEY, CARTESIA_AGENT_ID } = process.env;
  if (!CARTESIA_API_KEY || !CARTESIA_AGENT_ID) return false;
  for (let attempt = 0; attempt < 24; attempt++) {
    await new Promise(resolve => setTimeout(resolve, 4000));
    const response = await fetch(`https://api.cartesia.ai/agents/calls/${encodeURIComponent(callId)}`, {
      headers: { "X-API-Key": CARTESIA_API_KEY, "Cartesia-Version": "2026-08-14" },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return false;
    const call = await response.json();
    if (call.agent_id !== CARTESIA_AGENT_ID) return false;
    if (call.status === "completed" && call.transcript?.length) {
      const valid = accepted(call.transcript, readback);
      console.info("Voice review verified", valid);
      return valid;
    }
  }
  return false;
}
