/** Shapes shared by the booking API routes, the provider, and the UI. */

export type BookingDay = {
  /** ISO date, e.g. "2026-11-19". */
  date: string;
  /** Short weekday, e.g. "Thu", or "Today". */
  weekday: string;
  /** Short date, e.g. "Nov 19". */
  label: string;
  /** False when no visits run that day. */
  open: boolean;
};

export type BookingSlot = {
  /** 24-hour start time, e.g. "10:00". */
  time: string;
  /** Display time, e.g. "10:00 am". */
  label: string;
  available: boolean;
};

export type BookingRequest = {
  date: string;
  time: string;
  service: string;
  name: string;
  phone: string;
  address: string;
  /** What the crew should read first. Empty when there is nothing to add. */
  notes: string;
  source: BookingSource;
  callId?: string;
};

export const bookingSources = ["website", "chat", "phone"] as const;
export type BookingSource = (typeof bookingSources)[number];

export type BookingConfirmation = {
  id: string;
  date: string;
  time: string;
  /** Full weekday, e.g. "Thursday". */
  dayName: string;
  dateLabel: string;
  timeLabel: string;
  /** For the middle of a sentence: "today at 9:00 am". */
  when: string;
};

export type BookingResult =
  | { ok: false; reason: "review" | "pending"; instruction: string; readback?: string }
  | { ok: true; confirmation: BookingConfirmation }
  | { ok: false; reason: "slot_taken" | "invalid" };

/** Where bookings are kept: Supabase when it is set up, memory otherwise. */
export interface BookingStore {
  /** Booked start times ("10:00") for one date. */
  takenTimes(date: string): Promise<Set<string>>;
  /** Returns the existing reference for a retry from this call. */
  findCallBooking(date: string, time: string, callId: string): Promise<string | null>;
  /** Returns false when someone else already has the slot. */
  save(reference: string, request: BookingRequest): Promise<boolean>;
  recordAlert(reference: string, status: "sent" | "failed", attempts: number): Promise<void>;
}
