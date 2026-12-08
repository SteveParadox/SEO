"use client";
import { useState } from "react";
import type { EvaluationGuide } from "@/lib/evaluation-guides";
type Result = "pending"|"pass"|"fail";
type CandidateResults = Record<string, Record<number,Result>>;
export function EvaluationWorksheet({checks,choices}:{checks:EvaluationGuide["checks"];choices:EvaluationGuide["choices"]}) {
 const [candidate,setCandidate]=useState(choices[0]?.name ?? "");
 const [allResults,setAllResults]=useState<CandidateResults>({});
 const results=allResults[candidate]??{};
 const passed=checks.filter((_,i)=>results[i]==="pass").length;
 const failed=checks.filter((_,i)=>results[i]==="fail").length;
 return <div className="mt-5 rounded-xl border p-4">
  <h3 className="font-semibold">Your evaluation worksheet</h3>
  <p className="mt-2 text-sm text-muted-foreground">Record completed checks separately for each candidate. Results stay in this page session and disappear when you reload; they are not sent to a server.</p>
  <label className="mt-4 block text-sm font-medium">Candidate under test
   <select className="mt-2 block w-full rounded-md border bg-background p-2" value={candidate} onChange={e=>setCandidate(e.target.value)}>
    {choices.map(choice=><option key={choice.name} value={choice.name}>{choice.name}</option>)}
   </select>
  </label>
  <ul className="mt-4 space-y-4">{checks.map((check,i)=><li key={check.task} className="grid gap-2 border-b pb-4 sm:grid-cols-[1fr_auto]">
    <div><p className="font-medium">{check.task}</p><p className="mt-1 text-sm text-muted-foreground">Pass condition: {check.pass}</p></div>
    <label className="text-sm"><span className="sr-only">Result for {candidate}: {check.task}</span><select className="w-full rounded-md border bg-background p-2 sm:w-auto" value={results[i]??"pending"} onChange={e=>{const value=e.target.value;if(value==="pending"||value==="pass"||value==="fail")setAllResults(prev=>({...prev,[candidate]:{...prev[candidate],[i]:value}}));}}><option value="pending">Not tested</option><option value="pass">Pass</option><option value="fail">Fail</option></select></label>
  </li>)}</ul>
  <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p aria-live="polite" className="text-sm">{candidate}: {passed} passed · {failed} failed · {checks.length-passed-failed} not tested</p><button type="button" className="rounded-md border px-3 py-2 text-sm" onClick={()=>setAllResults(prev=>({...prev,[candidate]:{}}))}>Reset this candidate</button></div>
  <p className="mt-2 text-sm text-muted-foreground">Pass counts are not vendor ratings. Review failed requirements and measured costs before choosing.</p>
 </div>;
}
