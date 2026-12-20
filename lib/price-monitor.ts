// Read calculator presets directly. A missing column, billing unit or model is
// a reason for review, never evidence that a rate is unchanged.
import { api, gpu } from "./calculators/compute";
import { pricingReviewDate } from "./calculators/links";
import { subscriptions } from "./calculators/subscriptions";
import { defaults, type Calculator } from "./calculators/types";
import { higgsfield, kling } from "./calculators/video";

export const pricingSources = [kling, higgsfield, api, subscriptions, gpu].flatMap(c => c.sources);
export type RateCheck = {
  label: string;
  expected: number;
  observed: number | null;
  status: "matched" | "changed" | "unverified";
};

export function pricingAge(asOf = new Date(), reviewed = pricingReviewDate) {
  const day = asOf.toISOString().slice(0, 10);
  const days = (Date.parse(day) - Date.parse(reviewed)) / 86400000;
  return { day, reviewed, days, reviewDue: !(days >= 0 && days < 30) };
}

function pageText(body: string) {
  return body.replace(/<!--[^]*?-->/g, " ")
    .replace(/<(script|style|svg)\b[^]*?<\/\1>/gi, " ")
    .replace(/<\/(?:td|th)>/gi, " | ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(?:nbsp|#160);/gi, " ")
    .replace(/&#36;/g, "$")
    .replace(/(\d),(?=\d{3}\b)/g, "$1")
    .replace(/\s+/g, " ").trim();
}

function options(calc: Calculator, key: string) {
  const entries = calc.fields.find(f => f.key === key)?.options;
  if (!entries?.length) throw new Error("Missing presets for " + calc.slug + "/" + key);
  return entries;
}

// Only accept a unique set of observations. A page showing multiple regional
// offers needs review even if one of those offers happens to match our rate.
function prices(text: string, pattern: RegExp): number[] {
  const matches = [...text.matchAll(new RegExp(pattern.source, "gi"))];
  const rows = matches.map(match => match.slice(1).map(Number));
  return rows.length && rows.every(row => row.every((v, i) => v === rows[0][i])) ? rows[0] : [];
}

function escapePattern(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function inspectRates(url: string, body: string) {
  const text = pageText(body);
  const { hostname, pathname } = new URL(url);
  const checks: RateCheck[] = [];
  function check(label: string, expected: number, value?: number) {
    if (!Number.isFinite(expected)) throw new Error("Invalid preset for " + label);
    const observed = value !== undefined && Number.isFinite(value) ? value : null;
    checks.push({ label, expected, observed,
      status: observed === null ? "unverified" : observed === expected ? "matched" : "changed" });
  }

  const apiId = new Map([
    ["developers.openai.com", "openai"], ["platform.claude.com", "anthropic"], ["aistudio.google.com", "google"],
  ]).get(hostname);
  if (apiId) {
    for (const model of options(api, apiId)) {
      const label = escapePattern(model.label);
      let pair: number[];
      if (apiId === "openai") {
        const standard = text.match(/Prices per 1M tokens\. .{0,90}?Standard \| Prompt caching \| Model \| Input \| Output \| (.{0,3000}?)(?:All models|$)/i);
        const markdown = text.split("Prices per 1M tokens. Standard ### Standard pricing data | Model | Short context input | Short context output |")[1]?.split("###")[0];
        const slug = label.replace(/ /g, "-");
        pair = markdown
          ? prices(markdown, new RegExp(slug + String.raw` \| \$([\d.]+) \| \$([\d.]+) \|`))
          : prices(standard?.[1] ?? "", new RegExp(slug + String.raw` \| Short \$([\d.]+) Long \$[\d.]+ \| Short \$([\d.]+) Long \$[\d.]+ \|`));
      } else if (apiId === "anthropic") {
        const base = text.match(/Model \| Base tokens \| Prompt caching \| Name \| Input \| Output \| (.{0,3000}?)(?:Additional models|$)/i);
        // In Markdown the three caching columns precede output.
        const markdown = text.split("Model | Base input tokens | 5m cache writes | 1h cache writes | Cache hits and refreshes | Output tokens |")[1]?.split("##")[0];
        pair = markdown
          ? prices(markdown, new RegExp(label + String.raw`(?: \(for prompts up to 100000 tokens\))? \| \$([\d.]+) \/ MTok \| (?:[^|]{1,50}\| ){3}\$([\d.]+) \/ MTok \|`))
          : prices(base?.[1] ?? "", new RegExp(label + String.raw` [^|]{0,160}\| \$([\d.]+) \/ MTok(?: for prompts up to 100000 tokens)? \| \$([\d.]+) \/ MTok \|`));
      } else {
        const section = text.split("## " + model.label + " {")[1]?.split("## ")[0] ?? "";
        pair = prices(section, /Standard Feature \| Free Tier \| Paid Tier, per 1M tokens in USD \| Input price \| [^|]{1,48}\| \$([\d.]+)(?: \(text[^)]{0,70}\))? \| Output price[^|]{0,44}\| [^|]{1,48}\| \$([\d.]+) \|/);
      }
      check(model.label + " input USD/1M", model.set![apiId + "Input"], pair[0]);
      check(model.label + " output USD/1M", model.set![apiId + "Output"], pair[1]);
    }
  }

  const gpuId = new Map([
    ["www.runpod.io", "runpod"], ["nebius.com", "nebius"], ["lambda.com", "lambda"],
  ]).get(hostname);
  if (gpuId) {
    for (const card of options(gpu, "card")) {
      const model = card.label.match(/H100|B200/)?.[0];
      let observed: number[] = [];
      if (model && gpuId === "runpod") {
        const name = model === "H100" ? "H100 SXM 80" : "B200 180";
        observed = prices(text, new RegExp(name + String.raw` GB VRAM \d+ GB RAM \d+ vCPUs \$ ?([\d.]+) /hr\b`));
      } else if (model && gpuId === "nebius" && text.includes("Preemptible, GPU-hour * On-demand, GPU-hour")) {
        observed = prices(text, new RegExp("NVIDIA HGX " + model + String.raw` \d+ \d+ from \$[\d.]+ \$([\d.]+)(?= |$)`));
      } else if (model && gpuId === "lambda" && text.includes("PRICE/GPU/HR")) {
        // Single-GPU plans. Cluster and multi-GPU rows use different labels.
        const name = model === "H100" ? "H100 SXM \\| 80" : "B200 SXM6 \\| 180";
        observed = prices(text, new RegExp("NVIDIA " + name + String.raw` GB \| 26 \| \d+ GiB \| [\d.]+ TiB SSD \| \$([\d.]+) \|`));
      }
      check(card.label + " USD/GPU-hour", card.set![gpuId], observed[0]);
    }
  }

  const plan = subscriptions.sources.find(source => source.url === url);
  if (plan) {
    const id = subscriptions.fields.find(f => f.label === plan.name)!.key;
    const fields = defaults(subscriptions);
    let values: number[] = [];
    if (id === "chatgpt" && text.includes("ChatGPT Plus")) {
      values = prices(text, /Price: \$([\d.]+)\/month \(billed monthly\)/);
    } else if (id === "claude") {
      values = prices(text, /\bPro For everyday work \$[\d.]+ Per month with annual subscription discount \( ?\$([\d.]+) billed up front\)\. \$([\d.]+) if billed monthly/).reverse();
    } else if (id === "google" && /Google AI Pro bundle/i.test(text) && /United States|\bUSD\b/.test(text)) {
      // The US savings calculator labels both invoices together. Reject regional
      // pages and any ambiguous sets of prices, including other dollar currencies.
      values = prices(text, /Monthly\s*\(\$([\d.]+)\)\s*Annual\s*\(\$([\d.]+)\)\s*Your estimated savings/);
    } else if (id === "perplexity") {
      values = prices(text, /Perplexity Pro is \$([\d.]+)\/month or \$([\d.]+)\/year\b/);
    }
    // A localized or incomplete quote stays unverified.
    check(plan.name + " USD/month", fields[id + "_monthly"], values[0]);
    if (id + "_annual" in fields) check(plan.name + " USD/year", fields[id + "_annual"], values[1]);
  }

  const isKling = hostname === "kling.ai";
  const isHiggs = hostname === "higgsfield.ai";
  const video = isKling ? kling : higgsfield;
  const plans = isKling && pathname.startsWith("/blog/") || isHiggs && /pricing/.test(pathname);
  if (plans) {
    for (const plan of options(video, "plan")) {
      if (!plan.label.includes(" · ")) continue;
      const name = escapePattern(plan.label.split(" · ")[0]);
      const basis = video.calculate({ ...defaults(video), plan: plan.value }).rows.find(r => r.label === "Price basis")!;
      const [price, credits] = basis.value.replace(/[$,]/g, "").split(" / ").map(Number);
      if (isKling) {
        const values = prices(text, new RegExp(name + String.raw` \| [^|]{0,70}next monthly renewal: \$([\d.]+); [^|]{0,64}\| (\d+) Credits per month \|`));
        check(name + " renewal USD/month", price, values[0]);
        check(name + " credits/month", credits, values[1]);
      } else if (pathname.endsWith(".md")) {
        const [rate] = prices(text, new RegExp(String.raw`\| ` + name + " \\| " + credits + String.raw` \| (?:\$[\d.]+ first month, then )?\$([\d.]+)/mo \|`));
        check(name + " " + credits + " credits renewal USD/month", price, rate);
      } else if (name === "Plus") {
        const [rate, allowance] = prices(text, /Plus \| \$([\d.]+)\/month \| (\d+) \|/);
        check(name + " USD/month", price, rate);
        check(name + " credits/month", credits, allowance);
      }
    }
  }

  if (isKling || isHiggs && !plans) {
    const modes = new Map<string, number>();
    if (isKling && !plans) {
      const table = text.split("| 1080p | 720p | ")[1] ?? "";
      const [a, b, c, d, e, f] = prices(table, /3\.0 Video-Native Audio \| ([\d.]+) Credits\/s \| ([\d.]+) Credits\/s \| 3\.0 Video-No Native Audio \| ([\d.]+) Credits\/s \| ([\d.]+) Credits\/s \| 3\.0 Video-Voice Control \| ([\d.]+) Credits\/s \| ([\d.]+) Credits\/s/);
      modes.set("720p, silent", d).set("720p, native audio", b).set("720p, audio + voice control", b + f)
        .set("1080p, silent", c).set("1080p, native audio", a).set("1080p, audio + voice control", a + e);
    } else if (isKling) {
      modes.set("4K", prices(text, /native 4K video output for the Kling VIDEO 3\.0 series at ([\d.]+) credits per second/)[0]);
    } else if (pathname.includes("seedance")) {
      const rates = prices(text, /Seedance 2\.6 costs ([\d.]+) credits per second at 720p, ([\d.]+) at 1080p and ([\d.]+) at 4K, and Seedance 2\.6 Flash costs ([\d.]+) at 720p and ([\d.]+) at 1080p/);
      ["720p", "1080p", "4K", "Flash · 720p", "Flash · 1080p"].forEach((name, i) => modes.set(name, rates[i]));
    } else {
      const [full, draft] = prices(text, /([\d.]+) credits per second at 1080p and ([\d.]+) credits? per second at 480p/);
      modes.set("1080p", full).set("480p draft", draft);
    }
    for (const [name, observed] of modes) {
      const prefix = isKling ? "3.0" : pathname.includes("seedance") ? "Seedance 2.6" : "Kling 4.5";
      const mode = options(video, "mode").find(m => m.label === prefix + (name.startsWith("Flash") ? " " : " · ") + name);
      if (!mode) throw new Error("Unknown video mode " + name);
      const result = video.calculate({ ...defaults(video), mode: mode.value, seconds: 5, clips: 1, takes: 1 });
      const used = isKling ? result.value : result.rows[0].value;
      check(mode.label + " credits/sec", parseFloat(used) / 5, observed);
    }
  }
  return checks;
}
