"use client";

import { useActionState } from "react";
import { openBooking } from "./checkout";

export function BookingForm() {
  const [message, action, pending] = useActionState(openBooking, "");
  return (
    <section id="booking" className="mt-9 scroll-mt-24 rounded-xl border border-slate-200 p-6">
      <h2 className="text-xl font-semibold">Already agreed on a placement?</h2>
      <p className="mt-2 max-w-2xl leading-relaxed text-slate-700">Enter the reference from your booking email. Check the merchant, currency and amount on Paystack before paying. If you already paid, reply to your booking email instead.</p>
      <form action={action} className="mt-4">
        <label htmlFor="booking-reference" className="block font-semibold">Booking reference</label>
        <div className="mt-2 flex flex-wrap gap-3">
          <input id="booking-reference" name="reference" autoComplete="off" spellCheck={false} required
            minLength={32} maxLength={64} className="min-w-0 w-full rounded-lg border border-slate-400 p-3 sm:max-w-sm" />
          <button disabled={pending} className="rounded-lg bg-[#1748dd] px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
            {pending ? "Checking reference…" : "Continue to Paystack"}
          </button>
        </div>
        <p aria-live="polite" className="mt-2 text-red-800">{message}</p>
      </form>
    </section>
  );
}
