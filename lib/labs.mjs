// Xavkit Labs: deterministic, synthetic fixtures. No external model calls.
export const documents = [
  {
    "id": "auth",
    "text": "Token expiry and refresh: renew access credentials using a refresh token before the access token expires."
  },
  {
    "id": "queue",
    "text": "Queue workers acknowledge completed jobs. Unacknowledged jobs may be retried after a visibility timeout."
  },
  {
    "id": "retry",
    "text": "Retry transient HTTP failures with exponential backoff and jitter. Respect the Retry-After header."
  },
  {
    "id": "rate",
    "text": "Rate limiting uses a token bucket to bound requests over time and allow short bursts."
  },
  {
    "id": "cache",
    "text": "Cache invalidation removes outdated entries. A time to live limits how long cached data remains stale."
  },
  {
    "id": "index",
    "text": "An inverted index maps terms to document identifiers for keyword search and retrieval."
  },
  {
    "id": "chunk",
    "text": "Document chunking splits long passages into overlapping windows to preserve text near boundaries."
  },
  {
    "id": "trace",
    "text": "Distributed tracing links spans with trace identifiers to follow requests between services."
  },
  {
    "id": "sql",
    "text": "A database transaction uses commit or rollback to keep a set of operations atomic."
  },
  {
    "id": "tls",
    "text": "TLS certificate verification checks the server identity and trust chain before encrypted communication."
  },
  {
    "id": "embedding",
    "text": "Vector embeddings represent text as numeric vectors for similarity search; related concepts may share nearby vectors."
  },
  {
    "id": "idempotency",
    "text": "An idempotency key prevents duplicate writes when a client repeats a request after a timeout."
  }
];
export const queries = [
  {
    "query": "refresh access token",
    "expected": "auth"
  },
  {
    "query": "worker visibility timeout",
    "expected": "queue"
  },
  {
    "query": "exponential backoff jitter",
    "expected": "retry"
  },
  {
    "query": "token bucket bursts",
    "expected": "rate"
  },
  {
    "query": "stale cache time to live",
    "expected": "cache"
  },
  {
    "query": "keyword document index",
    "expected": "index"
  },
  {
    "query": "overlapping chunk boundaries",
    "expected": "chunk"
  },
  {
    "query": "trace identifiers services",
    "expected": "trace"
  },
  {
    "query": "atomic commit rollback",
    "expected": "sql"
  },
  {
    "query": "server certificate trust chain",
    "expected": "tls"
  },
  {
    "query": "numeric vectors similarity",
    "expected": "embedding"
  },
  {
    "query": "duplicate writes timeout",
    "expected": "idempotency"
  },
  {
    "query": "how to avoid double submission",
    "expected": "idempotency"
  },
  {
    "query": "how to renew expired credentials",
    "expected": "auth"
  },
  {
    "query": "request timeout retry",
    "expected": "retry"
  },
  {
    "query": "tokens",
    "expected": "rate"
  }
];
function tokenize(s){return s.toLowerCase().match(/[a-z0-9]+/g)??[];}
function validateDocuments(documents){
 if(!Array.isArray(documents)||documents.length===0||documents.length>1000)throw Error("Expected 1–1000 documents");
 const ids=new Set();
 for(const d of documents){
  if(!d||typeof d.id!=="string"||!d.id.trim()||ids.has(d.id)||typeof d.text!=="string"||d.text.length>100000||!tokenize(d.text).length)throw Error("Invalid or duplicate document");
  ids.add(d.id);
 }
 return ids;
}
export function rank(query,documents,method){
 if(!["phrase","overlap","bm25"].includes(method))throw Error("Unknown method");
 if(typeof query!=="string"||query.length>2000)throw Error("Invalid query");
 validateDocuments(documents);
 const q=[...new Set(tokenize(query))], tokens=documents.map(d=>tokenize(d.text));
 const avg=tokens.reduce((sum,t)=>sum+t.length,0)/Math.max(1,tokens.length);
 const df=new Map(q.map(term=>[term,tokens.filter(t=>t.includes(term)).length]));
 return documents.map((d,i)=>{
  let score=0;
  if(method==="phrase")score=q.length&&(" "+tokens[i].join(" ")+" ").includes(" "+tokenize(query).join(" ")+" ")?1:0;
  else if(method==="overlap")score=q.filter(term=>tokens[i].includes(term)).length;
  else if(method==="bm25"){for(const term of q){const tf=tokens[i].filter(t=>t===term).length;if(tf){const idf=Math.log(1+(documents.length-df.get(term)+0.5)/(df.get(term)+0.5));score+=idf*tf*2.2/(tf+1.2*(0.25+0.75*tokens[i].length/avg));}}}
  else throw Error("Unknown method");
  return {id:d.id,score};
 }).filter(d=>d.score>0).sort((a,b)=>b.score-a.score||(a.id<b.id?-1:a.id>b.id?1:0));
}
export function retrievalBenchmark(documents,querySet){
 const ids=validateDocuments(documents);
 if(!Array.isArray(querySet)||!querySet.length||querySet.length>1000)throw Error("Expected 1–1000 labeled queries");
 const labels=new Set();
 for(const item of querySet){
  if(!item||typeof item.query!=="string"||item.query.length>2000||!tokenize(item.query).length||!ids.has(item.expected))throw Error("Invalid labeled query");
  const normalized=tokenize(item.query).join(" ");
  if(labels.has(normalized))throw Error("Duplicate normalized query");
  labels.add(normalized);
 }
 return ["phrase","overlap","bm25"].map(method=>{
 const cases=querySet.map(q=>{const hits=rank(q.query,documents,method);const position=hits.findIndex(h=>h.id===q.expected)+1;return {query:q.query,expected:q.expected,top3:hits.slice(0,3).map(h=>h.id),rank:position};});
 return {method,cases,top1:cases.filter(c=>c.rank===1).length,top3:cases.filter(c=>c.rank>=1&&c.rank<=3).length,mrr:cases.reduce((sum,c)=>sum+(c.rank?1/c.rank:0),0)/cases.length,total:cases.length};
 });
}
export function chunkCoverage(length,size,overlap,span){
 if(![length,size,overlap,span].every(Number.isSafeInteger)||length<1||length>10000||size<1||size>length||overlap<0||overlap>=size||span<1||span>length)throw Error("Invalid chunk settings");
 const windows=[];for(let start=0;start<length;start+=size-overlap){const end=Math.min(length,start+size);windows.push([start,end]);if(end===length)break;}
 let covered=0;let wi=0;
 for(let start=0;start<=length-span;start++){while(wi+1<windows.length&&windows[wi+1][0]<=start)wi++;if(windows[wi][1]>=start+span)covered++;}
 const stored=windows.reduce((sum,[a,b])=>sum+b-a,0);
 return {length,size,overlap,span,windows:windows.length,covered,total:length-span+1,stored,duplicate:stored-length};
}
