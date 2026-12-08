import type {Metadata} from "next";
import Link from "next/link";
import {INDEXABLE_ROBOTS,NOINDEX_FOLLOW_ROBOTS,absoluteUrl} from "@/lib/seo";
export const metadata:Metadata={title:"Xavkit Labs: reproducible AI engineering experiments",description:"Explore small, reproducible retrieval and document chunking experiments with published fixtures, raw results and interactive tools.",alternates:{canonical:absoluteUrl("/labs")},robots:process.env.VERCEL_ENV==="preview"?NOINDEX_FOLLOW_ROBOTS:INDEXABLE_ROBOTS};
export default function Labs(){return <div className="mx-auto max-w-5xl space-y-6 px-4 py-12">
 <h1 className="text-3xl font-semibold">Xavkit Labs</h1>
 <p className="max-w-3xl text-muted-foreground">Small engineering experiments with transparent assumptions, published inputs and reproducible results. These experiments test algorithms on controlled fixtures, not commercial AI products.</p>
 <div className="grid gap-4 md:grid-cols-2">
  <article className="rounded-2xl border p-6"><h2 className="text-xl font-semibold"><Link className="hover:underline" href="/labs/retrieval-benchmark">Keyword retrieval benchmark</Link></h2><p className="mt-3 text-sm">Compare exact phrases, term overlap and BM25 on a small synthetic engineering knowledge base. Inspect each query and its results.</p></article>
  <article className="rounded-2xl border p-6"><h2 className="text-xl font-semibold"><Link className="hover:underline" href="/labs/chunk-overlap">Document chunk overlap experiment</Link></h2><p className="mt-3 text-sm">Explore the coverage versus duplication trade-off when chunking a document for retrieval.</p></article>
 </div><Link className="underline" href="/editorial-policy">Our evidence standards</Link>
 </div>;}
