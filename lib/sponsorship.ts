import { calculatorLinks } from "./calculators/links";

export type Placement = {
  slug: string;
  name: string;
  copy: string;
  host: string;
  url: string;
  start: string;
  end: string;
};

export function calendarDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function shortText(value: unknown, limit: number): value is string {
  return typeof value === "string" && !!value.trim() && value.length <= limit && !/[<>\r\n]/.test(value);
}

function sponsorLink(value: unknown, host: unknown) {
  if (!shortText(value, 512) || typeof host !== "string" || /[\s\\]/.test(value)) return;
  if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host)) return;
  if (!value.startsWith("https://" + host + "/") && value !== "https://" + host) return;
  try {
    const url = new URL(value);
    if (url.origin === "https://" + host && !url.username && !url.password) return url.href;
  } catch {
    return;
  }
}

// Only publish approved creative. Do not pass through extra configuration fields.
export function placements(source = process.env.XAVKIT_SPONSORS_JSON): Placement[] {
  if (!source) return [];
  let rows: unknown;
  try { rows = JSON.parse(source); } catch { return []; }
  if (!Array.isArray(rows)) return [];
  const approved: Placement[] = [];
  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    const { slug, name, copy, host, start, end } = row;
    const url = sponsorLink(row.url, host);
    if (!url || !calculatorLinks.some(link => link.slug === slug)) continue;
    if (!shortText(name, 60) || !shortText(copy, 140)) continue;
    if (!calendarDay(start) || !calendarDay(end) || start > end) continue;
    approved.push({ slug, name, copy, host, url, start, end });
  }
  return approved;
}

export function activePlacement(rows: Placement[], slug: string, day: string) {
  const current = rows.filter(row => row.slug === slug && row.start <= day && day <= row.end);
  return current.length === 1 ? current[0] : undefined;
}

export function withCalculator(href: string, slug?: string) {
  const calculator = calculatorLinks.find(link => link.slug === slug);
  if (!calculator) return href;
  const url = new URL(href);
  const body = url.searchParams.get("body");
  if (!body) return href;
  url.searchParams.set("body", body.replace(/Calculator (?:page|of interest)/, calculator.title));
  if (url.protocol === "mailto:") url.search = url.search.replaceAll("+", "%20");
  return url.href;
}
