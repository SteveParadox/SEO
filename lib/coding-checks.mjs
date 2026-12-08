import {codingTasks} from "./advanced-labs.mjs";

// This is a functional smoke-test harness, not a sandbox or adversarial grader.
function equal(a,b){if(!Object.is(a,b))throw Error("Unexpected result");}
function arrayEqual(a,b){if(!Array.isArray(a)||a.length!==b.length||!Array.from(a).every((x,i)=>Object.is(x,b[i])))throw Error("Unexpected array");}
function attempt(fn,args){
 let value;
 try{value=fn(...args);}catch{return {threw:true};}
 if(value&&typeof value.then==="function"){
  Promise.resolve(value).catch(()=>{});
  throw Error("Candidate must be synchronous");
 }
 return {threw:false,value};
}
function value(fn,...args){const r=attempt(fn,args);if(r.threw)throw Error("Unexpected exception");return r.value;}
function reject(fn,args,allowFalse=false){const r=attempt(fn,args);if(!r.threw&&!(allowFalse&&r.value===false))throw Error("Invalid input was accepted");}
export function runCodingChecks(candidate){
 const checks={
  boundary:[
   fn=>{equal(value(fn,1,1,3),true);equal(value(fn,3,1,3),true);equal(value(fn,2,2,2),true);equal(value(fn,-1,-2,0),true);equal(value(fn,1.5,1,2),true);},
   fn=>{equal(value(fn,0,1,3),false);equal(value(fn,4,1,3),false);},
   fn=>{for(const args of [[NaN,0,1],[Infinity,0,1],[0,-Infinity,1],[0,0,Infinity],[0,NaN,1],[0,0,NaN]])reject(fn,args,true);},
   fn=>{reject(fn,[2,3,1],true);reject(fn,[1,2,1],true);},
   fn=>{for(const args of [["2",1,3],[2,"1",3],[2,1,"3"],[null,0,3],[true,0,3]])reject(fn,args,true);}
  ],
  dedupe:[
   fn=>{arrayEqual(value(fn,["b","a","b","c"]),["b","a","c"]);arrayEqual(value(fn,["__proto__","constructor","__proto__"]),["__proto__","constructor"]);arrayEqual(value(fn,["A","a","A"]),["A","a"]);},
   fn=>arrayEqual(value(fn,[]),[]),
   fn=>arrayEqual(value(fn,["","x",""]),["","x"]),
   fn=>{const input=Object.freeze(["b","a","b"]);arrayEqual(value(fn,input),["b","a"]);arrayEqual(input,["b","a","b"]);},
   fn=>{for(const input of [["a",1],"abc",null,Array(2),["a",undefined]])reject(fn,[input]);}
  ],
  retry:[
   fn=>{equal(value(fn,0,10,100),10);equal(value(fn,0,10,5),5);},
   fn=>{equal(value(fn,3,10,1000),80);equal(value(fn,2,.25,10),1);},
   fn=>{equal(value(fn,1000000,10,100),100);equal(value(fn,3,10,15),15);},
   fn=>{for(const args of [[-1,10,100],[.5,10,100],[0,0,100],[0,10,Infinity],[0,10,0],[0,-1,10],[0,NaN,10],[Infinity,1,10],["0",1,10],[0,"1",10],[0,1,"10"]])reject(fn,args);},
   fn=>{equal(value(fn,1024,10,100),100);equal(value(fn,1024,Number.MIN_VALUE,100),Number.MIN_VALUE*2**1023*2);}
  ]
 };
 const exports={boundary:"accepts",dedupe:"uniqueIds",retry:"delay"};
 return codingTasks.map(task=>{
  const fn=candidate?.[exports[task.id]];
  return {id:task.id,checks:task.checks.map((label,i)=>{
   if(typeof fn!=="function")return {label,pass:false};
   try{checks[task.id][i](fn);return {label,pass:true};}catch{return {label,pass:false};}
  })};
 });
}
