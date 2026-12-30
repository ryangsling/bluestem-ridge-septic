import { business } from "@/config/business";
import { createBooking } from "@/lib/booking";
import { readBooking } from "@/lib/booking/validate";
import { practiceCall } from "@/lib/call/practice";
import { createLimiter, visitorOf } from "@/lib/guard";

/**
 * POST /api/book -> { ok, confirmation }
 *
 * Used by the booking form and by the phone agent, which calls it from
 * Cartesia's servers, so it can't insist on requests from our own pages.
 */
export const maxDuration = 180;
const isOverLimit = createLimiter(20, 10 * 60 * 1000);

function fail(error: string, status: number) {
  return Response.json({ ok: false, error }, { status });
}

export async function POST(request: Request) {
  if (isOverLimit(visitorOf(request))) return fail("Too many bookings. Try again later.", 429);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid JSON", 400);
  }
  if (typeof body !== "object" || body === null) return fail("Invalid body", 400);
  const input = body as Record<string, unknown>;
  if (input.practice_mode === true || input.practice_mode === "true" || await practiceCall(input.call_id)) {
    return fail(business.practice.toolsDisabled, 403);
  }

  // Honeypot: real visitors never see or fill this field.
  if (input.company) return fail("Rejected", 400);

  const voice = Boolean(input.call_id) || input.source === "phone";
  if (voice) input.source = "phone";
  const parsed = readBooking(input, voice ? "phone" : "website");
  if ("error" in parsed) return fail(parsed.error, 422);
  if (voice && !parsed.booking.callId) return fail(business.booking.voice.unavailable, 422);

  try {
    const result = await createBooking(parsed.booking);
    if (result.ok) return Response.json({ ok: true, confirmation: result.confirmation });
    if (result.reason === "review" || result.reason === "pending") return Response.json(result);
    return result.reason === "slot_taken"
      ? fail("That time was just taken. Offer another.", 409)
      : fail("That day or time isn't open for visits.", 422);
  } catch (error) {
    console.error("[book] Could not save the booking:", error);
    return fail("The booking could not be saved.", 502);
  }
}
