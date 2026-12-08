"use client";
import {useState} from "react";
import {chunkCoverage,documents,queries,rank,type Method} from "@/lib/labs.mjs";
const names:Record<Method,string>={phrase:"Exact phrase",overlap:"Distinct term overlap",bm25:"BM25"};
export function RetrievalExplorer(){
 const [queryIndex,setQueryIndex]=useState(0);
 const [method,setMethod]=useState<Method>("bm25");
 const query=queries[queryIndex];
 const hits=rank(query.query,documents,method).slice(0,3);
 return <section className="space-y-4 rounded-2xl border p-5" aria-labelledby="explorer">
  <h2 id="explorer" className="text-xl font-semibold">Explore the ranked results</h2>
  <label className="block text-sm">Fixture query<select className="mt-1 block w-full rounded-lg border bg-background p-2" value={queryIndex} onChange={e=>setQueryIndex(Number(e.target.value))}>{queries.map((q,i)=><option key={i} value={i}>{q.query}</option>)}</select></label>
  <label className="block text-sm">Method<select className="mt-1 block w-full rounded-lg border bg-background p-2" value={method} onChange={e=>setMethod(e.target.value as Method)}>{Object.entries(names).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
  <p className="text-sm">Expected document: <strong>{query.expected}</strong></p>
  <ol className="space-y-2" aria-live="polite">{hits.map(h=><li key={h.id} className="rounded-lg border p-3"><strong>{h.id}</strong> · score {h.score.toFixed(3)}<p className="mt-1 text-sm text-muted-foreground">{documents.find(d=>d.id===h.id)?.text}</p></li>)}</ol>
  {!hits.length&&<p>No positive-scoring documents returned.</p>}
  <p className="text-sm text-muted-foreground">Scores are not probabilities and cannot be compared between methods. This explorer runs locally on the same fixed fixture; it does not call an AI model.</p>
 </section>;
}
export function ChunkExplorer(){
 const [size,setSize]=useState(64),[overlap,setOverlap]=useState(8),[span,setSpan]=useState(8);
 const result=chunkCoverage(512,size,Math.min(overlap,size-1),span);
 return <section className="space-y-4 rounded-2xl border p-5" aria-labelledby="chunk-explorer">
  <h2 id="chunk-explorer" className="text-xl font-semibold">Explore boundary coverage</h2>
  <label className="block text-sm">Window size: {size} words<input className="mt-2 block w-full" type="range" min="16" max="128" step="1" value={size} onChange={e=>{const value=Number(e.target.value);setSize(value);setOverlap(old=>Math.min(old,value-1));}}/></label>
  <label className="block text-sm">Overlap: {overlap} words<input className="mt-2 block w-full" type="range" min="0" max={size-1} step="1" value={overlap} onChange={e=>setOverlap(Number(e.target.value))}/></label>
  <label className="block text-sm">Answer span: {span} words<input className="mt-2 block w-full" type="range" min="1" max="64" step="1" value={span} onChange={e=>setSpan(Number(e.target.value))}/></label>
  <div className="grid grid-cols-2 gap-3" aria-live="polite">
    <div className="rounded-lg border p-3"><p className="text-sm">Span coverage</p><strong className="text-xl">{(100*result.covered/result.total).toFixed(1)}%</strong><p className="text-xs">{result.covered} of {result.total}</p></div>
    <div className="rounded-lg border p-3"><p className="text-sm">Windows</p><strong className="text-xl">{result.windows}</strong></div>
    <div className="rounded-lg border p-3"><p className="text-sm">Stored words</p><strong className="text-xl">{result.stored}</strong></div>
    <div className="rounded-lg border p-3"><p className="text-sm">Extra word copies</p><strong className="text-xl">{result.duplicate}</strong><p className="text-xs">{(100*result.duplicate/result.length).toFixed(1)}% overhead</p></div>
  </div>
  <button type="button" className="rounded-lg border px-4 py-2 text-sm" onClick={()=>{setSize(64);setOverlap(8);setSpan(8);}}>Reset experiment</button>
  <p className="text-sm text-muted-foreground">Fixed 512-word document, every possible answer position tested. Coverage measures whether one window contains the entire answer, not whether a retriever will find it.</p>
 </section>;
}
