import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, INDEXABLE_ROBOTS } from "@/lib/seo";
export const metadata: Metadata={title:"About Xavkit",description:"Learn how to use Xavkit software comparisons, prompts and decision tools.",alternates:{canonical:absoluteUrl("/about")},robots:INDEXABLE_ROBOTS};
export default function AboutPage(){return <div className="mx-auto max-w-3xl space-y-6 px-4 py-12">
 <h1 className="text-3xl font-semibold">About Xavkit</h1>
 <p>Xavkit helps developers, creators and teams choose software and use AI more effectively. It brings together software overviews, alternatives, prompts, comparisons and practical guides.</p>
 <section className="space-y-2"><h2 className="text-xl font-semibold">Make a decision, not just a shortlist</h2><p>Use our tools to identify trade-offs, define acceptance criteria and test candidates against your own requirements. Documentation-based analysis is distinct from a completed hands-on experiment.</p></section>
 <section className="space-y-2"><h2 className="text-xl font-semibold">Explore Xavkit</h2><ul className="list-disc space-y-1 pl-6"><li><Link className="underline" href="/alternatives">Find software alternatives</Link></li><li><Link className="underline" href="/comparisons">Read comparisons</Link></li><li><Link className="underline" href="/compare-tools">Build a comparison</Link></li><li><Link className="underline" href="/ai-stack-builder">Plan an AI tool stack</Link></li><li><Link className="underline" href="/guides">Follow practical guides</Link></li></ul></section>
 <p>Read our <Link className="underline" href="/editorial-policy">editorial policy</Link> for evidence standards, limitations and corrections. Send corrections via the <Link className="underline" href="/contact">contact page</Link>.</p>
 </div>;}
