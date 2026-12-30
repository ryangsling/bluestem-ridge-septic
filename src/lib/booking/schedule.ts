import { business } from "@/config/business";

import type { BookingDay } from "./types";

/**
 * Turns the working hours and slot length in business.ts into bookable days
 * and time slots. Pure calendar maths; knows nothing about what is taken.
 */

const { booking } = business;

const DAY_MS = 24 * 60 * 60 * 1000;

function todayInBusinessZone(): Date {
  // "en-CA" formats as YYYY-MM-DD.
  const iso = new Intl.DateTimeFormat("en-CA", {
    timeZone: booking.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  return new Date(`${iso}T00:00:00Z`);
}

function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Minutes since midnight, now, in the business time zone. */
function minutesNow(): number {
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: booking.timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date());
  return toMinutes(time);
}

function hoursFor(date: Date, emergency: boolean) {
  const iso = isoDate(date);
  if (booking.closedDates.some((closed) => closed === iso || closed === iso.slice(5))) return;
  if (emergency) return booking.emergency;
  const weekday = date.getUTCDay();
  return booking.workingHours.find((entry) => entry.day === weekday);
}

export function isEmergency(service: string): boolean {
  return service === booking.emergency.service;
}

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function fromMinutes(total: number): string {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function format(date: Date, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(date);
}

/** "10:00" becomes "10:00 am". */
export function formatTime(time: string): string {
  const total = toMinutes(time);
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  const suffix = hours < 12 ? "am" : "pm";
  const display = hours % 12 === 0 ? 12 : hours % 12;
  return `${display}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

function slotTimes(date: Date, emergency: boolean): string[] {
  const hours = hoursFor(date, emergency);
  if (!hours) return [];

  // Emergency visits can be today, with enough notice to get a truck there.
  const isToday = date.getTime() === todayInBusinessZone().getTime();
  const earliest = isToday ? minutesNow() + booking.emergency.noticeMinutes : 0;
  const close = toMinutes(hours.close);

  const times: string[] = [];
  for (
    let start = toMinutes(hours.open);
    start + booking.slotMinutes <= close;
    start += booking.slotMinutes
  ) {
    if (start >= earliest) times.push(fromMinutes(start));
  }
  return times;
}

/** The days ahead: from today for emergencies, from tomorrow for the rest. */
export function listDays(emergency: boolean): BookingDay[] {
  const today = todayInBusinessZone();
  const first = emergency ? 0 : 1;
  return Array.from({ length: booking.daysAhead }, (_, index) => {
    const date = new Date(today.getTime() + (index + first) * DAY_MS);
    const isToday = index + first === 0;
    return {
      date: isoDate(date),
      weekday: isToday ? booking.today : format(date, { weekday: "short" }),
      label: format(date, { month: "short", day: "numeric" }),
      open: slotTimes(date, emergency).length > 0,
    };
  });
}

/** Slot start times for a date, or null if that date cannot be booked. */
export function listSlotTimes(date: string, emergency: boolean): string[] | null {
  const day = listDays(emergency).find((entry) => entry.date === date);
  if (!day?.open) return null;
  return slotTimes(new Date(`${date}T00:00:00Z`), emergency);
}

/** Display labels for a confirmed date and time. */
export function describeSlot(date: string, time: string, relative = true) {
  const day = new Date(`${date}T00:00:00Z`);
  const isToday = relative && date === isoDate(todayInBusinessZone());
  const weekday = format(day, { weekday: "long" });
  const timeLabel = formatTime(time);
  return {
    dayName: isToday ? booking.today : weekday,
    dateLabel: format(day, { month: "long", day: "numeric" }),
    timeLabel,
    /** For the middle of a sentence: "today at 9:00 am". */
    when: `${isToday ? booking.today.toLowerCase() : weekday} at ${timeLabel}`,
  };
}
