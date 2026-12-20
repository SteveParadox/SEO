"use client";

import { useState } from "react";
import { track } from "@vercel/analytics";
import { countText, fitsCounter, inputCostLink, textLimit } from "@/lib/token-counter";

const limit = textLimit.toLocaleString("en-US");

export function TokenCounter() {
  const [text, setText] = useState("");
  const [count, setCount] = useState<number>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const href = count && !error ? inputCostLink(count) : undefined;

  function change(next: string) {
    setCount(undefined);
    if (!fitsCounter(next)) {
      setError("That edit exceeds " + limit + " characters. The previous text is unchanged. Try a smaller section.");
      return;
    }
    setError("");
    setText(next);
  }

  async function measure() {
    setLoading(true);
    setError("");
    try {
      setCount(await countText(text));
      track("token_count");
    } catch {
      setCount(undefined);
      setError("The tokenizer couldn’t run. Try again or enter a token count from your API usage report below.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="token-counter" aria-label="Token calculator" className="mx-auto max-w-4xl scroll-mt-24 px-4 pt-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-950 sm:p-7">
        <label htmlFor="counter-text" className="block text-2xl font-semibold tracking-tight">Token calculator</label>
        <p id="counter-info" className="mt-2 mb-4 text-sm leading-6 text-slate-600">
          Paste a prompt or a piece of code. Your browser counts the text locally with <code>o200k_base</code>.
          Spaces and newlines count. Chat formatting and tool definitions can add tokens to an API bill.
        </p>
        <textarea id="counter-text" rows={5} autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false}
          className="block w-full resize-y rounded-lg border border-slate-300 p-3 text-base focus:outline-blue-700"
          placeholder="Paste up to 20,000 characters" aria-describedby="counter-info counter-length"
          readOnly={loading} value={text} onChange={e => change(e.target.value)} />
        <div className="mt-2 flex items-center justify-between text-sm text-slate-600">
          <span id="counter-length" className="tabular-nums">{Array.from(text).length.toLocaleString("en-US")} / {limit} characters</span>
          <button type="button" className="min-h-10 px-2 font-medium underline disabled:opacity-50"
            disabled={loading || (!text && !error)} onClick={() => change("")}>Clear</button>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="button" disabled={!text || loading} onClick={measure}
            className="min-h-11 rounded-lg bg-[#1748dd] px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
            {loading ? "Counting…" : "Count tokens"}
          </button>
          <div role="status" aria-atomic="true">
            {error && <p className="max-w-lg text-sm text-red-800">{error}</p>}
            {count !== undefined && <strong className="text-xl tabular-nums">{count.toLocaleString("en-US")} {count === 1 ? "token" : "tokens"}</strong>}
          </div>
        </div>
        {href && (
          <div className="mt-5 border-t border-slate-200 pt-4">
            <a href={href} onClick={() => track("token_cost_comparison")} className="font-semibold text-blue-700 underline underline-offset-2">Compare input costs for this count</a>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              The comparison uses one call and zero output tokens. It carries over the count and leaves your text here.
              Other encodings can give different totals.
            </p>
          </div>
        )}
        <noscript>Enable JavaScript to count tokens in your browser.</noscript>
      </div>
    </section>
  );
}
