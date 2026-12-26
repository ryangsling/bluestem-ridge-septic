import { useSyncExternalStore } from "react";

/** Lets any button fill in the booking form: a service, or a ZIP as address. */
export type BookingPrefill = { service?: string; address?: string };
type Snapshot = { version: number; data: BookingPrefill };

const initial: Snapshot = { version: 0, data: {} };
let snapshot = initial;
const listeners = new Set<() => void>();

export function setBookingPrefill(data: BookingPrefill) {
  snapshot = { version: snapshot.version + 1, data };
  listeners.forEach((listener) => listener());
}

export function useBookingPrefill(): Snapshot {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => snapshot,
    () => initial,
  );
}
