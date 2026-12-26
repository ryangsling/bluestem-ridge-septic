import { business } from "@/config/business";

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

  const digits = booking.phone.replace(/\D/g, "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(booking.date)) return { error: "The date must look like 2026-12-28." };
  if (!/^\d{2}:\d{2}$/.test(booking.time)) return { error: "The time must look like 14:00." };
  if (booking.name.length < 2) return { error: "A name is needed." };
  if (digits.length < 10 || digits.length > 11) return { error: "A ten-digit US phone number is needed." };
  if (booking.address.length < 5) return { error: "The property address is needed." };
  return { booking };
}
