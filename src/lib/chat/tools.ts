import { business } from "@/config/business";
import { createBooking, getDays, getSlots } from "@/lib/booking";
import type { BookingConfirmation } from "@/lib/booking/types";
import { readBooking } from "@/lib/booking/validate";

const text = (description: string) => ({ type: "string", description });

function tool(name: string, description: string, properties: object, required: string[]) {
  return {
    type: "function",
    function: { name, description, parameters: { type: "object", properties, required } },
  };
}

const emergency = {
  type: "boolean",
  description: `True when sewage is backing up or overflowing. These visits can be today. Book them as "${business.booking.emergency.service}".`,
};

export const chatTools = [
  tool("list_open_days", "The next 14 days and whether visits run. Call before suggesting a day.", {
    emergency,
  }, ["emergency"]),
  tool("get_open_times", "Visit times for one day. Offer only the available ones.", {
    date: text("YYYY-MM-DD, copied from list_open_days."),
    emergency,
  }, ["date", "emergency"]),
  tool("book_visit", "Books a visit. Call only after the visitor has confirmed all the details.", {
    date: text("YYYY-MM-DD, copied from list_open_days."),
    time: text("24-hour HH:MM, copied from get_open_times."),
    service: { type: "string", enum: business.services.map((service) => service.name) },
    name: text("First and last name."),
    phone: text("Ten-digit US phone number."),
    address: text("Street address and town."),
    notes: text("One short line for the crew: what is happening, tank size, gates, dogs, closing date. Empty if nothing."),
  }, ["date", "time", "service", "name", "phone", "address", "notes"]),
];

export type ToolOutcome = { result: unknown; confirmation?: BookingConfirmation };

const EMERGENCY_WORDS = /\b(back(ing|ed|s) up|overflow(ing|ed|s)?|burst|sewage (is |was )?(in|on|coming|everywhere))\b/i;

/** True when the visitor describes a backup. The model misses some of these. */
export function soundsLikeEmergency(visitorMessages: string[]): boolean {
  return visitorMessages.some((message) => EMERGENCY_WORDS.test(message));
}

/**
 * Runs one tool. The arguments come from the model, so nothing in them is
 * trusted. `isBackup` comes from the visitor's own words and always wins.
 */
export async function runChatTool(
  name: string,
  args: Record<string, unknown>,
  isBackup: boolean,
): Promise<ToolOutcome> {
  const isEmergency = isBackup || args.emergency === true;
  switch (name) {
    case "list_open_days":
      return { result: getDays({ emergency: isEmergency }) };
    case "get_open_times": {
      const slots = typeof args.date === "string" ? await getSlots(args.date, { emergency: isEmergency }) : null;
      return { result: slots ?? { error: "No visits that day. Pick a day marked open." } };
    }
    case "book_visit": {
      const parsed = readBooking(
        { ...args, source: "chat", ...(isBackup && { service: business.booking.emergency.service }) },
        "chat",
      );
      if ("error" in parsed) return { result: { ok: false, error: parsed.error } };
      const booked = await createBooking(parsed.booking);
      return booked.ok
        ? { result: booked, confirmation: booked.confirmation }
        : { result: { ok: false, error: booked.reason === "slot_taken" ? "That time was just taken." : "That time isn't open." } };
    }
    default:
      return { result: { error: "Unknown tool" } };
  }
}
