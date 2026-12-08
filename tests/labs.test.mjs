import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {documents,queries,rank,retrievalBenchmark,chunkCoverage} from "../lib/labs.mjs";
test("published results reproduce exactly",()=>{
 const expected=JSON.parse(readFileSync(new URL("../lib/content/lab-results.json",import.meta.url),"utf8"));
 const actual={retrieval:retrievalBenchmark(documents,queries),chunks:[0,4,8,16,32].map(o=>chunkCoverage(512,64,o,8))};
 assert.deepEqual(actual,expected);
});
test("retrieval supports positive phrase hits, deterministic ties and no-match cases",()=>{
 assert.equal(rank("exponential backoff",documents,"phrase")[0].id,"retry");
 assert.deepEqual(rank("rate",[{id:"test",text:"corporate"}],"phrase"),[]);
 assert.deepEqual(rank("!?",documents,"bm25"),[]);
 const ties=[{id:"z",text:"one"},{id:"a",text:"one"}];
 assert.deepEqual(rank("one",ties,"overlap").map(x=>x.id),["a","z"]);
});
test("chunk coverage handles boundary and input edge cases",()=>{
 assert.equal(chunkCoverage(512,64,7,8).covered,505);
 assert.equal(chunkCoverage(512,64,0,8).covered,456);
 assert.equal(chunkCoverage(16,4,0,5).covered,0);
 assert.equal(chunkCoverage(4,4,0,4).covered,1);
 for(const args of [[512,64,64,8],[512,0,0,8],[512,64,-1,8],[512,64,0,513],[512,64.5,0,8]])assert.throws(()=>chunkCoverage(...args));
});
test("coverage agrees with exhaustive reference for small fixtures",()=>{
 for(let n=1;n<=18;n++)for(let size=1;size<=n;size++)for(let o=0;o<size;o++)for(let span=1;span<=n;span++){
  const windows=[];for(let start=0;start<n;start+=size-o){const end=Math.min(n,start+size);windows.push([start,end]);if(end===n)break;}
  const expected=Array.from({length:n-span+1},(_,i)=>i).filter(i=>windows.some(([a,b])=>a<=i&&i+span<=b)).length;
  assert.equal(chunkCoverage(n,size,o,span).covered,expected);
 }
});

test("reject invalid evaluation inputs rather than publishing misleading metrics",()=>{
 assert.throws(()=>retrievalBenchmark(documents,[]));
 assert.throws(()=>retrievalBenchmark(documents,[{query:"token",expected:"missing"}]));
 assert.throws(()=>retrievalBenchmark(documents,[{query:"token",expected:"auth"},{query:"TOKEN!",expected:"rate"}]));
 assert.throws(()=>rank("token",[documents[0],documents[0]],"bm25"));
 assert.throws(()=>rank("token",[],"bm25"));
 assert.throws(()=>rank("token",[{id:"empty",text:"  "}],"overlap"));
 assert.throws(()=>rank("token",documents,"unknown"));
});
test("positive and negative controls isolate phrase behavior without altering the benchmark fixture",()=>{
 for(const method of ["phrase","overlap","bm25"]){
  assert.equal(rank("visibility timeout",documents,method)[0].id,"queue");
  assert.deepEqual(rank("unfindablexyz",documents,method),[]);
 }
 assert.deepEqual(rank("rate",[{id:"partial",text:"corporate"}],"phrase"),[]);
});
