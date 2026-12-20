import type { Metadata } from "next";
import Link from "next/link";
import { INDEXABLE_ROBOTS, absoluteUrl } from "@/lib/seo";
import { publicInbox } from "@/lib/inquiries";
import { InquiryLink } from "./inquiry-link";

export const metadata: Metadata = {
  title: "Product submissions, sponsorships and corrections",
  description: "Submit a product for editorial review, request sponsorship details or report a pricing change to Xavkit.",
  alternates: { canonical: absoluteUrl("/contact") },
  robots: INDEXABLE_ROBOTS,
};

export default function ContactPage() {
  const inbox = publicInbox();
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
        <div className="flex flex-col items-start rounded-2xl bg-[#102446] p-7 text-white">
          <h2 className="text-2xl font-semibold tracking-tight">Sponsor a calculator</h2>
          <p className="mt-3 leading-relaxed text-blue-100">Introduce your product alongside a relevant cost estimate. For example, a GPU provider could sponsor the cloud cost calculator.</p>
          <p className="mt-4 mb-6 leading-relaxed text-blue-100">{inbox
              ? "Tell us which page fits your customers, your campaign dates and budget. We’ll discuss availability and pricing by email."
              : "Share the calculator you’re interested in and a link to your company’s contact page. We’ll discuss availability and pricing privately."}</p>
          <InquiryLink kind="sponsorship" label={inbox ? "Request sponsorship details" : "Request a reply on GitHub"} />
        </div>
        <div className="flex flex-col items-start rounded-2xl border border-slate-200 p-7">
          <h2 className="text-2xl font-semibold tracking-tight">Submit a product</h2>
          <p className="mt-3 leading-relaxed text-slate-700">Send the product URL, a public pricing page and one example of a task someone can complete with your product.</p>
          <p className="mt-4 mb-6 leading-relaxed text-slate-700">Editorial submissions are free. We check the information and decide whether the product fits the directory.</p>
          <InquiryLink kind="listing" label={inbox ? "Send product details" : "Submit on GitHub"} />
        </div>
      </section>

      <p className="mt-5 text-sm leading-6 text-slate-600">We label paid placements. Buying a placement cannot change a calculator’s results, the order of a comparison or an editorial verdict. Read our <Link href="/editorial-policy" className="underline">editorial policy</Link>.</p>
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
