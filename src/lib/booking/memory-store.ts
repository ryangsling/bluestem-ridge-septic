import type { BookingStore } from "./types";

/**
 * Used when Supabase is not set up. Bookings disappear when the server
 * restarts, so this is only good enough for trying the site out.
 */
const booked = new Map<string, Map<string, {
  reference: string;
  callId?: string;
  status: "pending" | "sent" | "failed";
  attempts: number;
}>>();

export const memoryStore: BookingStore = {
  async takenTimes(date) {
    return new Set(booked.get(date)?.keys());
  },

  async findCallBooking(date, time, callId) {
    const visit = booked.get(date)?.get(time);
    return visit?.callId === callId ? visit.reference : null;
  },

  async save(reference, { date, time, callId }) {
    const times = booked.get(date) ?? new Map();
    if (times.has(time)) return false;
    times.set(time, { reference, callId, status: "pending", attempts: 0 });
    booked.set(date, times);
    return true;
  },

  async recordAlert(reference, status, attempts) {
    for (const times of booked.values()) {
      const visit = [...times.values()].find((entry) => entry.reference === reference);
      if (!visit) continue;
      Object.assign(visit, { status, attempts });
      return;
    }
  },
};
