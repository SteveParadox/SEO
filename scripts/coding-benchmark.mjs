// This supervisor is NOT a sandbox. Only run in a disposable, isolated
// environment without credentials, network access or sensitive mounts.
import {spawnSync} from "node:child_process";
import {fileURLToPath,pathToFileURL} from "node:url";
import {resolve} from "node:path";
import {codingTasks} from "../lib/advanced-labs.mjs";
const path=process.argv[2];
if(!path){console.error("Usage: node scripts/coding-benchmark.mjs ./candidate.mjs");process.exit(2);}
const worker=fileURLToPath(new URL("./coding-benchmark-worker.mjs",import.meta.url));
const child=spawnSync(process.execPath,[worker,pathToFileURL(resolve(path)).href],{encoding:"utf8",timeout:15000,maxBuffer:256*1024,killSignal:"SIGKILL"});
if(child.error||child.signal||child.status!==0){
 console.error("Benchmark worker failed or exceeded its time/output limit; no score recorded.");
 process.exit(2);
}
let results;
try{
 const output=JSON.parse(child.stdout);
 results=output.results;
 if(!Array.isArray(results)||results.length!==codingTasks.length||!codingTasks.every((t,i)=>results[i]?.id===t.id&&Array.isArray(results[i].checks)&&results[i].checks.length===t.checks.length&&t.checks.every((label,j)=>results[i].checks[j]?.label===label&&typeof results[i].checks[j].pass==="boolean")))throw Error("Malformed result");
}catch{console.error("Worker did not return a complete valid result; no score recorded.");process.exit(2);}
console.log(JSON.stringify({note:"Functional smoke tests only. Record elapsed time and actual model cost separately.",results},null,2));
if(results.some(t=>t.checks.some(c=>!c.pass)))process.exitCode=1;
