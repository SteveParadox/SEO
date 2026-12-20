import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, INDEXABLE_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = {
  title: "About Xavkit",
  description: "How Xavkit compares software prices, calculates project budgets and tests assumptions using examples you can reproduce.",
  alternates: { canonical: absoluteUrl("/about") }, robots: INDEXABLE_ROBOTS,
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-12 leading-7 text-slate-700 [&_a]:text-blue-700 [&_a]:underline [&_h2]:mb-2 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-slate-950">
      <h1 className="text-4xl font-semibold tracking-tight text-slate-950">About Xavkit</h1>
      <p className="text-lg">Xavkit helps you work out what software will cost for a particular job. A monthly fee tells you little about how many usable clips you can make or what it costs to process a thousand documents.</p>
      <section>
        <h2>Start with the work you need to finish</h2>
        <p>Use the <Link href="/calculators">cost calculators</Link> to price a project. Each one lists the rates it uses and where they came from. Replace the presets with your own quote, then save the breakdown as a CSV. You can do this without an account.</p>
      </section>
      <section>
        <h2>Check the result before you commit</h2>
        <p>Use the <Link href="/compare-tools">comparison table</Link> to choose a shortlist. Try the same task with each tool and count how many outputs you can use. In <Link href="/labs">Xavkit Labs</Link> you can inspect sample data and rerun experiments in your browser.</p>
      </section>
      <section>
        <h2>How Xavkit earns money</h2>
        <p>We may receive commissions on marked links and offer <Link href="/contact#partnerships">labelled sponsorships</Link>. Payments have no effect on calculations or editorial decisions. See our <Link href="/editorial-policy">editorial policy</Link> or <Link href="/contact#corrections">report an error</Link>.</p>
      </section>
    </div>
  );
}
