"use client";
import { useState } from "react";
import type { EvaluationGuide } from "@/lib/evaluation-guides";
type Result = "pending"|"pass"|"fail";
export function EvaluationWorksheet({checks}:{checks:EvaluationGuide["checks"]}) {
 const [results,setResults]=useState<Record<number,Result>>({});
 const passed=checks.filter((_,i)=>results[i]==="pass").length;
 const failed=checks.filter((_,i)=>results[i]==="fail").length;
 return <div className="mt-5 rounded-xl border p-4">
  <h3 className="font-semibold">Your evaluation worksheet</h3>
  <p className="mt-2 text-sm text-muted-foreground">Test one candidate at a time. Record only completed checks. Results are held in this page session, not sent to a server.</p>
  <ul className="mt-4 space-y-4">{checks.map((check,i)=><li key={check.task} className="grid gap-2 border-b pb-4 sm:grid-cols-[1fr_auto]">
    <div><p className="font-medium">{check.task}</p><p className="mt-1 text-sm text-muted-foreground">Pass condition: {check.pass}</p></div>
    <label className="text-sm"><span className="sr-only">Result for {check.task}</span><select className="w-full rounded-md border bg-background p-2 sm:w-auto" value={results[i]??"pending"} onChange={e=>setResults(prev=>({...prev,[i]:e.target.value as Result}))}><option value="pending">Not tested</option><option value="pass">Pass</option><option value="fail">Fail</option></select></label>
  </li>)}</ul>
  <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p aria-live="polite" className="text-sm">{passed} passed · {failed} failed · {checks.length-passed-failed} not tested</p><button type="button" className="rounded-md border px-3 py-2 text-sm" onClick={()=>setResults({})}>Reset trial</button></div>
  <p className="mt-2 text-sm text-muted-foreground">Pass counts are not vendor ratings. Review failed requirements and measured costs before choosing.</p>
 </div>;
}
