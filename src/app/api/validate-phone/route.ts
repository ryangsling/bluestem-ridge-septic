import { business } from "@/config/business";
import { cleanPhone } from "@/lib/booking/rules";

/** Check the caller's number without creating a booking or logging the digits. */
export async function POST(request: Request) {
  const input = await request.json().catch(() => null);
  const valid = typeof input?.phone === "string" && cleanPhone(input.phone) !== null;
  const { phoneAccepted, phoneRetry } = business.booking.voice;
  return Response.json({ valid, instruction: valid ? phoneAccepted : phoneRetry });
}
