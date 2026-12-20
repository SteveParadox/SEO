"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { Bookmark, ChevronDown, Clock, Menu, Search, X } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { SavedCountBadge } from "@/components/saved-count-badge";
import { RecentCountBadge } from "@/components/recent-count-badge";

const primary = [
  ["/tools", "Tools"],
  ["/comparisons", "Comparisons"],
  ["/guides", "Guides"],
  ["/labs", "Labs"],
] as const;

const more = [
  ["/compare-tools", "Compare tools"],
  ["/ai-stack-builder", "AI stack builder"],
  ["/alternatives", "Alternatives"],
  ["/best", "Tool rankings"],
  ["/prompts", "Prompts"],
  ["/collections", "Collections"],
  ["/updates", "Updates"],
  ["/trending", "Trending"],
  ["/tags", "Tags"],
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const panel = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);

  function close() {
    if (panel.current) panel.current.open = false;
  }

  useEffect(() => {
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !panel.current?.contains(event.target)) close();
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);

  useEffect(close, [pathname]);

  function current(href: string) {
    if (pathname === href) return "page";
    if (pathname.startsWith(href + "/")) return "location";
    return undefined;
  }

  const navLink = "rounded-md px-3 py-2 font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-950 aria-[current]:text-[#1748dd]";
  const utility = "flex min-h-10 min-w-10 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 aria-[current]:text-[#1748dd]";

  return (
    <>
      <header className="sticky top-0 z-50 border-b bg-white text-slate-950">
        <nav aria-label="Main" className="relative mx-auto flex h-16 max-w-7xl items-center gap-1 px-3 text-sm sm:gap-2 sm:px-6">
          <Link href="/" aria-label="Xavkit home" className="mr-auto flex items-center gap-1.5 text-xl font-bold tracking-tight lg:mr-5">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="#1748dd" aria-hidden="true">
              <path d="M0 2h8.5L28 26h-8.5zM19.5 2H28l-9.6 11.8-4.25-5.2zM0 26l9.6-11.8 4.25 5.2L8.5 26z" />
            </svg>
            Xavkit
          </Link>
          <Link href="/calculators" aria-current={current("/calculators")}
            className="inline-flex min-h-10 items-center rounded-md px-2 font-semibold text-[#1748dd] hover:bg-blue-50 aria-[current]:bg-blue-50 sm:px-3">
            Calculators
          </Link>
          <div className="mr-auto hidden items-center lg:flex">
            {primary.map(([href, label]) => (
              <Link key={href} href={href} aria-current={current(href)} className={navLink}>{label}</Link>
            ))}
          </div>
          <Link href="/search" aria-label="Search" aria-current={current("/search")} className={utility + " gap-2 sm:border sm:px-3"}>
            <Search className="size-[18px]" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
          </Link>
          <Link href="/saved" aria-current={current("/saved")} className={utility + " max-md:hidden"}>
            <Bookmark className="size-[18px]" aria-hidden="true" /><span className="sr-only">Saved</span>
            <SavedCountBadge />
          </Link>
          <Link href="/recent" aria-current={current("/recent")} className={utility + " max-md:hidden"}>
            <Clock className="size-[18px]" aria-hidden="true" /><span className="sr-only">Recent</span>
            <RecentCountBadge />
          </Link>
          <details
            ref={panel}
            className="group"
            onBlur={event => {
              if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
            }}
            onKeyDown={event => {
              if (event.key === "Escape") {
                close();
                trigger.current?.focus();
              }
            }}
          >
            <summary ref={trigger} aria-label="More pages" className={utility + " cursor-pointer list-none gap-1 font-medium group-open:bg-slate-100 lg:px-3 [&::-webkit-details-marker]:hidden"}>
              <span className="hidden lg:inline">More</span>
              <ChevronDown aria-hidden="true" className="hidden size-4 group-open:rotate-180 lg:block" />
              <Menu aria-hidden="true" className="size-5 group-open:hidden lg:hidden" />
              <X aria-hidden="true" className="hidden size-5 max-lg:group-open:block" />
            </summary>
            <div className="absolute right-3 top-full mt-1 grid max-h-[calc(100dvh-5rem)] w-[min(22rem,calc(100vw-1.5rem))] grid-cols-2 gap-1 overflow-y-auto overscroll-contain rounded-xl border bg-white p-2 shadow-lg sm:right-6">
              {primary.map(([href, label]) => (
                <Link key={href} href={href} onClick={close} aria-current={current(href)} className={navLink + " lg:hidden"}>{label}</Link>
              ))}
              {more.map(([href, label]) => (
                <Link key={href} href={href} onClick={close} aria-current={current(href)} className={navLink}>{label}</Link>
              ))}
              <div className="col-span-2 grid grid-cols-2 gap-1 border-t pt-2 md:hidden">
                <Link href="/saved" onClick={close} className={navLink}>Saved<SavedCountBadge /></Link>
                <Link href="/recent" onClick={close} className={navLink}>Recent<RecentCountBadge /></Link>
              </div>
            </div>
          </details>
        </nav>
      </header>
      <div className="[&>div]:pt-3">
        <Breadcrumbs />
      </div>
    </>
  );
}
