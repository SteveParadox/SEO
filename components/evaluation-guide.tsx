import Link from "next/link";
import { evaluationGuide } from "@/lib/evaluation-guides";
import { EvaluationWorksheet } from "./evaluation-worksheet";
export function EvaluationGuideSection({guideKey}:{guideKey:string}){
 const guide=evaluationGuide(guideKey); if(!guide)return null;
 return <section className="mt-8 space-y-5 rounded-2xl border p-5 sm:p-6" aria-labelledby="evaluation-guide">
  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Practical decision guide · documentation-based analysis</p>
  <h2 id="evaluation-guide" className="text-xl font-semibold">{guide.heading}</h2>
  <p className="text-sm leading-relaxed">{guide.summary}</p>
  <div className="grid gap-3 sm:grid-cols-2">{guide.choices.map(choice=><div key={choice.name} className="rounded-lg border p-3 text-sm"><h3 className="font-semibold">{choice.name}</h3><p className="mt-2">{choice.fit}</p><p className="mt-2 text-muted-foreground">{choice.tradeoff}</p></div>)}</div>
  <EvaluationWorksheet key={guideKey} checks={guide.checks} choices={guide.choices}/>
  <div><h3 className="font-semibold">Primary documentation</h3><ul className="mt-2 space-y-1 text-sm">{guide.sources.map(source=><li key={source.url}><a className="underline underline-offset-4" href={source.url} rel="noopener noreferrer">{source.label}</a></li>)}</ul></div>
  <p className="text-sm text-muted-foreground">These are proposed trials, not completed hands-on tests. Pricing and capabilities may change. See our <Link className="underline" href="/editorial-policy">editorial methodology</Link>.</p>
  <div className="flex flex-wrap gap-2 text-sm">{guide.next.map(link=><Link key={link.href} href={link.href} className="rounded-md border px-3 py-2">{link.label}</Link>)}</div>
 </section>;
}
