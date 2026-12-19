"use client";

import { useState } from "react";
import { CopyButton } from "@/components/copy-button";

type Props = { template: string; tokens: string[]; goal: string };

function phrases(raw: string) {
  return Array.from(new Set(raw.split(/\r?\n/).map(line => line.trim().toLowerCase()).filter(Boolean)));
}

export function PromptWorkbench({ template, tokens, goal }: Props) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [required, setRequired] = useState("");
  const [excluded, setExcluded] = useState("");
  const [outputs, setOutputs] = useState(["", ""]);
  const prompt = template.replace(/\{[A-Z0-9_]+\}/g, key => values[key]?.trim() || key);
  const missing = tokens.filter(key => !values[key]?.trim());
  const include = phrases(required);
  const avoid = phrases(excluded);
  const conflicts = include.filter(term => avoid.some(banned => term.includes(banned)));
  const inputStyle = "mt-1 block w-full rounded-lg border bg-background p-3 text-sm text-foreground";

  function reset() {
    setValues({});
    setRequired("");
    setExcluded("");
    setOutputs(["", ""]);
  }

  return (
    <details className="mt-5 rounded-xl border p-4 text-sm">
      <summary className="cursor-pointer font-semibold">Customize this prompt and compare two answers</summary>
      <p className="mt-3 text-muted-foreground">
        Use sample data. Your edits stay in this page until you leave or reset it. No model runs here.
      </p>
      {tokens.map(key => (
        <label key={key} className="mt-3 block">
          {key.slice(1, -1).replaceAll("_", " ")}
          <textarea rows={2} className={inputStyle} value={values[key] ?? ""}
            onChange={event => setValues({ ...values, [key]: event.target.value })} />
        </label>
      ))}
      <label className="mt-3 block">Prompt preview
        <textarea className={inputStyle} rows={6} readOnly value={prompt} />
      </label>
      {missing.length ? (
        <p className="mt-2 break-words">Still to fill in: {missing.join(", ")}</p>
      ) : (
        <CopyButton text={prompt} label="Copy for trial" analyticsEvent="prompt_copy" className="mt-2" />
      )}
      <h3 className="mt-6 font-semibold">Set your checks before running the trial</h3>
      <p className="mt-2 whitespace-pre-wrap">{goal}</p>
      <p className="mt-2 text-muted-foreground">
        For a summary, require a name or date that must survive the rewrite. Exclude a common error or a phrase you want removed.
        Run the same prompt twice in your chosen tools, then paste the answers below.
      </p>
      <label className="mt-3 block">Required phrases, one per line
        <textarea className={inputStyle} rows={2} value={required} onChange={event => setRequired(event.target.value)} />
      </label>
      <label className="mt-3 block">Phrases to avoid, one per line
        <textarea className={inputStyle} rows={2} value={excluded} onChange={event => setExcluded(event.target.value)} />
      </label>
      {conflicts.length > 0 && <p role="alert" className="mt-2 break-words">These required phrases contain excluded text: {conflicts.join(", ")}</p>}
      <div className="mt-3 grid gap-4 lg:grid-cols-2">
        {outputs.map((answer, index) => {
          const normalized = answer.toLowerCase();
          const absent = include.filter(term => !normalized.includes(term));
          const found = avoid.filter(term => normalized.includes(term));
          const total = include.length + avoid.length;
          return (
            <div key={index} className="min-w-0">
              <label className="block">Answer {index ? "B" : "A"}
                <textarea className={inputStyle} rows={6} value={answer}
                  onChange={event => setOutputs(outputs.map((text, i) => i === index ? event.target.value : text))} />
              </label>
              {answer.trim() && (
                <div className="mt-2 break-words" aria-live="polite">
                  <p>{answer.trim().split(/\s+/).length} words</p>
                  {total > 0 && !conflicts.length && (
                    <>
                      <p>{total - absent.length - found.length} of {total} text checks passed</p>
                      {!!absent.length && <p>Missing: {absent.join(", ")}</p>}
                      {!!found.length && <p>Unwanted: {found.join(", ")}</p>}
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <p className="my-3 text-muted-foreground">
        Checks match text anywhere, ignoring case. A match inside a longer word counts. Verify meaning and accuracy against your source before choosing an answer.
      </p>
      <button type="button" className="underline underline-offset-4" onClick={reset}>Reset trial</button>
    </details>
  );
}
