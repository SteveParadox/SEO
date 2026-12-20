"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import { ChevronDown, ExternalLink, Link2, RotateCcw, Download } from "lucide-react";
import { findCalculator } from "@/lib/calculators";
import { defaults, type Field, type Values } from "@/lib/calculators/types";
import { asDraft, evaluate, update } from "@/lib/calculators/inputs";
import { readScenario, scenarioHash } from "@/lib/calculators/share";
import { pricingReviewDate } from "@/lib/calculators/links";
import { commercialLink, higgsfieldHomepage } from "@/lib/commerce";

function fieldText(f: Field, values: Values) {
  return f.options?.find(o => o.value === values[f.key])?.label ??
    String(values[f.key]) + (f.unit ? " " + f.unit : "");
}

function download(name: string, rows: string[][]) {
  const csv = rows.map(row => row.map(value => '"' + value.replaceAll('"', '""') + '"').join(",")).join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\uFEFF", csv], {type:"text/csv;charset=utf-8"}));
  link.download = name + ".csv";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 15000);
}

const advancedLabels: Record<string,string> = {
  "ai-api-cost-calculator": "Change models and token prices",
  "gpu-cloud-cost-calculator": "Hourly rates and monthly extras",
  "ai-subscription-comparison": "Edit subscription prices",
  "ai-video-production-cost-calculator": "Editing, sound and extra takes",
  "video-bitrate-calculator": "Takes, storage and backups",
};

export function CostWorkbench({ slug }: { slug: string }) {
  const calc = findCalculator(slug)!;
  const [draft, setDraft] = useState(() => asDraft(defaults(calc)));
  const [notice, setNotice] = useState("");
  const [manualLink, setManualLink] = useState("");
  const started = useRef(false);
  const more = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function load() {
      if (!location.hash.startsWith("#rates=")) return;
      const data = readScenario(calc, location.hash);
      setDraft(data.draft);
      setNotice(data.notice ?? "");
      setManualLink("");
    }
    if (location.hash.startsWith("#rates=")) {
      load();
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, [calc]);

  const { values, fields, errors, error, result } = evaluate(calc, draft);
  const advanced = fields.filter(f => f.advanced);
  const action = result?.action;
  const outbound = action && commercialLink(action.url);
  const invitation = action && new URL(action.url).hostname === "higgsfield.ai" && higgsfieldHomepage();

  function clearNotice() {
    setNotice("");
    setManualLink("");
    if (location.hash.startsWith("#rates="))
      history.replaceState(history.state, "", location.pathname + location.search);
  }

  function change(key: string, value: string) {
    clearNotice();
    setDraft(current => update(calc, current, key, value));
    if (!started.current) {
      started.current = true;
      track("calculator_edit", { slug });
    }
  }

  function reset() {
    clearNotice();
    setDraft(asDraft(defaults(calc)));
    if (more.current) more.current.open = false;
    setNotice("Default inputs restored.");
  }

  async function share() {
    const link = location.origin + location.pathname + scenarioHash(calc, values);
    try {
      await navigator.clipboard.writeText(link);
      setNotice("Estimate link copied. Anyone with the link can see your inputs.");
      track("calculator_copy", { slug });
    } catch {
      setManualLink(link);
      setNotice("Copy this link to share the estimate and its inputs.");
    }
  }

  function exportEstimate() {
    if (!result) return;
    download(slug, [
      [calc.title, slug === "video-bitrate-calculator" ? "Units checked" : "Rates checked", pricingReviewDate],
      ["Input", "Value"],
      ...fields.map(f => [f.label, fieldText(f, values)]),
      ["Estimate", "Value", "Notes"],
      [result.label, result.value, result.note],
      ...result.rows.map(row => [row.label, row.value, row.detail ?? ""]),
      ...(result.warning ? [["Note", result.warning]] : []),
      ...calc.sources.map(source => [source.name, source.url]),
    ]);
    track("calculator_export", { slug });
  }

  function input(f: Field) {
    const id = "input-" + f.key;
    const common = {
      id, value: draft[f.key], "aria-invalid": !!errors[f.key],
      "aria-describedby": errors[f.key] || f.hint ? id + "-hint" : undefined,
      className: "scroll-mt-40 min-h-12 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 text-base font-medium text-slate-950 outline-offset-2 focus:border-blue-600 focus:outline-blue-600 aria-invalid:border-red-700",
    };
    return (
      <div key={f.key} className={f.options || f.hint || f.key === "months" ? "col-span-full min-w-0" : "min-w-0"}>
        <label className="mb-1.5 block text-sm font-semibold text-slate-800" htmlFor={id}>{f.label}</label>
        {f.options ? (
          <select {...common} onChange={e => change(f.key, e.target.value)}>
            {f.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        ) : (
          <div className="relative">
            <input {...common} type="number" autoComplete="off" inputMode={f.integer ? "numeric" : "decimal"}
              min={f.min ?? 0} max={f.max ?? 1_000_000} step={f.integer ? 1 : "any"}
              style={f.unit ? { paddingRight: "4rem" } : undefined}
              onChange={e => change(f.key, e.target.value)} />
            {f.unit && <span className="pointer-events-none absolute right-6 top-1/2 -translate-y-1/2 text-sm text-slate-600">{f.unit}</span>}
          </div>
        )}
        {(errors[f.key] || f.hint) && <p id={id + "-hint"} className={"mt-1.5 text-sm " + (errors[f.key] ? "text-red-800" : "text-slate-600")}>{errors[f.key] || f.hint}</p>}
      </div>
    );
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.06fr_1fr]">
      <section id="inputs" className="min-w-0 scroll-mt-20 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7" aria-label="Calculator inputs">
        <div className="sticky top-16 z-10 -mx-5 -mt-5 mb-3 rounded-t-2xl bg-[#102446] px-5 py-3 text-white sm:-mx-7 sm:-mt-7 sm:px-7 lg:hidden">
          {result ? <a href="#estimate" className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <span className="min-w-0 text-sm text-blue-100">{result.label}
              <strong className="block text-lg text-[#91f3cf] tabular-nums [overflow-wrap:anywhere]">{result.value}</strong>
            </span>
            <span className="text-sm font-semibold underline underline-offset-4">Breakdown</span>
          </a> : <p className="text-sm">{error}</p>}
        </div>
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold tracking-tight">Your inputs</h2>
          <button onClick={reset} className="flex min-h-10 cursor-pointer items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline"><RotateCcw size={15}/>Reset</button>
        </div>
        <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">{fields.filter(f => !f.advanced).map(input)}</div>
        {advanced.length > 0 && (
          <details ref={more} className="group mt-5 border-t border-slate-200 pt-3" onToggle={e => {
            if (!e.currentTarget.open && advanced.some(f => errors[f.key])) e.currentTarget.open = true;
          }}>
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 font-semibold text-blue-700">
              {advancedLabels[slug] || "Advanced settings"}<ChevronDown size={18} className="shrink-0 group-open:rotate-180"/>
            </summary>
            <div className="mt-3 grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">{advanced.map(input)}</div>
          </details>
        )}
        <noscript>The example below uses the initial inputs. Enable JavaScript to change the estimate.</noscript>
      </section>
      <section id="estimate" className="min-w-0 scroll-mt-20 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_26px_rgba(15,35,74,.06)] lg:sticky lg:top-28" aria-label="Cost estimate">
        <div className="bg-[#102446] p-6 text-white sm:p-7" aria-live="polite" aria-atomic="true">
          {result ? <>
            <h2 className="font-medium text-blue-100">{result.label}</h2>
            <div className="mt-2 text-[clamp(1.8rem,4vw,3rem)] leading-tight font-semibold tracking-tight text-[#91f3cf] tabular-nums [overflow-wrap:anywhere]">{result.value}</div>
            <p className="mt-2 text-[.96rem] leading-relaxed text-slate-100">{result.note}</p>
          </> : <p className="font-medium">{error}</p>}
        </div>
        {result && <div className="px-5 pb-5 sm:px-7">
          {result.warning && <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-950">{result.warning}</p>}
          <dl className="divide-y divide-slate-200">
            {result.rows.map(row => (
              <div key={row.label} className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 py-3.5">
                <dt className="font-medium">{row.url ?
                  <a className="inline-flex items-center gap-1 text-blue-700 hover:underline" target="_blank" rel="noopener noreferrer" href={row.url} onClick={()=>track("calculator_pricing", {slug, provider:new URL(row.url!).hostname})}>{row.label}<ExternalLink size={14}/></a>
                  : row.label}</dt>
                <dd className="font-semibold tabular-nums [overflow-wrap:anywhere]">{row.value}</dd>
                {row.detail && <dd className="w-full text-sm text-slate-600">{row.detail}</dd>}
              </div>
            ))}
          </dl>
          {action && outbound && <>
            <a className="mt-3 flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#1748dd] px-4 py-3 text-center font-semibold text-white hover:bg-blue-800"
              href={outbound.href} target="_blank" rel={outbound.sponsored ? "sponsored nofollow noopener noreferrer" : "noopener noreferrer"}
              onClick={()=>track("calculator_provider", { slug, provider: new URL(action.url).hostname, sponsored: outbound.sponsored })}>
              {action.name}<ExternalLink size={16} />
            </a>
            {outbound.sponsored && <p className="mt-2 text-sm text-slate-600">Xavkit may earn a commission if you buy through this link.</p>}
          </>}
          {invitation && <div className="mt-4 border-t border-slate-200 pt-4 text-sm leading-6">
            <p>Xavkit may earn a commission on a new subscription through this link.</p>
            <a href={invitation} target="_blank" rel="sponsored nofollow noopener noreferrer"
              className="font-semibold text-blue-700 underline" onClick={() => track("affiliate_visit", { slug, provider: "higgsfield.ai" })}>
              Visit Higgsfield
            </a>
          </div>}
          <div className="mt-3 flex flex-wrap justify-center gap-x-6 text-sm font-semibold text-slate-700">
            <button onClick={share} className="flex min-h-11 cursor-pointer items-center gap-1.5 hover:text-blue-700"><Link2 size={17}/>Copy estimate link</button>
            <button onClick={exportEstimate} className="flex min-h-11 cursor-pointer items-center gap-1.5 hover:text-blue-700"><Download size={16}/>Save CSV</button>
          </div>
          <a className="mb-1 block py-2 text-center text-sm font-semibold text-blue-700 lg:hidden" href="#inputs">Edit inputs</a>
          <p role="status" className="text-sm text-slate-600">{notice}</p>
          {manualLink && <input aria-label="Shareable estimate" className="mt-2 w-full rounded border p-2" readOnly value={manualLink} onFocus={e => e.target.select()}/>}
        </div>}
      </section>
    </div>
  );
}
