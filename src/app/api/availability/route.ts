import { connection } from "next/server";

import { business } from "@/config/business";
import { getDays, getSlots } from "@/lib/booking";
import { practiceCall } from "@/lib/call/practice";

/**
 * GET /api/availability           -> { days }   the bookable days ahead
 * GET /api/availability?date=ISO  -> { slots }  time slots for one day
 *
 * Add emergency=true for a backup: those visits can be today or a Sunday.
 *
 * The booking widget, the chat and the phone agent all use this.
 */
export async function GET(request: Request) {
  // Depends on today's date, so never prerender.
  await connection();

  const { searchParams } = new URL(request.url);
  if (searchParams.get("practice_mode") === "true" || await practiceCall(searchParams.get("call_id"))) {
    return Response.json({ error: business.practice.toolsDisabled }, { status: 403 });
  }
  const date = searchParams.get("date");
  const options = { emergency: searchParams.get("emergency") === "true" };

  if (!date) {
    return Response.json({ days: getDays(options) });
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return Response.json({ error: "Invalid date" }, { status: 400 });
  }

  const slots = await getSlots(date, options);
  if (!slots) {
    return Response.json({ error: "Date is not bookable" }, { status: 404 });
  }

  return Response.json({ date, slots });
}
