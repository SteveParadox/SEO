import type { Metadata } from "next";
import Link from "next/link";
import { ADVANCED_LAB_PAGES } from "@/lib/advanced-lab-pages";
import { INDEXABLE_ROBOTS, NOINDEX_FOLLOW_ROBOTS, absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Xavkit Labs | AI engineering experiments",
  description: "Test retrieval and document chunking on sample data, estimate model memory and check how cached tokens affect a bill.",
  alternates: { canonical: absoluteUrl("/labs") },
  robots: process.env.VERCEL_ENV === "preview" ? NOINDEX_FOLLOW_ROBOTS : INDEXABLE_ROBOTS,
};

const experiments = [
  {
    slug: "retrieval-benchmark",
    title: "Keyword retrieval benchmark",
    description: "See which document ranks first for each query when you switch between exact phrases, term overlap and BM25.",
    kind: "Retrieval",
  },
  {
    slug: "chunk-overlap",
    title: "Document chunk overlap experiment",
    description: "Change the overlap between passages to see which facts stay together and how much text gets repeated.",
    kind: "Retrieval",
  },
  ...ADVANCED_LAB_PAGES,
];

export default function Labs() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-12">
      <h1 className="text-3xl font-semibold">Xavkit Labs</h1>
      <p className="max-w-3xl text-slate-600">
        Run small experiments in your browser. Inspect the sample data or test your own results.
      </p>
      <p className="rounded-xl border bg-slate-50 p-4 text-sm leading-6">
        Planning a budget?{" "}
        <Link className="underline underline-offset-2" href="/calculators/ai-api-cost-calculator">Compare API prices</Link>,{" "}
        <Link className="underline underline-offset-2" href="/calculators/gpu-cloud-cost-calculator">estimate GPU rental costs</Link>{" "}
        or browse <Link className="underline underline-offset-2" href="/calculators">all cost calculators</Link>.
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        {experiments.map(({ slug, kind, title, description }) => (
          <article key={slug} className="rounded-2xl border p-6">
            <p className="mb-2 text-sm text-slate-600">{kind}</p>
            <h2 className="text-xl font-semibold"><Link className="hover:underline" href={"/labs/" + slug}>{title}</Link></h2>
            <p className="mt-3 text-sm">{description}</p>
          </article>
        ))}
      </div>
      <Link className="underline" href="/editorial-policy">Our evidence standards</Link>
    </div>
  );
}
