import type { Metadata } from "next";
import Link from "next/link";
import { ApiPreview, PersonalSection, Topics } from "./home";
import { CalculatorDirectory } from "@/components/calculator-directory";
import { DATA, PUBLIC_UPDATES, resolveCollectionItems } from "@/lib/data";
import { INDEXABLE_ROBOTS, NOINDEX_FOLLOW_ROBOTS, absoluteUrl } from "@/lib/seo";

const title = "AI pricing calculators and software comparisons | Xavkit";
const description = "Calculate video credits, compare API prices and check the cost of AI subscriptions and GPU rentals. Try Xavkit’s calculators and compare tools before you pay.";
export const metadata: Metadata = {
  title: { absolute: title }, description,
  alternates: { canonical: absoluteUrl("/") },
  robots: process.env.VERCEL_ENV === "preview" ? NOINDEX_FOLLOW_ROBOTS : INDEXABLE_ROBOTS,
  openGraph: { title, description, url: absoluteUrl("/"), siteName:"Xavkit", type:"website" },
  twitter: { title, description, card:"summary" },
};

function group(name: string, href: string, entries: {title:string; slug:string; updatedAtISO:string}[]) {
  return {name, href, items: entries.slice().sort((a,b) => b.updatedAtISO.localeCompare(a.updatedAtISO))
    .slice(0,6).map(item => ({title:item.title, href:href+"/"+item.slug}))};
}

export default function Page() {
  const groups = [
    group("Tools", "/tools", DATA.tools.map(t=>({...t,title:t.name}))),
    group("Prompts", "/prompts", DATA.prompts),
    group("Collections", "/collections", DATA.collections.filter(c=>resolveCollectionItems(c).length)),
    group("Updates", "/updates", PUBLIC_UPDATES.map(u=>({...u,title:u.headline}))),
  ];
  const guides = [
    ["chatgpt-vs-claude-vs-gemini", "ChatGPT, Claude or Gemini?", "Compare writing and coding workflows before you add another monthly plan."],
    ["cursor-vs-vscode-ai-vs-jetbrains-ai", "Which coding editor fits your project?", "Run the same repository change in Cursor, VS Code and JetBrains."],
    ["elevenlabs-vs-playht-vs-azure-tts", "Which voice service should you use?", "Compare the controls you’ll need for narration and app audio."],
  ];
  return (
    <div className="text-slate-950">
      <div className="border-b border-[#e2e9f7] bg-[#f3f7ff]">
        <div className="mx-auto grid max-w-7xl items-center gap-9 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1.08fr_1fr] lg:gap-16 lg:py-16">
          <div>
            <h1 className="max-w-[10em] text-[clamp(2.65rem,5.4vw,4.65rem)] leading-[1.04] font-semibold tracking-[-.055em] text-[#102446]">
              What will your AI project <span className="text-[#1748dd]">cost?</span>
            </h1>
            <p className="mt-5 max-w-[30rem] text-lg leading-relaxed text-slate-700">Budget a video shoot, compare model prices or work out which subscriptions are worth keeping.</p>
            <div className="mt-7 flex flex-wrap gap-2 sm:gap-3">
              <Link href="/calculators" className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#1748dd] px-3 text-sm font-semibold text-white hover:bg-blue-800 sm:px-5 sm:text-base">All cost calculators</Link>
              <Link href="/compare-tools" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold hover:border-blue-700 sm:px-5 sm:text-base">Compare tools</Link>
            </div>
          </div>
          <ApiPreview/>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <section className="pt-10 sm:pt-12">
          <h2 className="mb-5 text-2xl font-semibold tracking-tight sm:text-3xl">Choose a calculator</h2>
          <CalculatorDirectory compact/>
        </section>

        <section id="explore" className="grid scroll-mt-20 items-start gap-10 py-14 lg:grid-cols-[1.15fr_1fr] lg:gap-20 lg:py-20">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight">Before you subscribe</h2>
            <div className="my-4 divide-y divide-slate-200 border-y border-slate-200">
              {guides.map(([slug, name, text]) => <Link className="group block py-5" key={slug} href={"/comparisons/"+slug}>
                <h3 className="text-lg font-semibold tracking-tight group-hover:text-blue-700">{name}</h3>
                <p className="mt-1 leading-relaxed text-slate-600">{text}</p>
              </Link>)}
            </div>
            <div className="flex flex-wrap gap-5 font-semibold text-blue-700">
              <Link className="hover:underline" href="/comparisons">All comparisons</Link>
              <Link className="hover:underline" href="/alternatives">Find alternatives</Link>
              <Link className="hover:underline" href="/best">Buying guides</Link>
            </div>
          </div>
          <div>
            <h2 className="mb-4 text-3xl font-semibold tracking-tight">Browse Xavkit</h2>
            <Topics groups={groups}/>
          </div>
        </section>
        <section className="grid items-center gap-8 rounded-2xl bg-[#f3f7ff] p-6 sm:p-9 md:grid-cols-2 md:gap-12">
          <div>
            <p className="mb-3 text-sm font-semibold text-blue-700">Xavkit Labs</p>
            <h2 className="text-2xl leading-tight font-semibold tracking-tight sm:text-3xl">A cheaper API call can cost more per correct answer.</h2>
            <p className="mt-4 leading-relaxed text-slate-700">Suppose you need ten invoices processed. A model that charges two cents per invoice but gets only five right costs four cents per usable result. A three-cent model beats it if it gets at least eight right.</p>
            <div className="mt-5 flex flex-wrap gap-4 font-semibold text-blue-700">
              <Link href="/labs" className="hover:underline">Explore the experiments</Link>
              <Link href="/labs/chunk-overlap" className="hover:underline">Test missing fields</Link>
            </div>
          </div>
          <div className="overflow-x-auto"><table className="w-full text-left tabular-nums">
            <caption className="pb-3 text-left text-sm font-medium text-slate-600">Example cost for 10 invoices, including mistakes</caption>
            <thead><tr className="border-b border-slate-300 text-sm text-slate-700"><th className="py-3">Spend</th><th>Correct</th><th className="text-right">Cost per correct result</th></tr></thead>
            <tbody>{[["$0.20","5","4.00¢"],["$0.30","7","4.29¢"],["$0.30","9","3.33¢"]].map(([spend, ok, cost])=><tr key={ok} className="border-b border-slate-200 last:border-0">
              <td className="py-4">{spend}</td><td>{ok}</td><td className="text-right font-semibold">{cost}</td>
            </tr>)}</tbody>
          </table></div>
        </section>
        <PersonalSection/>
        <section className="my-14 flex flex-wrap items-center justify-between gap-5">
          <div><h2 className="text-2xl font-semibold tracking-tight">List your product on Xavkit</h2>
            <p className="mt-2 text-slate-600">Submit your product for review or ask about a labelled sponsorship.</p></div>
          <Link href="/contact#partnerships" className="rounded-lg border border-slate-300 px-5 py-3 font-semibold hover:border-blue-700">Listing and sponsorship options</Link>
        </section>
      </div>
    </div>
  );
}
