import {documents,queries} from "../lib/labs.mjs";
console.log(JSON.stringify({documents,queries:queries.map(({query})=>({query}))},null,2));
