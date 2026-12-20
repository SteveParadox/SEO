import type { Metadata } from "next";
import Link from "next/link";
import { INDEXABLE_ROBOTS, absoluteUrl } from "@/lib/seo";
import { publicInbox } from "@/lib/inquiries";
import { InquiryLink } from "./inquiry-link";
import { placements } from "@/lib/sponsorship";
import { acceptsBookings } from "@/lib/sponsorship-bookings";
import { BookingForm } from "./booking-form";
import { SponsorInquiry } from "./sponsor-inquiry";

export const metadata: Metadata = {
  title: "Product submissions, sponsorships and corrections",
  description: "Submit a product for editorial review, request sponsorship details or report a pricing change to Xavkit.",
  alternates: { canonical: absoluteUrl("/contact") },
  robots: INDEXABLE_ROBOTS,
};

export default function ContactPage() {
  const inbox = publicInbox();
  const reservations = placements()
    .filter(row => row.end >= new Date().toISOString().slice(0, 10))
    .map(({ slug, start, end }) => ({ slug, start, end }))
    .sort((a, b) => a.start.localeCompare(b.start));
  return (
    <div className="mx-auto max-w-5xl px-4 pt-9 pb-20 text-slate-950 sm:px-6">
      <h1 id="partnerships" className="scroll-mt-24 text-4xl font-semibold tracking-tight sm:text-5xl">Work with Xavkit</h1>
      {inbox ? (
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-700">
          For general questions, email <a href={"mailto:" + inbox} className="underline">{inbox}</a>.
        </p>
      ) : (
        <p className="mt-4 max-w-2xl leading-relaxed text-slate-700">
          Requests open on GitHub and require an account. <strong>Posts are public.</strong> Leave out private information and budgets. For a private reply, link to your company’s contact page.
        </p>
      )}

      <section className="mt-9 grid gap-5 md:grid-cols-2">
        <div className="flex min-w-0 flex-col items-start rounded-2xl bg-[#102446] p-7 text-white">
          <h2 className="text-2xl font-semibold tracking-tight">Sponsor a calculator</h2>
          <p className="mt-3 leading-relaxed text-blue-100">Each calculator has room for one sponsor below the results. Choose dates for your name, a short message (140 characters) and a link to your site.</p>
          <SponsorInquiry reservations={reservations} email={!!inbox} />
        </div>
        <div className="flex min-w-0 flex-col items-start rounded-2xl border border-slate-200 p-7">
          <h2 className="text-2xl font-semibold tracking-tight">Submit a product</h2>
          <p className="mt-3 leading-relaxed text-slate-700">Send your product URL and a public pricing page. Include one task a customer can complete with the product.</p>
          <div className="mt-5 rounded-lg bg-slate-50 p-4 text-slate-700">
            <h3 className="font-semibold">Example task</h3>
            <p className="mt-1 leading-relaxed">Upload a meeting recording, label each speaker and export a transcript with timestamps. Mention any plan or file limits.</p>
          </div>
          <p className="mt-4 mb-6 leading-relaxed text-slate-700">Submissions are free. We review each product for accuracy and fit before listing it.</p>
          <InquiryLink kind="listing" label={inbox ? "Send product details" : "Submit on GitHub"} />
        </div>
      </section>

      <p className="mt-5 text-sm leading-6 text-slate-600">We label paid placements. Buying a placement cannot change a calculator’s results, the order of a comparison or an editorial verdict. Read our <Link href="/editorial-policy" className="underline">editorial policy</Link>.</p>
      {acceptsBookings() && <BookingForm />}
      <section id="corrections" className="mt-10 scroll-mt-24 border-t pt-8">
        <h2 className="text-2xl font-semibold tracking-tight">Report a price change or error</h2>
        <p className="mt-3 mb-5 max-w-2xl leading-relaxed text-slate-700">Include the Xavkit page, the published price and a link to the new rate. For regional offers, include the country and billing period. {inbox ? "Leave out account and payment details." : "GitHub reports are public. Omit personal, account and payment details."} For a refund, contact the service that charged you.</p>
        <InquiryLink kind="correction" label={inbox ? "Email a correction" : "Report on GitHub"} />
      </section>
      {!inbox && (
        <p className="mt-8 text-slate-700">
          For anything else, <InquiryLink kind="general" label="ask a public question on GitHub" />.
        </p>
      )}
    </div>
  );
}
