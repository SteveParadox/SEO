import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {documents,queries} from "../lib/labs.mjs";
import {runCodingChecks} from "../lib/coding-checks.mjs";
import {advancedResults,tokenCost,modelMemory,cosine,fuse,evaluateEmbeddings,embeddingFixture,dictionaryVector,compressPrompt,codingScore,codingTasks,latencySummary,ragExperiment} from "../lib/advanced-labs.mjs";
test("deterministic result file exactly reproduces",()=>assert.deepEqual(advancedResults(),JSON.parse(readFileSync(new URL("../lib/content/advanced-lab-results.json",import.meta.url),"utf8"))));
test("cached tokens are not double billed",()=>{assert.deepEqual(tokenCost(2000,500,1000,10000,1,4,.1),{perRequest:.0031,total:31});assert.throws(()=>tokenCost(1,0,2,1,1,1,1));assert.throws(()=>tokenCost(NaN,0,0,1,1,1,1));});
test("packed weights and dense KV cache use binary GiB",()=>{const r=modelMemory(7,4,32,8,128,4096,1,16,20);assert.equal(r.kv,.5);assert.equal(r.weight,3500000000/2**30);assert.equal(r.total,(r.weight+r.kv)*1.2);assert.throws(()=>modelMemory(7,3,32,8,128,4096,1,16,20));});
test("cosine and fusion have deterministic boundaries",()=>{assert.equal(cosine([1,0],[1,0]),1);assert.equal(cosine([1,0],[-1,0]),-1);assert.equal(cosine([0,0],[1,0]),0);assert.throws(()=>cosine([1],[1,0]));assert.equal(fuse([[{id:"a",score:1},{id:"b",score:0}],[{id:"b",score:3}]])[0].id,"b");assert.throws(()=>fuse([[{id:"a",score:1},{id:"a",score:2}]]));});
test("model evaluator requires complete fixed identities and valid dimensions",()=>{const fixture={fixtureVersion:embeddingFixture().fixtureVersion,model:"synthetic test only",documents:documents.map(d=>({id:d.id,text:d.text,vector:dictionaryVector(d.text).map(x=>x+1)})),queries:queries.map(q=>({query:q.query,vector:dictionaryVector(q.query).map(x=>x+1)}))};const r=evaluateEmbeddings(fixture);assert.equal(r.total,16);assert.equal(r.keyword.top3,14);assert.equal(r.hybrid.total,16);assert.ok([r,r.keyword,r.hybrid].every(m=>m.cases.every(c=>c.rank<=5)));assert.throws(()=>evaluateEmbeddings({...fixture,queries:fixture.queries.slice(1)}));assert.throws(()=>evaluateEmbeddings({...fixture,documents:[fixture.documents[0],...fixture.documents.slice(0,-1)]}));assert.throws(()=>evaluateEmbeddings({...fixture,documents:[{...fixture.documents[0],vector:Array(12).fill(0)},...fixture.documents.slice(1)]}));});
test("compression is byte-counted, preserves literals, skips fenced code",()=>{const r=compressPrompt("é\n\n😀",["é","😀"]);assert.equal(r.before,8);assert.equal(r.after,7);assert.ok(r.checks.every(c=>c.before&&c.after));assert.equal(compressPrompt("\x60\x60\x60\na\n\nb\n\x60\x60\x60").skipped,true);});
test("coding scoring rejects partial or duplicated trials",()=>{const rows=codingTasks.map(t=>({id:t.id,passes:t.checks.map(()=>true),seconds:10,cost:.1}));assert.equal(codingScore(rows).passed,15);assert.throws(()=>codingScore(rows.slice(1)));assert.throws(()=>codingScore([rows[0],rows[0],rows[2]]));});
test("latency statistics and retrieval coverage are bounded",()=>{assert.deepEqual(latencySummary([4,1,3,2]),{count:4,p50:2.5,p95:4,max:4});assert.throws(()=>latencySummary([]));assert.throws(()=>ragExperiment("hybrid",13));for(const method of ["keyword","dictionary","hybrid"]){let old=0;for(let k=1;k<=12;k++){const r=ragExperiment(method,k);assert.ok(r.covered>=old&&r.covered<=r.total);old=r.covered;}}});

test("tiny nonzero vectors retain scale-invariant cosine; sparse inputs fail closed",()=>{
 assert.ok(Math.abs(cosine([Number.MIN_VALUE,Number.MIN_VALUE],[Number.MIN_VALUE,0])-Math.SQRT1_2)<1e-12);
 assert.throws(()=>cosine(Array(2),[1,2]));
 assert.throws(()=>latencySummary(Array(3)));
 const rows=codingTasks.map(t=>({id:t.id,passes:Array(t.checks.length),seconds:0,cost:0}));assert.throws(()=>codingScore(rows));
});
test("embedding identity is bound to exact version and text",()=>{
 const fixture={...embeddingFixture(),model:"fixture test",documents:documents.map((d,i)=>({...d,vector:[i+1,2]})),queries:queries.map(q=>({query:q.query,vector:[1,2]}))};
 assert.equal(evaluateEmbeddings(fixture).depth,5);
 assert.throws(()=>evaluateEmbeddings({...fixture,fixtureVersion:"old"}));
 assert.throws(()=>evaluateEmbeddings({...fixture,documents:[{...fixture.documents[0],text:"altered"},...fixture.documents.slice(1)]}));
 assert.throws(()=>evaluateEmbeddings({...fixture,documents:[{...fixture.documents[0],vector:Array(2)},...fixture.documents.slice(1)]}));
});
test("compression reverts if an explicit required literal would change",()=>{
 const r=compressPrompt("a\n\nb",["a\n\nb"]);assert.equal(r.compressed,"a\n\nb");assert.equal(r.skipped,true);assert.ok(r.checks.every(c=>c.before&&c.after));assert.equal(compressPrompt("a\n\tb\n\nc").skipped,true);
});

test("coding harness checks missing exports and rejects incorrect, asynchronous and sparse candidates",()=>{
 const good={
  accepts:(n,min,max)=>[n,min,max].every(Number.isFinite)&&min<=max&&n>=min&&n<=max,
  uniqueIds:ids=>{if(!Array.isArray(ids)||!Array.from(ids).every(x=>typeof x==="string"))throw Error("Invalid");return [...new Set(ids)];},
  delay:(attempt,base,cap)=>{if(!Number.isInteger(attempt)||attempt<0||![base,cap].every(x=>Number.isFinite(x)&&x>0))throw Error("Invalid");if(attempt>2200)return cap;let n=base;for(let i=0;i<attempt&&n<cap;i++)n=Math.min(cap,n*2);return Math.min(n,cap);}
 };
 const all=runCodingChecks(good);
 assert.equal(all.flatMap(x=>x.checks).filter(x=>x.pass).length,15);
 assert.equal(runCodingChecks({}).flatMap(x=>x.checks).filter(x=>x.pass).length,0);
 const bad=runCodingChecks({...good,uniqueIds:async ids=>[...new Set(ids)]});
 assert.equal(bad[1].checks.filter(x=>x.pass).length,0);
 const wrong=runCodingChecks({...good,delay:(attempt,base,cap)=>Math.min(cap,base*2**attempt)});
 assert.ok(wrong[2].checks.some(x=>!x.pass));
});
test("downloadable fixture exactly matches canonical fixture",()=>assert.deepEqual(embeddingFixture(),JSON.parse(readFileSync(new URL("../public/fixtures/xavkit-engineering-v1.json",import.meta.url),"utf8"))));


test("latency median handles even, odd and very large samples",()=>{
 assert.equal(latencySummary([0,4]).p50,2);
 assert.equal(latencySummary([8,1,4]).p50,4);
 assert.equal(latencySummary([Number.MAX_VALUE,Number.MAX_VALUE]).p50,Number.MAX_VALUE);
});
test("collapsed embeddings are rejected rather than scored by arbitrary IDs",()=>{
 const fixture={...embeddingFixture(),model:"collapsed",documents:documents.map(d=>({...d,vector:[1,2]})),queries:queries.map(q=>({query:q.query,vector:[1,2]}))};
 assert.throws(()=>evaluateEmbeddings(fixture),/identical/);
});
test("vector coordinates must be own elements even when a prototype supplies a value",()=>{
 const v=Array(2);Object.setPrototypeOf(v,Object.assign(Object.create(Array.prototype),{0:1,1:2}));
 assert.throws(()=>cosine(v,[1,2]),/Invalid vector/);
});
