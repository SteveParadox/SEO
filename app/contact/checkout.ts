"use server";

import { redirect } from "next/navigation";
import { bookingDestination } from "@/lib/sponsorship-bookings";

export async function openBooking(_previous: string, data: FormData) {
  const reference = data.get("reference");
  const url = typeof reference === "string" && bookingDestination(reference.trim());
  if (!url) return "That reference is unavailable. Check your booking email or reply to it for help.";
  redirect(url);
}
