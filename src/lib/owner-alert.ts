import { business } from "@/config/business";
import { isEmergency } from "@/lib/booking/schedule";
import type { BookingConfirmation, BookingRequest } from "@/lib/booking/types";

const TIMEOUT_MS = 5000;

const bookedBy: Record<BookingRequest["source"], string> = {
  website: "the booking form",
  chat: `${business.assistant.name} on chat`,
  phone: `${business.assistant.name} on the phone`,
};

/**
 * Sends the owner a Telegram message for each new visit. A failed alert is
 * logged and never undoes the booking: the customer already has their slot.
 */
export async function sendOwnerAlert(
  request: BookingRequest,
  confirmation: BookingConfirmation,
): Promise<void> {
  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chatId } = process.env;
  if (!token || !chatId) {
    console.warn(`[owner-alert] Telegram is not set up. ${confirmation.id} was booked with no alert.`);
    return;
  }

  // Plain text, so nothing a visitor types can be read as formatting.
  const message = [
    `${isEmergency(request.service) ? "EMERGENCY visit" : "New visit"} booked: ${request.service}`,
    `${confirmation.dayName}, ${confirmation.dateLabel} at ${confirmation.timeLabel}`,
    "",
    request.name,
    request.phone,
    request.address,
    ...(request.notes ? ["", `Note: ${request.notes}`] : []),
    "",
    `Booked by ${bookedBy[request.source]}. Ref ${confirmation.id} (demo)`,
  ].join("\n");

  const baseUrl = process.env.TELEGRAM_BASE_URL ?? "https://api.telegram.org";
  try {
    const response = await fetch(`${baseUrl}/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: message }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) {
      console.error(`[owner-alert] Telegram answered ${response.status} for ${confirmation.id}.`);
    }
  } catch {
    // The error text can contain the URL, and the URL contains the token.
    console.error(`[owner-alert] Could not reach Telegram for ${confirmation.id}.`);
  }
}
