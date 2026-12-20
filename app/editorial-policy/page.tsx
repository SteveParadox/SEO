import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, INDEXABLE_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Editorial policy and pricing methodology",
  description: "How Xavkit handles pricing sources, changes to rates, example calculations, software comparisons, commissions and sponsorships.",
  alternates: { canonical: absoluteUrl("/editorial-policy") }, robots: INDEXABLE_ROBOTS,
};

export default function EditorialPolicy() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-12 leading-7 text-slate-700 [&_h2]:mb-2 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-slate-950">
      <h1 className="text-4xl font-semibold tracking-tight text-slate-950">Editorial policy</h1>
      <section>
        <h2>Prices and estimates</h2>
        <p>Each <Link className="underline" href="/calculators">cost calculator</Link> links to its pricing sources and shows when the rates were checked. These are snapshots. We use regular prices for plan comparisons, since an introductory offer can make the second month more expensive than the first. If your quote differs, use the price you see at checkout.</p>
      </section>
      <section>
        <h2>What we’ve tested</h2>
        <p>A directory entry summarizes the software. A worked example shows how to use a formula. Only a published test with inputs and results describes a measured outcome. Our <Link className="underline" href="/labs">Labs experiments</Link> let you rerun calculations on sample data and inspect the assumptions.</p>
      </section>
      <section>
        <h2>Comparisons and recommendations</h2>
        <p>Directory suggestions use shared tags, use cases and editorial links between products. The comparison builder explains how it weights these details. Older entries can include editorial scores and popularity labels without verified user reviews. Treat those as editorial judgments. Some older entries are still under review.</p>
      </section>
      <section>
        <h2>Commissions and sponsorships</h2>
        <p>A marked link may earn Xavkit a commission. We keep pricing sources separate from referral links. Sponsors can pay for clearly labelled placements. We decide which tools to include and what to write about them. Compensation never changes a ranking or a calculator result.</p>
      </section>
      <section>
        <h2>AI assistance and corrections</h2>
        <p>We use AI to help research, write and maintain the site. For an incorrect rate, broken link or missing disclosure, <Link href="/contact#corrections" className="underline">send the page and supporting source</Link>. We check reports against the original publication and update the affected calculation or text.</p>
      </section>
    </div>
  );
}
