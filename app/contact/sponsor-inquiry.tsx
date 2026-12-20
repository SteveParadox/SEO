"use client";

import { useState } from "react";
import Link from "next/link";
import { calculatorLinks, calculatorPath } from "@/lib/calculators/links";
import { InquiryLink } from "./inquiry-link";

type Reservation = { slug: string; start: string; end: string };

const formatDate = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });

export function SponsorInquiry({ reservations, email }: { reservations: Reservation[]; email: boolean }) {
  const [slug, setSlug] = useState(calculatorLinks[0].slug);
  const today = new Date().toISOString().slice(0, 10);
  const booked = reservations.filter(row => row.slug === slug && row.end >= today);
  return (
    <>
      <label className="mt-5 text-sm font-semibold" htmlFor="sponsor-page">Calculator page</label>
      <select id="sponsor-page" value={slug} onChange={e => setSlug(e.target.value)}
        className="mt-2 w-full rounded-lg border border-white bg-white px-2 py-3 text-base text-slate-950">
        {calculatorLinks.map(page => <option key={page.slug} value={page.slug}>{page.title.replace(/ calculator$/, "")}</option>)}
      </select>
      <div aria-live="polite" className="mt-3 text-sm text-blue-100">
        {!!booked.length && (
          <>
            <p>Booked dates (UTC)</p>
            <ul>{booked.map(({ start, end }, index) => (
              <li key={index}>{formatDate.format(new Date(start))} to {formatDate.format(new Date(end))}</li>
            ))}</ul>
          </>
        )}
        <Link className="inline-block py-1 underline underline-offset-2" href={calculatorPath(slug)}>Preview this page</Link>
      </div>
      <p className="mb-5 mt-3 leading-relaxed text-blue-100">
        {email ? "Send your preferred dates for a quote." : "Include your company’s contact page so we can discuss dates and pricing privately."}
        {" "}We confirm availability before you pay.
      </p>
      <InquiryLink kind="sponsorship" slug={slug} label={email ? "Ask about dates and pricing" : "Request a reply on GitHub"} />
    </>
  );
}
