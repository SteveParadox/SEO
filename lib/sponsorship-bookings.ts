import { calendarDay } from "./sponsorship";

// Server use only. Never include references or payment URLs in a static page.
const referencePattern = /^[a-zA-Z0-9_-]{32,64}$/;
const paystackPage = /^https:\/\/paystack\.com\/pay\/[a-zA-Z0-9_-]{1,128}$/;

function bookings(source = process.env.XAVKIT_BOOKINGS_JSON) {
  if (!source) return [];
  let rows: unknown;
  try { rows = JSON.parse(source); } catch { return []; }
  if (!Array.isArray(rows)) return [];
  return rows.filter((row): row is {reference: string; paystackUrl: string; expires: string} =>
    row && typeof row.reference === "string" && referencePattern.test(row.reference) &&
    typeof row.paystackUrl === "string" && paystackPage.test(row.paystackUrl) &&
    calendarDay(row.expires));
}

export function acceptsBookings(source?: string) {
  return bookings(source).some(row => row.expires >= new Date().toISOString().slice(0, 10));
}

export function bookingDestination(reference: string, source?: string, day = new Date().toISOString().slice(0, 10)) {
  if (!referencePattern.test(reference)) return;
  const matches = bookings(source).filter(row => row.reference === reference);
  if (matches.length === 1 && matches[0].expires >= day) return matches[0].paystackUrl;
}
