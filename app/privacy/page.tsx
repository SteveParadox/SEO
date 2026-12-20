import Link from "next/link";
import type { Metadata } from "next";
import { INDEXABLE_ROBOTS, absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How Xavkit collects, uses, and protects your information.",
  alternates: { canonical: absoluteUrl("/privacy") },
  robots: INDEXABLE_ROBOTS,
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-semibold">Privacy Policy</h1>
      <p className="mt-4 text-muted-foreground">
        Last updated: December 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed">
        <p>
          Xavkit respects your privacy. This page explains what information
          we collect, how it is used, and what control you have over it.
        </p>

        <section>
          <h2 className="font-medium">Information we collect</h2>
          <p className="mt-2 text-muted-foreground">
            We collect minimal data required to operate the site effectively.
            This may include:
          </p>
          <ul className="mt-2 list-disc pl-5 text-muted-foreground">
            <li>Basic analytics data (pages visited, device type, prompt copies, calculator actions, contact-link clicks and visits to providers)</li>
            <li>Saved items or preferences (stored locally or anonymously)</li>
            <li>Contact information if you explicitly choose to provide it</li>
          </ul>
        </section>

        <section>
          <h2 className="font-medium">How we use information</h2>
          <ul className="mt-2 list-disc pl-5 text-muted-foreground">
            <li>To improve site performance and content relevance</li>
            <li>To understand which tools and pages are useful</li>
            <li>To respond to messages you send us</li>
          </ul>
        </section>

        <section>
          <h2 className="font-medium">Cookies and tracking</h2>
          <p className="mt-2 text-muted-foreground">
            Calculations run in your browser. The token counter processes pasted text on your device. We do not send that text to a model or include it in analytics. The calculator events we send to Vercel Analytics exclude the amounts you enter. If you copy an estimate link, anyone with that link can read the inputs it contains. Exported CSV files also include those values. We use local browser storage for saved and recently viewed items. When advertising is enabled, providers may use cookies, identifiers, IP addresses or similar technologies to deliver and measure ads, subject to applicable consent requirements.
          </p>
        </section>

        <section>
          <h2 className="font-medium">Third-party services</h2>
          <p className="mt-2 text-muted-foreground">
            Following a referral link can let the provider attribute a purchase to Xavkit. For an agreed sponsorship, a booking reference is checked by Xavkit before the buyer continues to Paystack. Payment details go to Paystack. Google AdSense may serve advertising when enabled. See <a className="underline" href="https://policies.google.com/technologies/partner-sites">how Google uses information from partner sites</a> and <a className="underline" href="https://myadcenter.google.com/">Google ad controls</a>. Monetag was previously integrated; its advertising script and push worker are paused during review. Existing notification permissions can be revoked in browser settings.
          </p>
        </section>

        <section>
          <h2 className="font-medium">Your choices</h2>
          <p className="mt-2 text-muted-foreground">
            You can use this site without creating an account. You may block
            cookies via browser settings at any time. Where required, advertising consent choices must be offered before serving ads. Contact us if you cannot access the available privacy controls.
          </p>
        </section>

        <section>
          <h2 className="font-medium">Contact</h2>
          <p className="mt-2 text-muted-foreground">
            Use the <Link href="/contact" className="underline">contact page</Link> for questions about privacy. GitHub posts are public. Never post private details or account information there.
          </p>
        </section>
      </div>
    </div>
  );
}
