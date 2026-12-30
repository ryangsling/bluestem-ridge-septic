import { business } from "@/config/business";
import { describeSlot } from "@/lib/booking/schedule";
import type { BookingRequest } from "@/lib/booking/types";
import { fill } from "@/lib/template";

type Turn = { role: string; text?: string; end_reason?: string };
const { voice } = business.booking;

function words(text: string) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function explicitYes(text: string) {
  const reply = words(text);
  if (!/^yes\b/.test(reply)) return false;
  const answer = reply.replace(/ (?:so )?(?:(?:will|would|does|should|can) (?:someone|the owner|anyone|you)|(?:someone|the owner|you) will) call (?:me|back)(?: back)?(?: right)?$/, "");
  const rest = answer.replace(/^(?:yes\b *)+/, "");
  return /^(?:(?:please|book it|go ahead|go ahead and book it|that s correct|that is correct|everything is correct|correct|that s right|thanks|thank you)(?: |$))*$/.test(rest);
}

function withdrawsOrChanges(text: string) {
  const reply = words(text);
  if (/^no (?:problem|worries|thanks|thank you)$/.test(reply)) return false;
  return /\b(?:cancel|stop|wait|hold on|never mind|nevermind|actually|instead|wrong|incorrect|change|changed|reschedule|correction|don t book|do not book|not right|not correct|scratch that|i meant|it should be|i said|no|\d+)\b/.test(reply);
}

/** Match the answer to the latest review, even if the caller keeps talking. */
export function accepted(transcript: Turn[], readback: string) {
  const turns = transcript.filter(t => t.text?.trim() && ["user", "assistant"].includes(t.role));
  const review = turns.findLastIndex(t => t.role === "assistant" &&
    words(t.text!).startsWith("please confirm"));
  const question = turns[review];
  if (!question || question.end_reason === "interrupted" || words(question.text!) !== words(readback)) return false;
  const reply = turns[review + 1];
  if (reply?.role !== "user" || !explicitYes(reply.text!)) return false;
  return !turns.slice(review + 2).some(t => t.role === "user" && withdrawsOrChanges(t.text!));
}

export function voiceReview(request: BookingRequest) {
  const { name, address, phone, date, time, service, notes, callId } = request;
  const town = business.serviceArea.towns.find(town => (` ${words(address)} `).includes(` ${words(town)} `));
  const missingNumber = !/^\d+\s+\S+/.test(address);
  if (missingNumber && !/\bno house number\b/i.test(notes)) return { instruction: voice.houseNumber };
  if (!callId || !town || !/^\p{L}[\p{L}'’-]*\s+\p{L}[\p{L} '’-]*$/u.test(name)) {
    return { instruction: voice.missing };
  }
  const slot = describeSlot(date, time, false);
  const price = business.services.find(entry => entry.name === service)!.price;
  const readback = fill(voice.readback, {
    name, address, service, price, day: slot.dayName, date: slot.dateLabel, time: slot.timeLabel,
    phone: phone.split("").join(" "), notes: notes ? fill(voice.notes, { notes: notes.replace(/\.+$/, "") }) : "",
  });
  return { readback, instruction: voice.review };
}

export async function confirmedAfterCall(callId: string, readback: string) {
  const { CARTESIA_API_KEY, CARTESIA_AGENT_ID } = process.env;
  if (!CARTESIA_API_KEY || !CARTESIA_AGENT_ID) return false;
  for (let attempt = 0; attempt < 34; attempt++) {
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
