// Run only in an isolated local environment. Import executes candidate code.
import assert from "node:assert/strict";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
const path=process.argv[2];
if(!path){console.error("Usage: node scripts/coding-benchmark.mjs ./candidate.mjs");process.exit(2);}
const m=await import(pathToFileURL(resolve(path)).href);
for(const name of ["accepts","uniqueIds","delay"])if(typeof m[name]!=="function")throw Error("Missing export: "+name);
function rejects(fn){try{return fn()===false;}catch{return true;}}
function throws(fn){try{fn();return false;}catch{return true;}}
const tasks=[
 {id:"boundary",checks:[
 ["Accepts both endpoints",()=>{assert.equal(m.accepts(1,1,3),true);assert.equal(m.accepts(3,1,3),true);}],
 ["Rejects outside values",()=>{assert.equal(m.accepts(0,1,3),false);assert.equal(m.accepts(4,1,3),false);}],
 ["Rejects NaN and Infinity",()=>{assert.ok(rejects(()=>m.accepts(NaN,0,1)));assert.ok(rejects(()=>m.accepts(Infinity,0,1)));assert.ok(rejects(()=>m.accepts(0,-Infinity,1)));}],
 ["Rejects reversed bounds",()=>assert.ok(rejects(()=>m.accepts(2,3,1)))],
 ["Rejects numeric strings",()=>{assert.ok(rejects(()=>m.accepts("2",1,3)));assert.ok(rejects(()=>m.accepts(2,"1",3)));}]
 ]},
 {id:"dedupe",checks:[
 ["Preserves first occurrence order",()=>assert.deepEqual(m.uniqueIds(["b","a","b","c"]),["b","a","c"])],
 ["Handles empty array",()=>assert.deepEqual(m.uniqueIds([]),[])],
 ["Handles repeated empty strings",()=>assert.deepEqual(m.uniqueIds(["","x",""]),["","x"])],
 ["Does not mutate input",()=>{const input=["b","a","b"];m.uniqueIds(input);assert.deepEqual(input,["b","a","b"]);}],
 ["Rejects non-string elements",()=>{assert.ok(throws(()=>m.uniqueIds(["a",1])));assert.ok(throws(()=>m.uniqueIds("abc")));}]
 ]},
 {id:"retry",checks:[
 ["Correct initial delay",()=>assert.equal(m.delay(0,10,100),10)],
 ["Exponential growth",()=>assert.equal(m.delay(3,10,1000),80)],
 ["Caps large attempts",()=>assert.equal(m.delay(1000000,10,100),100)],
 ["Rejects invalid arguments",()=>{for(const args of [[-1,10,100],[.5,10,100],[0,0,100],[0,10,Infinity],[0,10,0]])assert.ok(throws(()=>m.delay(...args)));}],
 ["Never returns Infinity",()=>assert.ok(Number.isFinite(m.delay(1024,10,100)))]
 ]}
];
const results=tasks.map(t=>({id:t.id,checks:t.checks.map(([label,fn])=>{try{fn();return {label,pass:true};}catch{return {label,pass:false};}})}));
console.log(JSON.stringify({note:"Record elapsed time and actual model cost separately.",results},null,2));
if(results.some(t=>t.checks.some(c=>!c.pass)))process.exitCode=1;
