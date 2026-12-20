"use client";

import Link from "next/link";
import { track } from "@vercel/analytics";
import { useState, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import { api, apiTotals } from "@/lib/calculators/compute";
import { defaults, usd, type Values } from "@/lib/calculators/types";
import { calculatorPath } from "@/lib/calculators/links";
import { scenarioHash } from "@/lib/calculators/share";

const Personal = dynamic(() => import("@/components/personalized-home-sections"), {ssr: false});

// Only load the browser history and recommendation modules near the fold.
export function PersonalSection() {
  const block = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const region = block.current;
    if (!region) return;
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        setShow(true);
        observer.disconnect();
      }
    }, {rootMargin:"200px"});
    observer.observe(region);
    return () => observer.disconnect();
  }, []);
  return <div ref={block}>{show && <Personal/>}</div>;
}

const quantities = [[1000, "1k"], [10000, "10k"], [100000, "100k"], [1000000, "1M"]] as const;

export function ApiPreview() {
  const [calls, setCalls] = useState(10000);
  const v: Values = {...defaults(api), calls};
  const series = apiTotals(v).sort((a,b) => a.amount - b.amount);
  const max = Math.max(...series.map(s => s.amount));
  return (
    <section aria-label="API price comparison" className="min-w-0 rounded-2xl border border-[#27426b] bg-[#102446] p-5 text-white shadow-[0_18px_38px_-18px_#09285870] sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight">Monthly API calls</h2>
        <div role="group" aria-label="Number of API calls" className="flex rounded-lg bg-[#081a38] p-1">
          {quantities.map(([quantity, label]) =>
            <button type="button" key={quantity} aria-pressed={quantity === calls} onClick={() => { setCalls(quantity); track("api_preview_edit"); }}
              className="min-h-9 cursor-pointer rounded-md px-3 text-sm font-medium text-blue-100 tabular-nums hover:bg-white/10 aria-pressed:bg-white aria-pressed:text-slate-950">{label}</button>)}
        </div>
      </div>
      <p className="mt-3 text-sm leading-6 text-blue-100">{v.input.toLocaleString("en-US")} input and {v.output} output tokens per call</p>
      <div className="mt-6 space-y-5" aria-live="polite">
        {series.map(({ name, amount }, i) =>
          <div key={name}>
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-2 text-base">
              <span>{name}</span><span className="font-mono text-lg font-semibold tabular-nums">{usd(amount)}</span>
            </div>
            <div aria-hidden="true" className="h-2 overflow-hidden rounded bg-white/10">
              <div className={"h-full rounded " + (i === 0 ? "bg-[#91f3cf]" : "bg-[#86aeff]")} style={{width:amount/max*100+"%"}}/>
            </div>
          </div>)}
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-t border-white/20 pt-4 text-sm">
        <span className="text-blue-100">Standard text rates · USD</span>
        <Link href={calculatorPath(api.slug) + scenarioHash(api, v)} prefetch={false} onClick={() => track("api_preview_open")} className="font-semibold text-white underline decoration-blue-200/70 underline-offset-4 hover:text-emerald-200">Adjust models and rates</Link>
      </div>
    </section>
  );
}

type Pick = { title:string; href:string };
export function Topics({ groups }: { groups: { name: string; href: string; items: Pick[] }[] }) {
  const [index, select] = useState(0);
  const selected = groups[index];
  return (
    <div>
      <div className="flex flex-wrap gap-1 border-b border-slate-200 pb-3" role="group" aria-label="Browse by category">
        {groups.map(({name}, i) => <button key={name} aria-pressed={i===index} onClick={()=>select(i)} className="min-h-10 cursor-pointer rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 aria-pressed:bg-blue-50 aria-pressed:text-blue-700">{name}</button>)}
      </div>
      <ul className="divide-y divide-slate-200">
        {selected.items.map(item => <li key={item.href}><Link href={item.href} className="block py-3.5 leading-relaxed hover:text-blue-700 hover:underline">{item.title}</Link></li>)}
      </ul>
      <Link className="mt-2 inline-block font-semibold text-blue-700 hover:underline" href={selected.href}>All {selected.name.toLowerCase()}</Link>
    </div>
  );
}
