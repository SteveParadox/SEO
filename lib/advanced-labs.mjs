import {documents,queries,rank} from "./labs.mjs";
function bounded(n,min,max,integer=false){
 if(typeof n!=="number"||!Number.isFinite(n)||n<min||n>max||(integer&&!Number.isSafeInteger(n)))throw Error("Value outside supported range");
 return n;
}
export function tokenCost(input,output,cached,requests,inputRate,outputRate,cachedRate){
 for(const n of [input,output,cached])bounded(n,0,1e8,true);
 bounded(requests,0,1e9,true);for(const n of [inputRate,outputRate,cachedRate])bounded(n,0,1e6);
 if(cached>input)throw Error("Cached tokens cannot exceed input tokens");
 const perRequest=((input-cached)*inputRate+cached*cachedRate+output*outputRate)/1e6;
 return {perRequest,total:perRequest*requests};
}
export function modelMemory(parametersBillions,bits,layers,kvHeads,headDim,context,batch,cacheBits,overheadPercent){
 bounded(parametersBillions,0.001,1000);if(![4,8,16,32].includes(bits)||![4,8,16,32].includes(cacheBits))throw Error("Unsupported precision");
 for(const [n,max] of [[layers,256],[kvHeads,256],[headDim,1024],[context,1e7],[batch,1024]])bounded(n,1,max,true);
 bounded(overheadPercent,0,100);
 const weight=parametersBillions*1e9*bits/8/2**30;
 const kv=2*layers*kvHeads*headDim*context*batch*cacheBits/8/2**30;
 return {weight,kv,overhead:(weight+kv)*overheadPercent/100,total:(weight+kv)*(1+overheadPercent/100)};
}
// Transparent lexical dictionary baseline; NOT a learned embedding model.
export const concepts=[
 ["token","tokens","credential","credentials","expiry","expired","renew","refresh","access","auth"],
 ["queue","worker","workers","acknowledge","unacknowledged","visibility","jobs"],
 ["retry","retried","backoff","jitter","transient","failures"],
 ["rate","limiting","bucket","burst","bursts","bound"],
 ["cache","cached","stale","invalidation","outdated","ttl"],
 ["index","keyword","search","retrieval","inverted"],
 ["chunk","chunking","windows","overlap","overlapping","boundaries","passages"],
 ["trace","tracing","spans","distributed","identifiers"],
 ["transaction","atomic","commit","rollback","sql"],
 ["tls","certificate","verification","trust","encrypted","identity"],
 ["embedding","embeddings","vector","vectors","similarity","numeric"],
 ["idempotency","duplicate","double","submission","writes","repeats"]
];
const words=text=>text.toLowerCase().match(/[a-z0-9]+/g)??[];
export function dictionaryVector(text){const terms=new Set(words(text));return concepts.map(group=>group.reduce((s,w)=>s+Number(terms.has(w)),0));}
// Reject holes as well as explicit invalid elements. Normalize by the
// largest absolute coordinate first to avoid underflow for subnormal vectors.
function validateVector(v){
 if(!Array.isArray(v)||!v.length||v.length>4096)throw Error("Invalid vector");
 for(let i=0;i<v.length;i++)if(!Object.hasOwn(v,i)||typeof v[i]!=="number"||!Number.isFinite(v[i])||Math.abs(v[i])>1e100)throw Error("Invalid vector");
}
function unit(v){
 validateVector(v);
 const scale=Math.max(...v.map(Math.abs));
 if(!scale)return null;
 const scaled=v.map(x=>x/scale);
 const length=Math.hypot(...scaled);
 return scaled.map(x=>x/length);
}
export function cosine(a,b){
 const ua=unit(a),ub=unit(b);
 if(a.length!==b.length)throw Error("Mismatched vector dimensions");
 if(!ua||!ub)return 0;
 // Preserve ordinary floating-point evaluation for the committed synthetic fixture.
 const na=Math.hypot(...a),nb=Math.hypot(...b);
 const left=na>=Number.MIN_VALUE*2**52?a.map(x=>x/na):ua;
 const right=nb>=Number.MIN_VALUE*2**52?b.map(x=>x/nb):ub;
 return Math.max(-1,Math.min(1,left.reduce((s,x,i)=>s+x*right[i],0)));
}
const order=(a,b)=>b.score-a.score||(a.id<b.id?-1:a.id>b.id?1:0);
export function vectorRank(queryVector,entries){
 validateVector(queryVector);
 if(!Array.isArray(entries)||entries.length>1000)throw Error("Invalid entries");
 const seen=new Set();
 return Array.from(entries,d=>{
  if(!d||typeof d.id!=="string"||!d.id.trim()||seen.has(d.id))throw Error("Invalid or duplicate vector ID");
  seen.add(d.id);
  return {id:d.id,score:cosine(queryVector,d.vector)};
 }).sort(order);
}
export function fuse(lists,k=60){
 bounded(k,1,1000,true);const scores=new Map();
 if(!Array.isArray(lists)||lists.length>20)throw Error("Invalid ranked lists");
 for(const list of lists){
  if(!Array.isArray(list)||list.length>1000)throw Error("Invalid ranked list");
  const seen=new Set();
  for(const [i,item] of list.entries()){
   if(!item||typeof item.id!=="string"||!item.id.trim()||seen.has(item.id))throw Error("Invalid or duplicate ranked ID");
   seen.add(item.id);scores.set(item.id,(scores.get(item.id)??0)+1/(k+i+1));
  }
 }
 return Array.from(scores,([id,score])=>({id,score})).sort(order);
}
export function hybridRank(query,method){
 if(!["keyword","dictionary","hybrid"].includes(method))throw Error("Unknown retrieval method");
 if(typeof query!=="string"||query.length>2000)throw Error("Invalid query");
 if(method==="keyword")return rank(query,documents,"bm25");
 const vector=vectorRank(dictionaryVector(query),documents.map(d=>({id:d.id,vector:dictionaryVector(d.text)}))).filter(d=>d.score>0);
 return method==="dictionary"?vector:fuse([rank(query,documents,"bm25"),vector]);
}
export function metrics(cases){
 if(!Array.isArray(cases)||!cases.length||cases.length>1000||!Array.from(cases).every(c=>c&&Number.isSafeInteger(c.rank)&&c.rank>=0))throw Error("Invalid ranks");
 return {total:cases.length,top1:cases.filter(c=>c.rank===1).length,top3:cases.filter(c=>c.rank>0&&c.rank<=3).length,mrr:cases.reduce((s,c)=>s+(c.rank?1/c.rank:0),0)/cases.length};
}
export function hybridExperiment(){
 return ["keyword","dictionary","hybrid"].map(method=>{
 const cases=queries.map(q=>{const hits=hybridRank(q.query,method);return {...q,rank:hits.findIndex(x=>x.id===q.expected)+1,top3:hits.slice(0,3).map(x=>x.id)};});
 return {method,...metrics(cases),cases};
 });
}
// Stable fixture version and exact inputs prevent accidental cross-fixture comparisons.
// They cannot prove that the submitted vectors were actually generated by the named model.
export const EMBEDDING_FIXTURE_VERSION="xavkit-engineering-v1";
export function embeddingFixture(){
 return {fixtureVersion:EMBEDDING_FIXTURE_VERSION,documents:documents.map(d=>({...d})),queries:queries.map(({query})=>({query}))};
}
// Exact same fixture and labels for each imported model. No network calls.
export function evaluateEmbeddings(payload){
 if(!payload||payload.fixtureVersion!==EMBEDDING_FIXTURE_VERSION||typeof payload.model!=="string"||!payload.model.trim()||payload.model.length>120||!Array.isArray(payload.documents)||!Array.isArray(payload.queries)||payload.documents.length!==documents.length||payload.queries.length!==queries.length)throw Error("Use the supplied fixture format");
 const dimension=payload.documents[0]?.vector?.length;
 if(!Number.isSafeInteger(dimension)||dimension<1||dimension>4096)throw Error("Invalid dimension");
 function valid(v){validateVector(v);if(v.length!==dimension||!unit(v))throw Error("Invalid dimension or zero vector");}
 const byId=new Map();
 for(const d of payload.documents){if(!d||!documents.some(x=>x.id===d.id&&x.text===d.text)||byId.has(d.id))throw Error("Unknown, altered or duplicate fixture document");valid(d.vector);byId.set(d.id,d.vector);}
 const byQuery=new Map();
 for(const q of payload.queries){if(!q||!queries.some(x=>x.query===q.query)||byQuery.has(q.query))throw Error("Unknown or duplicate query");valid(q.vector);byQuery.set(q.query,q.vector);}
 const entries=documents.map(d=>({id:d.id,vector:byId.get(d.id)}));
 // An entirely collapsed document representation can only rank by the arbitrary
 // tie-breaker, so reject it instead of presenting artificial retrieval accuracy.
 const first=entries[0].vector;
 if(entries.every(d=>d.vector.every((x,i)=>x===first[i])))throw Error("All document vectors are identical; retrieval cannot distinguish documents");
 const evaluations=queries.map(q=>{
  // All reported methods share a depth of five. Missing beyond depth is
  // zero for MRR@5, including fusion's final output.
  const vector=vectorRank(byQuery.get(q.query),entries).slice(0,5);
  const keyword=rank(q.query,documents,"bm25").slice(0,5);
  const hybrid=fuse([keyword,vector]).slice(0,5);
  const summarize=hits=>({...q,rank:hits.findIndex(x=>x.id===q.expected)+1,top3:hits.slice(0,3).map(x=>x.id)});
  return {vector:summarize(vector),keyword:summarize(keyword),hybrid:summarize(hybrid)};
 });
 const cases=evaluations.map(e=>e.vector);
 const keywordCases=evaluations.map(e=>e.keyword),hybridCases=evaluations.map(e=>e.hybrid);
 return {model:payload.model.trim(),dimension,depth:5,...metrics(cases),cases,keyword:{...metrics(keywordCases),cases:keywordCases},hybrid:{...metrics(hybridCases),cases:hybridCases}};
}
export const compressionFixtures=[
 {text:"Task: Return JSON.\n\nRules: Use only supplied facts.  Do not invent citations.\n\nOutput: {\"answer\":\"...\"}",required:["Return JSON","Use only supplied facts","Do not invent citations","{\"answer\":\"...\"}"]},
 {text:"Task: Fix the bug.\n\nConstraints:  Do not change public API.\nTest: Run regression tests.\n\nOutput: patch and test results.",required:["Fix the bug","Do not change public API","Run regression tests","patch and test results"]},
 {text:"Task: Extract invoices.\n\nRule: Preserve exact dates.  If missing, output null.\n\nFormat: CSV.",required:["Extract invoices","Preserve exact dates","If missing, output null","Format: CSV"]}
];
// UTF-8 bytes, including replacement of unpaired UTF-16 surrogates.
function bytes(text){let size=0;for(const ch of text){const n=ch.codePointAt(0);size+=n<=127?1:n<=2047?2:n<=65535?3:4;}return size;}
export function compressPrompt(text,required=[]){
 if(typeof text!=="string"||text.length>20000||!Array.isArray(required)||required.length>100||!Array.from(required).every(s=>typeof s==="string"&&s.length>0&&s.length<=1000))throw Error("Invalid prompt or checks");
 // Conservatively refuse fenced/indented code, markup and quoted multiline
 // payloads rather than pretend blank lines are always semantically irrelevant.
 const risky=/(^|\n)(?:[ \t]{4}|[ \t]*\t|[ \t]*\x60{3,}|[ \t]*~{3,})|"""|'''|<[^>]+>|\x60|\r(?!\n)/.test(text);
 const candidate=risky?text:text.replace(/(\r?\n)(?:[ \t]*\r?\n)+/g,"$1");
 const lost=required.some(s=>text.includes(s)&&!candidate.includes(s));
 const skipped=risky||lost;
 const compressed=skipped?text:candidate;
 return {compressed,before:bytes(text),after:bytes(compressed),skipped,checks:required.map(s=>({text:s,before:text.includes(s),after:compressed.includes(s)})),...(skipped?{reason:lost?"Required literal would be changed":"Potentially whitespace-sensitive input"}:{})};
}
export const codingTasks=[
 {id:"boundary",title:"Inclusive range validation",spec:"Implement accepts(n,min,max) for finite numbers and inclusive bounds. Return false outside the bounds; return false or throw for invalid input. Reject reversed bounds and non-number input.",checks:["Accepts both endpoints","Rejects outside values","Rejects NaN and Infinity","Rejects reversed bounds","Rejects numeric strings"]},
 {id:"dedupe",title:"Stable deduplication",spec:"Implement uniqueIds(ids) for an array of strings, preserving first occurrence without mutation; throw for non-arrays, holes and non-string elements.",checks:["Preserves first occurrence order","Handles empty array","Handles repeated empty strings","Does not mutate input","Rejects non-string elements"]},
 {id:"retry",title:"Bounded retry delay",spec:"Implement delay(attempt,base,cap) returning min(cap,base*2^attempt) for finite nonnegative integer attempts and positive finite base/cap. Throw for invalid arguments, avoid overflow before applying the cap, and support subnormal base values.",checks:["Correct initial delay","Exponential growth","Caps large attempts","Rejects invalid arguments","Never returns Infinity"]}
];
export function codingScore(rows){
 if(!Array.isArray(rows)||rows.length!==codingTasks.length)throw Error("Complete all three task records");
 const seen=new Set();let passed=0,total=0,seconds=0,cost=0;
 for(const row of rows){if(!row)throw Error("Invalid task");const task=codingTasks.find(x=>x.id===row.id);if(!task||seen.has(row.id)||!Array.isArray(row.passes)||row.passes.length!==task.checks.length||!Array.from(row.passes).every(x=>typeof x==="boolean"))throw Error("Invalid or duplicate task");
 seen.add(row.id);passed+=row.passes.filter(Boolean).length;total+=task.checks.length;seconds+=bounded(row.seconds,0,86400);cost+=bounded(row.cost,0,1e6);}
 return {passed,total,seconds,cost};
}
export function latencySummary(samples){
 if(!Array.isArray(samples)||!samples.length||samples.length>1000||!Array.from(samples).every(n=>typeof n==="number"&&Number.isFinite(n)&&n>=0))throw Error("Invalid latency samples");
 const sorted=[...samples].sort((a,b)=>a-b),mid=Math.floor(sorted.length/2);
 // Conventional median for even samples; p95 uses the nearest-rank rule.
 // The difference form avoids overflow for very large finite samples.
 const p50=sorted.length%2?sorted[mid]:sorted[mid-1]+(sorted[mid]-sorted[mid-1])/2;
 return {count:sorted.length,p50,p95:sorted[Math.ceil(.95*sorted.length)-1],max:sorted[sorted.length-1]};
}
export function ragExperiment(method,k){
 bounded(k,1,12,true);
 const cases=queries.map(q=>{const hits=hybridRank(q.query,method).slice(0,k);const rank=hits.findIndex(x=>x.id===q.expected)+1;return {...q,rank,top:hits.map(x=>x.id)};});
 return {method,k,...metrics(cases),covered:cases.filter(c=>c.rank>0).length,cases};
}
export function advancedResults(){return {hybrid:hybridExperiment(),compression:compressionFixtures.map(x=>compressPrompt(x.text,x.required)),rag:["keyword","dictionary","hybrid"].flatMap(method=>[1,3,5].map(k=>ragExperiment(method,k)))};}
