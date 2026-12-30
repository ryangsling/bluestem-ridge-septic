import { business } from "@/config/business";

import { checkBooking } from "./rules";
import { bookingSources, type BookingRequest, type BookingSource } from "./types";

const MAX_LENGTH = 300;

function text(value: unknown): string {
  return typeof value === "string" ? value.trim().slice(0, MAX_LENGTH) : "";
}

/** Turns untrusted input into a booking, or says in plain words what is missing. */
export function readBooking(
  input: Record<string, unknown>,
  fallbackSource: BookingSource,
): { booking: BookingRequest } | { error: string } {
  const serviceNames: readonly string[] = business.services.map((service) => service.name);
  const service = text(input.service);
  const source = text(input.source) as BookingSource;

  const booking: BookingRequest = {
    date: text(input.date),
    time: text(input.time),
    service: serviceNames.includes(service) ? service : business.booking.defaultService,
    name: text(input.name),
    phone: text(input.phone),
    address: text(input.address),
    notes: text(input.notes),
    source: bookingSources.includes(source) ? source : fallbackSource,
  };

  if (!/^\d{4}-\d{2}-\d{2}$/.test(booking.date)) return { error: "The date must look like 2026-12-28." };
  if (!/^\d{2}:\d{2}$/.test(booking.time)) return { error: "The time must look like 14:00." };
  const details = checkBooking(booking, [...business.serviceArea.towns]);
  if (!details.ok) return { error: details.say };
  booking.phone = details.phone;
  const callId = input.call_id;
  if (booking.source === "phone" && typeof callId === "string" && /^[\w-]{1,128}$/.test(callId)) {
    booking.callId = callId;
  }
  return { booking };
}
