import { test } from "node:test";
import assert from "node:assert/strict";
import { EVALUATION_GUIDES,evaluationGuide } from "../lib/evaluation-guides";
import { getAlternativePageStaticSlugs } from "../lib/alternatives";
import { DATA } from "../lib/data";
test("evaluation guides attach to existing canonical pages and contain actionable checks",()=>{
 const alternatives=new Set(getAlternativePageStaticSlugs());
 const comparisons=new Set(DATA.comparisons.map(x=>x.slug));
 for(const [key,guide] of Object.entries(EVALUATION_GUIDES)){
   const [family,slug]=key.split("/");
   assert.ok(family==="alternatives"?alternatives.has(slug):family==="comparisons"&&comparisons.has(slug),key);
   assert.ok(guide.checks.length>=4,key);
   assert.equal(new Set(guide.checks.map(x=>x.task)).size,guide.checks.length);
   assert.ok(guide.checks.every(c=>c.task.trim()&&c.pass.trim()));
   assert.ok(guide.sources.every(s=>new URL(s.url).protocol==="https:"));
 }
});
test("unknown guide keys do not resolve inherited properties",()=>{assert.equal(evaluationGuide("toString"),undefined);assert.equal(evaluationGuide("__proto__"),undefined);});
