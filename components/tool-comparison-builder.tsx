"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, RefreshCcw, Search, X } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { SaveButton } from "@/components/save-button";
import { ToolComparisonTable } from "@/components/tool-comparison-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  COMPARISON_PRIORITY_OPTIONS,
  buildComparisonQueryString,
  getPickerMatches,
  getToolComparisonResult,
  getToolsBySlugs,
  readComparisonUiState,
  type ComparisonPriority,
} from "@/lib/tool-comparison";

const MAX_TOOL_COUNT = 3;

export function ToolComparisonBuilder() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { toolSlugs, priority } = useMemo(() => readComparisonUiState(searchParams), [searchParams]);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const selected = useMemo(() => getToolsBySlugs(toolSlugs), [toolSlugs]);
  const result = useMemo(() => getToolComparisonResult(selected, priority), [priority, selected]);
  const matches = useMemo(() => getPickerMatches(deferredQuery, toolSlugs, 9), [deferredQuery, toolSlugs]);

  function comparisonPath(slugs: string[], nextPriority: ComparisonPriority) {
    const params = buildComparisonQueryString({ toolSlugs: slugs, priority: nextPriority });
    return params ? `${pathname}?${params}` : pathname;
  }
  const shareUrl = (typeof window === "undefined" ? "" : window.location.origin) + comparisonPath(toolSlugs, priority);

  // Next's history integration keeps useSearchParams in sync. Keeping the list
  // in the URL avoids racing an incoming share link against local selection.
  function update(slugs: string[], nextPriority = priority) {
    window.history.replaceState(null, "", comparisonPath(slugs, nextPriority));
  }

  function move(index: number, direction: -1 | 1) {
    const next = [...toolSlugs];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    update(next);
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold" aria-live="polite">Your shortlist ({selected.length}/3)</h2>
          <div className="flex flex-wrap gap-2">
            <CopyButton text={shareUrl} label="Copy share link" />
            <Button type="button" variant="outline" size="sm" onClick={() => {
              update([], "balanced");
              setQuery("");
            }}>
              <RefreshCcw aria-hidden="true" /> Reset
            </Button>
          </div>
        </div>

        {selected.length > 0 && (
          <ol className="mt-4 grid gap-3 lg:grid-cols-3">
            {selected.map((tool, index) => (
              <li key={tool.slug} className="min-w-0 rounded-xl bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-2">
                  <Link href={`/tools/${tool.slug}`} className="font-semibold hover:underline">{tool.name}</Link>
                  <Button variant="ghost" size="icon" aria-label={`Remove ${tool.name}`}
                    onClick={() => update(toolSlugs.filter(slug => slug !== tool.slug))}>
                    <X />
                  </Button>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <SaveButton kind="tool" id={tool.id} />
                  <Button type="button" variant="outline" size="icon" disabled={index === 0}
                    aria-label={`Move ${tool.name} earlier`} onClick={() => move(index, -1)}>
                    <ChevronLeft />
                  </Button>
                  <Button type="button" variant="outline" size="icon" disabled={index === selected.length - 1}
                    aria-label={`Move ${tool.name} later`} onClick={() => move(index, 1)}>
                    <ChevronRight />
                  </Button>
                </div>
              </li>
            ))}
          </ol>
        )}

        {selected.length < MAX_TOOL_COUNT ? (
          <div className="mt-5">
            <label className="text-sm font-medium" htmlFor="compare-search">
              {selected.length === 2 ? "Add a third tool (optional)" : "Search by name or task"}
            </label>
            <div className="relative mt-2">
              <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
              <Input id="compare-search" type="search" value={query} placeholder="Try Claude or video editing"
                onChange={e => setQuery(e.target.value)} className="h-11 pl-9" />
            </div>
            {matches.length > 0 ? (
              <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {matches.map(tool => (
                  <li key={tool.slug} className="flex min-w-0 items-center justify-between gap-2 rounded-lg border px-3 py-2">
                    <div className="min-w-0">
                      <Link href={`/tools/${tool.slug}`} className="text-sm font-semibold hover:underline">{tool.name}</Link>
                      <p className="text-sm capitalize text-slate-600">{tool.pricing.tier}</p>
                    </div>
                    <Button type="button" variant="ghost" className="h-10 shrink-0 text-[#1748dd]"
                      aria-label={`Add ${tool.name} to comparison`}
                      onClick={() => {
                        update([...toolSlugs, tool.slug]);
                        setQuery("");
                      }}>
                      Add
                    </Button>
                  </li>
                ))}
              </ul>
            ) : <p role="status" className="mt-3 text-slate-600">No matching tools. Try a shorter search.</p>}
          </div>
        ) : <p className="mt-4 text-sm text-slate-600">Remove a tool to add another.</p>}

        <fieldset className="mt-6">
          <legend className="font-medium">What matters most?</legend>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {COMPARISON_PRIORITY_OPTIONS.map(option => (
              <button
                type="button" key={option.value} aria-pressed={priority === option.value}
                onClick={() => update(toolSlugs, option.value)}
                className="cursor-pointer rounded-lg border p-3 text-left text-sm hover:border-blue-300 aria-pressed:border-[#1748dd] aria-pressed:bg-blue-50"
              >
                <span className="block font-semibold">{option.label}</span>
                <span className="mt-1 block text-slate-600">{option.description}</span>
              </button>
            ))}
          </div>
        </fieldset>
      </section>

      {result ? (
        <>
          <section aria-live="polite">
            <h2 className="text-2xl font-semibold">Match scores</h2>
            <p className="mt-2 text-slate-700">{result.confidenceNote}</p>
            <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {result.ranked.map(entry => (
                <div key={entry.tool.slug} className="rounded-xl border p-4">
                  <div className="mb-3 flex items-baseline justify-between gap-2">
                    <Link className="font-semibold text-[#1748dd] hover:underline" href={`/tools/${entry.tool.slug}`}>{entry.tool.name}</Link>
                    <span className="font-mono text-sm tabular-nums">{Math.round(entry.score)}/100</span>
                  </div>
                  <p className="text-sm leading-6 text-slate-700">{entry.rationale}</p>
                  <p className="mt-2 text-sm">{entry.scenario}</p>
                  {entry.watchOut && <p className="mt-2 text-sm text-slate-700"><strong>Limitation</strong> · {entry.watchOut}</p>}
                </div>
              ))}
            </div>
          </section>
          <ToolComparisonTable tools={selected} winnerSlug={result.closeCall ? undefined : result.winner.tool.slug} />
          {(result.editorialComparisons.length > 0 || result.bestPages.length > 0) && (
            <section>
              <h2 className="text-xl font-semibold">More on these tools</h2>
              <ul className="mt-4 space-y-3 text-[#1748dd]">
                {result.editorialComparisons.map(item => (
                  <li key={item.id}><Link href={`/comparisons/${item.slug}`} className="hover:underline">{item.title}</Link></li>
                ))}
                {result.bestPages.map(item => (
                  <li key={item.id}><Link href={`/best/${item.slug}`} className="hover:underline">{item.title}</Link></li>
                ))}
              </ul>
            </section>
          )}
        </>
      ) : (
        <p className="text-slate-600" role="status">
          {selected.length === 0 ? "Add two tools" : "Add one more tool"} to see the comparison table.
        </p>
      )}
      <nav className="flex flex-wrap gap-5 text-sm font-medium text-[#1748dd]" aria-label="Explore the directory">
        <Link href="/tools" className="hover:underline">All tools</Link>
        <Link href="/best" className="hover:underline">Buying guides</Link>
        <Link href="/calculators" className="hover:underline">All cost calculators</Link>
      </nav>
    </div>
  );
}
