import type { BookingStore } from "./types";

/**
 * Used when Supabase is not set up. Bookings disappear when the server
 * restarts, so this is only good enough for trying the site out.
 */
const booked = new Map<string, Set<string>>();

export const memoryStore: BookingStore = {
  async takenTimes(date) {
    return new Set(booked.get(date));
  },

  async save(_reference, { date, time }) {
    const times = booked.get(date) ?? new Set<string>();
    if (times.has(time)) return false;
    times.add(time);
    booked.set(date, times);
    return true;
  },
};
