/**
 * Rules for a demo booking. No network, no database, so it is easy to test.
 * Copy to src/lib/booking/rules.ts and use it inside src/lib/booking/validate.ts.
 */

export type BookingInput = {
  name: string;
  phone: string;
  address: string;
  notes?: string;
};

export type RuleError = {
  error: "bad_phone" | "bad_name" | "bad_address";
  /** Wyatt reads this, so it says what to do next. */
  say: string;
};

export type RuleResult =
  | {
      ok: true;
      phone: string;
      /** Things a person should confirm. The booking still goes through. */
      needsCheck: string[];
    }
  | ({ ok: false } & RuleError);

/** Ten digits, or null if it cannot be a real US number. */
export function cleanPhone(raw: string): string | null {
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(digits)) return null;
  // 911, 411 and so on are never area codes or exchanges.
  if (/^\d11/.test(digits) || /^\d{3}\d11/.test(digits)) return null;
  if (/^(\d)\1{9}$/.test(digits)) return null;
  return digits;
}

export function checkBooking(input: BookingInput, towns: string[]): RuleResult {
  const name = input.name.trim();
  if ((name.match(/\p{L}/gu) ?? []).length < 2) {
    return { ok: false, error: "bad_name", say: "The name is missing. Ask for their first and last name." };
  }

  const phone = cleanPhone(input.phone);
  if (!phone) {
    return {
      ok: false,
      error: "bad_phone",
      say: "That is not a working US phone number. Ask for all ten digits again.",
    };
  }

  const address = input.address.trim();
  if (address.length < 5 || !/\p{L}/u.test(address)) {
    return { ok: false, error: "bad_address", say: "The address is missing. Ask for the street address and town." };
  }

  const needsCheck: string[] = [];
  if (!/\s/.test(name)) needsCheck.push("last name");
  if (!/\d/.test(address)) needsCheck.push("house number");
  const lower = address.toLowerCase();
  if (!towns.some((town) => lower.includes(town.toLowerCase()))) needsCheck.push("town");

  return { ok: true, phone, needsCheck };
}

export type AlertDetails = {
  code: string;
  when: string;
  emergency: boolean;
  service: string;
  name: string;
  phone: string;
  address: string;
  notes: string;
  needsCheck: string[];
  source: "wyatt" | "website";
};

/** Plain text on purpose. Callers choose these words, so never send as HTML or Markdown. */
export function alertText(b: AlertDetails): string {
  const phone = `(${b.phone.slice(0, 3)}) ${b.phone.slice(3, 6)}-${b.phone.slice(6)}`;
  return [
    `DEMO BOOKING ${b.code}`,
    b.emergency ? "EMERGENCY" : "Routine visit",
    `${b.service}, ${b.when}`,
    "",
    b.name,
    phone,
    b.address,
    b.notes ? `Notes: ${b.notes}` : "",
    b.needsCheck.length ? `Please check: ${b.needsCheck.join(", ")}` : "",
    "",
    `Booked by ${b.source === "wyatt" ? "Wyatt on a call" : "the website form"}`,
  ]
    .filter((line, i, all) => line !== "" || (all[i - 1] !== "" && i > 0))
    .join("\n");
}
