"use client";

import { useState } from "react";
import Link from "next/link";
import { DATA } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const PAGE_SIZE = 12;

export default function ComparisonsIndexClient() {
  const comparisons = [...DATA.comparisons].sort(
    (a, b) =>
      new Date(b.updatedAtISO).getTime() - new Date(a.updatedAtISO).getTime()
  );

  const [page, setPage] = useState(1);

  const totalPages = Math.ceil(comparisons.length / PAGE_SIZE);
  const start = (page - 1) * PAGE_SIZE;
  const current = comparisons.slice(start, start + PAGE_SIZE);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-semibold">Comparisons</h1>

      <p className="mt-2 text-muted-foreground">
        Compare tools and prompts for a specific job, from editing code to preparing a research report.
      </p>

      <div className="mt-6 rounded-3xl border bg-muted/20 p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Build your shortlist</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Compare two or three tools, or estimate the bill for subscriptions, video, APIs and GPUs.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/compare-tools"
              className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background"
            >
              Compare tools
            </Link>
            <Link
              href="/calculators"
              className="rounded-full border px-4 py-2 text-sm font-medium transition hover:bg-background"
            >
              Estimate costs
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {current.map((c) => (
          <Card
            key={c.id}
            className="relative overflow-hidden rounded-2xl hover:bg-muted/40 transition"
          >
            {/* Overlay link: captures clicks anywhere */}
            <Link
              href={`/comparisons/${c.slug}`}
              aria-label={c.title}
              className="absolute inset-0 z-10 rounded-2xl"
            >
              <span className="sr-only">{c.title}</span>
            </Link>

            {/* Content blocks clicks unless disabled */}
            <CardContent className="relative z-20 pointer-events-none p-5">
              <div className="flex items-center gap-2 flex-wrap">
                {/* Tags need to be clickable, so re-enable pointer events here */}
                <div className="flex gap-2 flex-wrap pointer-events-auto">
                  {c.tags.slice(0, 3).map((t) => {
                    const label = t.trim();
                    const tagSlug = encodeURIComponent(label.toLowerCase());

                    return (
                      <Link
                        key={`${c.id}-${tagSlug}`}
                        href={`/tags/${tagSlug}`}
                        aria-label={`Tag: ${label}`}
                        className="inline-flex"
                      >
                        <Badge variant="secondary" className="rounded-full">
                          {label}
                        </Badge>
                      </Link>
                    );
                  })}
                </div>

                <Badge variant="outline" className="rounded-full">
                  {c.criteria.length} criteria
                </Badge>
              </div>

              <div className="mt-2 font-semibold">{c.title}</div>

              <div className="mt-1 text-sm text-muted-foreground line-clamp-2">
                {c.description}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="rounded-xl border px-4 py-2 text-sm disabled:opacity-50"
          >
            Previous
          </button>

          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>

          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="rounded-xl border px-4 py-2 text-sm disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
