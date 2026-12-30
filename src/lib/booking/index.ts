import { after } from "next/server";

import { business } from "@/config/business";
import { sendOwnerAlert } from "@/lib/owner-alert";
import { confirmedAfterCall, voiceReview } from "@/lib/call/confirmation";

import { memoryStore } from "./memory-store";
import { describeSlot, formatTime, isEmergency, listDays, listSlotTimes } from "./schedule";
import { createSupabaseStore } from "./supabase-store";
import type {
  BookingDay,
  BookingRequest,
  BookingResult,
  BookingSlot,
  BookingStore,
} from "./types";

export type * from "./types";

function store(): BookingStore {
  const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
  return SUPABASE_URL && SUPABASE_SECRET_KEY
    ? createSupabaseStore(SUPABASE_URL, SUPABASE_SECRET_KEY)
    : memoryStore;
}

/**
 * Demo only: marks about a third of the slots as taken, the same ones every
 * time, so the calendar looks like a working company's. Emergencies skip it.
 */
function isSampleBooking(date: string, time: string): boolean {
  if (!business.booking.showSampleBookings) return false;
  let hash = 0;
  for (const char of `${date} ${time}`) hash = (hash * 31 + char.charCodeAt(0)) % 9973;
  return hash % 10 < 3;
}

export function getDays({ emergency = false } = {}): BookingDay[] {
  return listDays(emergency);
}

/** Returns null when no visits run that day. */
export async function getSlots(date: string, { emergency = false } = {}): Promise<BookingSlot[] | null> {
  const times = listSlotTimes(date, emergency);
  if (!times) return null;
  const taken = await store().takenTimes(date);
  return times.map((time) => ({
    time,
    label: formatTime(time),
    available: !taken.has(time) && (emergency || !isSampleBooking(date, time)),
  }));
}

/** Saves a visit, then alerts the owner. Used by the website, chat and phone. */
export async function createBooking(request: BookingRequest): Promise<BookingResult> {
  const bookings = store();
  const confirm = (id: string) => ({
    id,
    date: request.date,
    time: request.time,
    ...describeSlot(request.date, request.time, !request.callId),
  });
  const findRetry = () => request.callId
    ? bookings.findCallBooking(request.date, request.time, request.callId)
    : null;
  const existing = await findRetry();
  if (existing) return { ok: true, confirmation: confirm(existing) };

  const emergency = isEmergency(request.service);
  const times = listSlotTimes(request.date, emergency);
  if (!times?.includes(request.time)) return { ok: false, reason: "invalid" };
  if (!emergency && isSampleBooking(request.date, request.time)) return { ok: false, reason: "slot_taken" };

  if (request.source === "phone") {
    const submitted = request.notes?.endsWith("[YES]");
    const details = { ...request, notes: request.notes?.replace(/\s*\[YES\]$/, "") ?? "" };
    const review = voiceReview(details);
    if (!submitted || !review.readback || !request.callId) return { ok: false, reason: "review", ...review };
    const { readback } = review;
    const { callId } = request;
    after(async () => {
      if (await confirmedAfterCall(callId, readback)) await save(details);
    });
    return { ok: false, reason: "pending", instruction: business.booking.voice.pending };
  }

  return save(request);

  async function save(request: BookingRequest): Promise<BookingResult> {
    const reference = `BR-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    if (!(await bookings.save(reference, request))) {
      const retry = await findRetry();
      return retry ? { ok: true, confirmation: confirm(retry) } : { ok: false, reason: "slot_taken" };
    }

    const confirmation = confirm(reference);
    after(() => sendOwnerAlert(bookings, request, confirmation));
    return { ok: true, confirmation };
  }
}
