"use client";

import { useSyncExternalStore } from "react";
import { track } from "@vercel/analytics";
import { ExternalLink } from "lucide-react";
import { activePlacement, type Placement } from "@/lib/sponsorship";

function subscribe(check: () => void) {
  const timer = window.setInterval(check, 30_000);
  document.addEventListener("visibilitychange", check);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", check);
  };
}

// A statically generated calculator can stay cached past the campaign end.
export function TimedPlacement({ slug, schedule }: { slug: string; schedule: Placement[] }) {
  const day = useSyncExternalStore(subscribe, () => new Date().toISOString().slice(0, 10), () => "");
  const sponsor = activePlacement(schedule, slug, day);
  if (!sponsor) return null;
  return (
    <aside aria-label="Paid placement" className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
      <div className="max-w-2xl [overflow-wrap:anywhere]">
        <p className="text-sm font-semibold text-slate-600">Sponsored by {sponsor.name}</p>
        <p className="mt-2 text-slate-900">{sponsor.copy}</p>
      </div>
      <a className="inline-flex min-w-0 items-center gap-1 font-medium text-blue-700 underline [overflow-wrap:anywhere]"
        href={sponsor.url} target="_blank" rel="sponsored nofollow noopener noreferrer"
        onClick={() => track("sponsor_click", { slug, host: sponsor.host })}>
        Visit {sponsor.host} <ExternalLink aria-hidden="true" size={15} className="shrink-0" />
      </a>
    </aside>
  );
}
