// This supervisor is NOT a sandbox. Only run in a disposable, isolated
// environment without credentials, network access or sensitive mounts.
import {spawnSync} from "node:child_process";
import {fileURLToPath,pathToFileURL} from "node:url";
import {resolve,extname} from "node:path";
import {statSync,realpathSync} from "node:fs";
import {codingTasks} from "../lib/advanced-labs.mjs";
const path=process.argv[2];
if(!path){console.error("Usage: node scripts/coding-benchmark.mjs ./candidate.mjs");process.exit(2);}
let candidate;
try{candidate=realpathSync(resolve(path));if(extname(candidate)!==".mjs"||!statSync(candidate).isFile())throw Error("Expected .mjs file");}catch{console.error("Candidate must be an existing local .mjs file.");process.exit(2);}
const worker=fileURLToPath(new URL("./coding-benchmark-worker.mjs",import.meta.url));
// Reduce accidental leakage through inherited environment variables. This is
// NOT a sandbox: the process can still read files, spawn children and use network.
const env=Object.fromEntries(["SystemRoot","WINDIR","TEMP","TMP","TMPDIR","LANG","LC_ALL"].flatMap(key=>process.env[key]===undefined?[]:[[key,process.env[key]]]));
const child=spawnSync(process.execPath,[worker,pathToFileURL(candidate).href],{encoding:"utf8",timeout:15000,maxBuffer:256*1024,killSignal:"SIGKILL",env});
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
