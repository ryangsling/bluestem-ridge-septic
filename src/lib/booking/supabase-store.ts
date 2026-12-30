import type { BookingStore } from "./types";

const TIMEOUT_MS = 8000;

/**
 * Keeps bookings in the `bookings` table (see supabase/bookings.sql). Talks to
 * Supabase's REST API directly, so no client library is needed. The secret key
 * never leaves the server.
 */
export function createSupabaseStore(url: string, secretKey: string): BookingStore {
  const publicKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  const table = publicKey ? "septic_demo_bookings" : "bookings";
  const endpoint = `${url.replace(/\/$/, "")}/rest/v1/${table}`;
  const headers = {
    apikey: publicKey ?? secretKey,
    ...(publicKey ? { "x-septic-demo": secretKey } : { Authorization: `Bearer ${secretKey}` }),
    "Content-Type": "application/json",
  };

  return {
    async takenTimes(date) {
      const response = await fetch(
        `${endpoint}?select=visit_time&visit_date=eq.${encodeURIComponent(date)}`,
        { headers, cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS) },
      );
      if (!response.ok) throw new Error(`Supabase read failed: ${response.status}`);
      const rows = (await response.json()) as { visit_time: string }[];
      // Postgres returns "10:00:00".
      return new Set(rows.map((row) => row.visit_time.slice(0, 5)));
    },

    async findCallBooking(date, time, callId) {
      const query = new URLSearchParams({
        select: "reference",
        visit_date: `eq.${date}`,
        visit_time: `eq.${time}`,
        call_id: `eq.${callId}`,
      });
      const response = await fetch(`${endpoint}?${query}`, {
        headers, cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) throw new Error(`Supabase retry lookup failed: ${response.status}`);
      const rows = (await response.json()) as { reference: string }[];
      return rows[0]?.reference ?? null;
    },

    async save(reference, request) {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { ...headers, Prefer: "return=minimal" },
        body: JSON.stringify({
          reference,
          visit_date: request.date,
          visit_time: request.time,
          service: request.service,
          name: request.name,
          phone: request.phone,
          address: request.address,
          notes: request.notes,
          source: request.source,
          call_id: request.callId,
          alert_status: "pending",
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      // The unique constraint on date and time turned it down.
      if (response.status === 409) return false;
      if (!response.ok) throw new Error(`Supabase write failed: ${response.status}`);
      return true;
    },

    async recordAlert(reference, status, attempts) {
      const query = new URLSearchParams({ reference: `eq.${reference}` });
      const response = await fetch(`${endpoint}?${query}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ alert_status: status, alert_attempts: attempts }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) throw new Error(`Supabase alert status update failed: ${response.status}`);
    },
  };
}
