import {documents,queries,retrievalBenchmark,chunkCoverage} from "../lib/labs.mjs";
console.log(JSON.stringify({retrieval:retrievalBenchmark(documents,queries),chunks:[0,4,8,16,32].map(o=>chunkCoverage(512,64,o,8))},null,2));
