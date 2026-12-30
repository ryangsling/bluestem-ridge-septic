import { setTimeout as delay } from "node:timers/promises";

import { business } from "@/config/business";
import { checkBooking } from "@/lib/booking/rules";
import { isEmergency } from "@/lib/booking/schedule";
import type { BookingConfirmation, BookingRequest, BookingStore } from "@/lib/booking/types";

const TIMEOUT_MS = 5000;

const bookedBy: Record<BookingRequest["source"], string> = {
  website: "the booking form",
  chat: `${business.assistant.name} on chat`,
  phone: `${business.assistant.name} on the phone`,
};

async function deliver(url: string, chatId: string, message: string): Promise<boolean> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: message }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return response.ok;
  } catch {
    return false;
  }
}

/** Records each delivery result and retries a failed Telegram alert once. */
export async function sendOwnerAlert(
  store: BookingStore,
  request: BookingRequest,
  confirmation: BookingConfirmation,
): Promise<void> {
  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chatId } = process.env;
  const { id, dayName, dateLabel, timeLabel } = confirmation;
  if (!token || !chatId) {
    await store.recordAlert(id, "failed", 0);
    return;
  }

  const details = checkBooking(request, [...business.serviceArea.towns]);
  const needsCheck = details.ok ? details.needsCheck : [];
  const message = [
    `${isEmergency(request.service) ? "EMERGENCY visit" : "New visit"} booked: ${request.service}`,
    `${dayName}, ${dateLabel} at ${timeLabel}`,
    "",
    request.name,
    request.phone,
    request.address,
    ...(request.notes ? [`Note: ${request.notes}`] : []),
    ...(needsCheck.length ? [`Please check: ${needsCheck.join(", ")}`] : []),
    "",
    `Booked by ${bookedBy[request.source]}. Ref ${id} (demo)`,
  ].join("\n");

  const baseUrl = process.env.TELEGRAM_BASE_URL ?? "https://api.telegram.org";
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const sent = await deliver(`${baseUrl}/bot${token}/sendMessage`, chatId, message);
    await store.recordAlert(id, sent ? "sent" : "failed", attempt);
    if (sent) return;
    if (attempt === 1) await delay(1000);
  }
  console.warn(`[owner-alert] Telegram delivery failed after two attempts for ${id}.`);
}
