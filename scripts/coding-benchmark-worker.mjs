import {runCodingChecks} from "../lib/coding-checks.mjs";
const candidate=await import(process.argv[2]);
const results=runCodingChecks(candidate);
console.log(JSON.stringify({results}));
