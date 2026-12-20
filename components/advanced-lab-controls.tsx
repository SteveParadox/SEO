"use client";
import {useEffect,useRef,useState} from "react";
import {documents,queries} from "@/lib/labs.mjs";
import {tokenCost,modelMemory,hybridRank,evaluateEmbeddings,embeddingFixture,compressPrompt,compressionFixtures,codingTasks,codingScore,ragExperiment,latencySummary,type Method} from "@/lib/advanced-labs.mjs";
import type {AdvancedLabSlug} from "@/lib/advanced-lab-pages";
type Field={label:string;initial:number;min:number;max:number;step?:number;choices?:number[]};
const inputClass="mt-1 block w-full rounded-lg border bg-background p-2";
const buttonClass="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted";
const methodNames:Record<Method,string>={keyword:"BM25",dictionary:"Concept dictionary",hybrid:"Hybrid RRF"};
function NumberForm({fields,calculate}:{fields:Field[];calculate:(values:number[])=>{label:string;value:string}[]}){
 const [values,setValues]=useState(fields.map(f=>String(f.initial)));
 let result:{label:string;value:string}[]=[];let error="";
 try{if(values.some((v,i)=>!v.trim()||!Number.isFinite(Number(v))||Number(v)<fields[i].min||Number(v)>fields[i].max))throw Error("Enter valid values within the displayed limits.");result=calculate(values.map(Number));}catch(e){error=e instanceof Error?e.message:"Invalid input";}
 return <div className="space-y-4"><div className="grid gap-3 sm:grid-cols-2">{fields.map((f,i)=><label key={f.label} className="text-sm">{f.label}
 {f.choices?<select className={inputClass} value={values[i]} onChange={e=>setValues(old=>old.map((v,j)=>i===j?e.target.value:v))}>{f.choices.map(x=><option key={x}>{x}</option>)}</select>:<input className={inputClass} type="number" min={f.min} max={f.max} step={f.step??1} value={values[i]} onChange={e=>setValues(old=>old.map((v,j)=>i===j?e.target.value:v))}/>}</label>)}</div>
 {error?<p role="alert" className="text-sm">{error}</p>:<dl className="grid gap-3 sm:grid-cols-2" aria-live="polite">{result.map(r=><div key={r.label} className="rounded-lg border p-3"><dt className="text-sm text-muted-foreground">{r.label}</dt><dd className="text-xl font-semibold break-all">{r.value}</dd></div>)}</dl>}
 <button type="button" className={buttonClass} onClick={()=>setValues(fields.map(f=>String(f.initial)))}>Reset defaults</button></div>;
}
const usd=(n:number)=>"$"+(n>0&&n<1e-8?n.toExponential(3):n.toLocaleString("en-US",{maximumFractionDigits:8,minimumFractionDigits:2}));
const gib=(n:number)=>(n>0&&n<0.001?n.toExponential(3):n.toLocaleString("en-US",{maximumFractionDigits:3}))+" GiB";
function Cost(){return <NumberForm fields={[
 {label:"Input tokens per request (including cached)",initial:2000,min:0,max:1e8},{label:"Output tokens per request",initial:500,min:0,max:1e8},{label:"Cached input tokens per request",initial:0,min:0,max:1e8},{label:"Requests",initial:10000,min:0,max:1e9},{label:"Uncached input USD / million",initial:1,min:0,max:1e6,step:0.001},{label:"Output USD / million",initial:4,min:0,max:1e6,step:0.001},{label:"Cached input USD / million",initial:0.1,min:0,max:1e6,step:0.001}
 ]} calculate={v=>{const r=tokenCost(v[0],v[1],v[2],v[3],v[4],v[5],v[6]);return [{label:"Cost per request",value:usd(r.perRequest)},{label:"Total estimated token spend",value:usd(r.total)}];}}/>;}
function Memory(){return <NumberForm fields={[
 {label:"Parameters (billions)",initial:7,min:0.001,max:1000,step:0.001},{label:"Weight bits",initial:4,min:4,max:32,choices:[4,8,16,32]},{label:"Layers",initial:32,min:1,max:256},{label:"KV heads",initial:8,min:1,max:256},{label:"Head dimension",initial:128,min:1,max:1024},{label:"Context tokens per sequence",initial:4096,min:1,max:1e7},{label:"Concurrent sequences",initial:1,min:1,max:1024},{label:"KV cache bits",initial:16,min:4,max:32,choices:[4,8,16,32]},{label:"Additional overhead (%)",initial:20,min:0,max:100,step:0.1}
 ]} calculate={v=>{const r=modelMemory(v[0],v[1],v[2],v[3],v[4],v[5],v[6],v[7],v[8]);return [{label:"Packed weight memory",value:gib(r.weight)},{label:"Dense KV cache",value:gib(r.kv)},{label:"Assumed overhead",value:gib(r.overhead)},{label:"Estimated total (not peak VRAM)",value:gib(r.total)}];}}/>;}
function MethodPicker({value,onChange}:{value:Method;onChange:(v:Method)=>void}){return <label className="block text-sm">Retrieval method<select className={inputClass} value={value} onChange={e=>onChange(e.target.value as Method)}>{Object.entries(methodNames).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>;}
function Hybrid(){const [method,setMethod]=useState<Method>("hybrid"),[queryIndex,setQueryIndex]=useState(0);const q=queries[queryIndex],hits=hybridRank(q.query,method).slice(0,3);
 return <div className="space-y-3"><MethodPicker value={method} onChange={setMethod}/><label className="block text-sm">Fixture query<select className={inputClass} value={queryIndex} onChange={e=>setQueryIndex(Number(e.target.value))}>{queries.map((x,i)=><option key={x.query} value={i}>{x.query}</option>)}</select></label><p className="text-sm">Expected: {q.expected}</p><ol className="space-y-2" aria-live="polite">{hits.map(x=><li key={x.id} className="rounded-lg border p-3 text-sm"><strong>{x.id}</strong> · {x.score.toFixed(4)}<p>{documents.find(d=>d.id===x.id)?.text}</p></li>)}</ol>{!hits.length&&<p>No positive scores.</p>}<p className="text-sm text-muted-foreground">Scores have different units across methods.</p></div>;}
function Embeddings(){
 const [text,setText]=useState(""),[runs,setRuns]=useState<ReturnType<typeof evaluateEmbeddings>[]>([]),[error,setError]=useState("");
 const fixture=embeddingFixture();
 const template=JSON.stringify({fixtureVersion:fixture.fixtureVersion,model:"",documents:fixture.documents.map(d=>({...d,vector:[]})),queries:fixture.queries.map(q=>({...q,vector:[]}))},null,2);
 function evaluate(){try{if(text.length>5_000_000)throw Error("JSON exceeds 5 million characters");if(runs.length>=5)throw Error("Clear previous runs before adding another.");const r=evaluateEmbeddings(JSON.parse(text));setRuns(old=>[...old,r]);setError("");}catch(e){setError(e instanceof Error?e.message:"Invalid input");}}
 return <div className="space-y-3"><details><summary className="cursor-pointer font-medium">Fixture and JSON template (fill every vector)</summary><a className="underline text-sm" href="/fixtures/xavkit-engineering-v1.json" download>Download original fixture JSON</a><textarea className={inputClass+" h-48 font-mono text-xs"} aria-label="Embedding JSON template" readOnly value={template}/></details><label className="block text-sm">Paste model vectors as JSON<textarea className={inputClass+" h-40 font-mono text-xs"} maxLength={5_000_000} value={text} onChange={e=>setText(e.target.value)} placeholder="Paste completed JSON template"/></label><div className="flex flex-wrap gap-2"><button className={buttonClass} type="button" onClick={evaluate}>Evaluate vectors</button><button type="button" className={buttonClass} onClick={()=>{setRuns([]);setError("");}}>Clear results</button></div>{error&&<p role="alert">{error}</p>}
 <div aria-live="polite" className="space-y-3">{runs.map((r,i)=><div key={i} className="rounded-lg border p-3"><h3 className="font-semibold break-words">{r.model} ({r.dimension} dimensions)</h3><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th>Method</th><th>Top 1</th><th>Top 3</th><th>MRR@5</th></tr></thead><tbody>{[{label:"Imported vector",result:r},{label:"BM25",result:r.keyword},{label:"Hybrid RRF",result:r.hybrid}].map(x=><tr key={x.label} className="border-b"><td className="p-2">{x.label}</td><td>{x.result.top1}/{x.result.total}</td><td>{x.result.top3}/{x.result.total}</td><td>{x.result.mrr.toFixed(3)}</td></tr>)}</tbody></table></div><details><summary>Per-query expected-document ranks</summary><ul className="text-sm">{r.cases.map((c,j)=><li key={c.query}>{c.query}: vector {c.rank||"not found"}, BM25 {r.keyword.cases[j].rank||"not found"}, hybrid {r.hybrid.cases[j].rank||"not found"}</li>)}</ul></details></div>)}</div><p className="text-sm text-muted-foreground">Every method returns at most five results. Scores and model identity are user-supplied; fixture matching does not verify vector provenance. The evaluator itself does not upload your JSON. The site may load separate analytics or advertising scripts; do not paste sensitive text, credentials or proprietary vectors.</p></div>;
}
function Compression(){const [text,setText]=useState(compressionFixtures[0].text),[checks,setChecks]=useState(compressionFixtures[0].required.join("\n"));let r:ReturnType<typeof compressPrompt>|undefined,error="";try{r=compressPrompt(text,checks.split(/\r?\n/).filter(Boolean));}catch(e){error=e instanceof Error?e.message:"Invalid input";}
 return <div className="space-y-3"><label className="block text-sm">Original prompt<textarea className={inputClass+" h-40 font-mono"} maxLength={20000} value={text} onChange={e=>setText(e.target.value)}/></label><label className="block text-sm">Required literal strings, one per line<textarea className={inputClass+" h-24"} maxLength={20000} value={checks} onChange={e=>setChecks(e.target.value)}/></label>{error&&<p role="alert">{error}</p>}{r&&<><p aria-live="polite">{r.before} → {r.after} UTF-8 bytes ({r.before?((r.before-r.after)*100/r.before).toFixed(2):"0"}% reduction). {r.skipped?"Skipped: "+r.reason+".":""}</p><label className="block text-sm">Transformed text<textarea className={inputClass+" h-40 font-mono"} readOnly value={r.compressed}/></label><ul className="space-y-1 text-sm">{r.checks.map((c,i)=><li key={i}>{c.text}: {!c.before?"Missing in original":c.after?"Retained":"Lost"}</li>)}</ul></>}</div>;}
function Coding(){const [model,setModel]=useState(""),[rows,setRows]=useState(()=>codingTasks.map(t=>({id:t.id,passes:t.checks.map(()=>""),seconds:"",cost:""})));const [error,setError]=useState("");const [results,setResults]=useState<{model:string;passed:number;total:number;seconds:number;cost:number}[]>([]);
 function add(){try{if(!model.trim())throw Error("Enter assistant/model version.");if(results.length>=5)throw Error("Clear results to add more runs.");if(rows.some(r=>r.passes.some(p=>p!=="pass"&&p!=="fail")||!r.seconds.trim()||!r.cost.trim()))throw Error("Record each check, time and cost; use zero only if measured.");const score=codingScore(rows.map(r=>({id:r.id,passes:r.passes.map(p=>p==="pass"),seconds:Number(r.seconds),cost:Number(r.cost)})));setResults(old=>[...old,{model:model.trim(),...score}]);setRows(codingTasks.map(t=>({id:t.id,passes:t.checks.map(()=>""),seconds:"",cost:""})));setModel("");setError("");}catch(e){setError(e instanceof Error?e.message:"Invalid run");}}
 return <div className="space-y-4"><label className="block text-sm">Assistant / model version<input className={inputClass} maxLength={120} value={model} onChange={e=>setModel(e.target.value)}/></label>{codingTasks.map((t,i)=><fieldset key={t.id} className="space-y-2 rounded-lg border p-3"><legend className="px-1 font-semibold">{t.title}</legend><p className="text-sm">{t.spec}</p>{t.checks.map((c,j)=><label key={c} className="flex items-center justify-between gap-3 text-sm">{c}<select className="rounded border bg-background p-2" value={rows[i].passes[j]} onChange={e=>setRows(old=>old.map((r,k)=>k===i?{...r,passes:r.passes.map((v,l)=>l===j?e.target.value:v)}:r))}><option value="">Not tested</option><option value="pass">Pass</option><option value="fail">Fail</option></select></label>)}<div className="grid gap-2 sm:grid-cols-2">{(["seconds","cost"] as const).map(k=><label key={k} className="text-sm">{k==="seconds"?"Elapsed seconds":"Measured USD"}<input className={inputClass} type="number" min="0" step="any" value={rows[i][k]} onChange={e=>setRows(old=>old.map((r,j)=>i===j?{...r,[k]:e.target.value}:r))}/></label>)}</div></fieldset>)}<div className="flex flex-wrap gap-2"><button className={buttonClass} type="button" onClick={add}>Record completed run</button><button className={buttonClass} type="button" onClick={()=>{setRows(codingTasks.map(t=>({id:t.id,passes:t.checks.map(()=>""),seconds:"",cost:""})));setModel("");setError("");}}>Reset worksheet</button><button className={buttonClass} type="button" onClick={()=>setResults([])}>Clear results</button></div>{error&&<p role="alert">{error}</p>}<div aria-live="polite">{results.map((r,i)=><p key={i} className="rounded border p-3 break-words">{r.model}: {r.passed}/{r.total} checks · {r.seconds}s · {usd(r.cost)}</p>)}</div><p className="text-sm text-muted-foreground">User-reported results, not verified vendor scores. No submitted code runs in this page.</p></div>;
}
function Rag(){const [method,setMethod]=useState<Method>("hybrid"),[k,setK]=useState(3),[timing,setTiming]=useState<{method:Method;p50:number;p95:number;count:number}|null>(null);
 const [busy,setBusy]=useState(false),[error,setError]=useState("");
 const generation=useRef(0),active=useRef(false);
 useEffect(() => {
  const invalidateTrial = () => {
   active.current = false;
   generation.current++;
  };
  const cancelOnHide = () => {
   if (active.current && document.visibilityState !== "visible") {
    invalidateTrial();
    setBusy(false);
    setTiming(null);
    setError("Trial interrupted: keep the tab visible and run it again.");
   }
  };
  document.addEventListener("visibilitychange", cancelOnHide);
  return () => {
   invalidateTrial();
   document.removeEventListener("visibilitychange", cancelOnHide);
  };
 }, []);
 const r=ragExperiment(method,k);
 function cancel(){active.current=false;generation.current++;setBusy(false);setTiming(null);setError("");}
 async function measure(){
  const run=++generation.current;active.current=true;setBusy(true);setTiming(null);setError("");
  const yieldToBrowser=()=>new Promise<void>(resolve=>setTimeout(resolve,0));
  const batch=()=>{for(const q of queries)hybridRank(q.query,method);};
  try{
   const samples:number[]=[];
   for(let i=-3;i<40;i++){
    await yieldToBrowser();
    if(run!==generation.current)return;
    if(document.visibilityState!=="visible")throw Error("Keep the tab visible during the latency trial.");
    const start=performance.now();batch();
    if(i>=0)samples.push((performance.now()-start)/queries.length);
   }
   if(run===generation.current)setTiming({method,...latencySummary(samples)});
  }catch(e){if(run===generation.current)setError(e instanceof Error?e.message:"Timing failed");}
  finally{if(run===generation.current){active.current=false;setBusy(false);}}
 }
 return <div className="space-y-3"><MethodPicker value={method} onChange={v=>{cancel();setMethod(v);}}/><label className="block text-sm">Top k: {k}<input type="range" className="block w-full" min="1" max="12" value={k} onChange={e=>setK(Number(e.target.value))}/></label><p className="text-xl font-semibold" aria-live="polite">{r.covered}/{r.total} evidence documents ({(100*r.covered/r.total).toFixed(1)}%)</p><button className={buttonClass+" disabled:opacity-50"} type="button" disabled={busy} onClick={measure}>{busy?"Measuring…":"Run local latency trial"}</button>{busy&&<button className={buttonClass} type="button" onClick={cancel}>Cancel trial</button>}{error&&<p role="alert">{error}</p>}{timing&&<p aria-live="polite">{methodNames[timing.method]}: median {timing.p50.toFixed(4)} ms/query · p95 {timing.p95.toFixed(4)} ms/query ({timing.count} batch averages). Full ranking timed, independent of k.</p>}<details><summary>Evidence per query</summary><ul className="text-sm space-y-1">{r.cases.map(c=><li key={c.query}>{c.query}: {c.rank?"found":"missing"} · {c.top.join(", ")||"none"}</li>)}</ul></details></div>;
}
export function AdvancedLabControls({slug}:{slug:AdvancedLabSlug}){switch(slug){case "llm-cost-calculator":return <Cost/>;case "model-memory-calculator":return <Memory/>;case "hybrid-retrieval":return <Hybrid/>;case "embedding-evaluation":return <Embeddings/>;case "prompt-compression":return <Compression/>;case "coding-assistant-benchmark":return <Coding/>;case "rag-retrieval-latency":return <Rag/>;}}
