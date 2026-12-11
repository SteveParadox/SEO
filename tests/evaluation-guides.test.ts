import { test } from "node:test";
import assert from "node:assert/strict";
import { EVALUATION_GUIDES,evaluationGuide } from "../lib/evaluation-guides";
import { getAlternativePageDataBySlug, getAlternativePageStaticSlugs } from "../lib/alternatives";
import { DATA } from "../lib/data";
import { getToolComparisonResult, COMPARISON_PRIORITY_OPTIONS } from "../lib/tool-comparison";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
test("evaluation guides attach to existing canonical pages and contain actionable checks",()=>{
 const alternatives=new Set(getAlternativePageStaticSlugs());
 const comparisons=new Set(DATA.comparisons.map(x=>x.slug));
 for(const [key,guide] of Object.entries(EVALUATION_GUIDES)){
   const [family,slug]=key.split("/");
   assert.ok(family==="alternatives"?alternatives.has(slug):family==="comparisons"&&comparisons.has(slug),key);
   assert.ok(guide.checks.length>=4,key);
   assert.ok(guide.choices.length>=2,key);
   assert.equal(new Set(guide.choices.map(x=>x.name)).size,guide.choices.length);
   for(const link of guide.next){
     const [family,slug]=link.href.split("/").filter(Boolean);
     assert.ok(link.href.startsWith("/") && !link.href.startsWith("//"));
     assert.ok(slug ? family==="alternatives"?alternatives.has(slug):family==="comparisons"&&comparisons.has(slug) : ["alternatives","compare-tools","comparisons"].includes(family),link.href);
   }
   assert.equal(new Set(guide.checks.map(x=>x.task)).size,guide.checks.length);
   assert.ok(guide.checks.every(c=>c.task.trim()&&c.pass.trim()));
   assert.ok(guide.sources.every(s=>new URL(s.url).protocol==="https:"));
 }
});
test("unknown guide keys do not resolve inherited properties",()=>{assert.equal(evaluationGuide("toString"),undefined);assert.equal(evaluationGuide("__proto__"),undefined);});

test("PostHog shortlist contains only editorially selected analytics alternatives", () => {
  const page = getAlternativePageDataBySlug("posthog");
  assert.ok(page);
  assert.deepEqual(page.alternatives.map(({ tool }) => tool.slug).sort(), ["amplitude", "heap", "mixpanel"]);
  assert.deepEqual(page.relatedComparisons, []);
  assert.match(evaluationGuide("alternatives/posthog")?.checks[0]?.pass ?? "", /4 → 3 → 2/);
});

test("legacy ratings and popularity do not influence comparison rankings",()=>{
 const [a,b]=DATA.tools;
 assert.ok(a&&b);
 for(const {value:priority} of COMPARISON_PRIORITY_OPTIONS){
   const low={...a,rating:0,users:"Unknown"}, high={...a,rating:5,users:"Popular"};
   const first=getToolComparisonResult([low,b],priority)!;
   const second=getToolComparisonResult([high,b],priority)!;
   assert.deepEqual(first.ranked.map(x=>[x.tool.slug,x.score]),second.ranked.map(x=>[x.tool.slug,x.score]));
 }
 assert.equal(getToolComparisonResult([a,a],"balanced"),null);
});
test("retired worker waits for installation and avoids unregistering a surviving subscription",async()=>{
 const source=readFileSync("public/sw.js","utf8");
 async function exercise(mode:"success"|"failure"|"false"|"none"){
   const handlers:Record<string,(e:{waitUntil:(p:Promise<unknown>)=>void})=>void>={};
   let skipped=0,unregistered=0,unsubscribed=0;
   const subscription={unsubscribe:async()=>{unsubscribed++;if(mode==="failure")throw Error("simulated failure");return mode!=="false";}};
   const self={addEventListener:(name:string,fn:typeof handlers[string])=>{handlers[name]=fn;},skipWaiting:async()=>{skipped++;},registration:{pushManager:{getSubscription:async()=>mode==="none"?null:subscription},unregister:async()=>{unregistered++;return true;}}};
   runInNewContext(source,{self});
   assert.deepEqual(Object.keys(handlers).sort(),["activate","install"]);
   for(const name of ["install","activate"]){let work:Promise<unknown>|undefined;handlers[name]({waitUntil:p=>{work=p;}});assert.ok(work);await work;}
   return {skipped,unregistered,unsubscribed};
 }
 assert.deepEqual(await exercise("success"),{skipped:1,unregistered:1,unsubscribed:1});
 assert.deepEqual(await exercise("none"),{skipped:1,unregistered:1,unsubscribed:0});
 assert.deepEqual(await exercise("failure"),{skipped:1,unregistered:0,unsubscribed:1});
 assert.deepEqual(await exercise("false"),{skipped:1,unregistered:0,unsubscribed:1});
});
test("ads serving remains explicitly gated and the old ad script is not loaded",()=>{
 const layout=readFileSync("app/layout.tsx","utf8");
 assert.match(layout,/VERCEL_ENV === "production"/);
 assert.match(layout,/siteUrl\(\) === "https:\/\/xavkit\.com"/);
 assert.match(layout,/XAVKIT_ADSENSE_ENABLED === "true" && process\.env\.XAVKIT_ADSENSE_CONSENT_READY === "true"/);
 assert.doesNotMatch(layout,/quge5\.com|5gvci\.com/);
 assert.doesNotMatch(readFileSync("public/sw.js","utf8"),/importScripts\s*\(/);
});
