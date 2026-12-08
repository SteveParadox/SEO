import test from "node:test";
import assert from "node:assert/strict";
import {DATA,publicUpdate} from "../lib/data";
import {updates} from "../lib/content/updates";
import {readFileSync} from "node:fs";
test("unsourced historical updates retain identity but not unsupported claims",()=>{
 const original=updates.filter(u=>!u.sources?.length);
 assert.ok(original.length>0);
 for(const raw of original){const safe=publicUpdate(raw);assert.equal(safe.id,raw.id);assert.equal(safe.slug,raw.slug);assert.equal(safe.archived,true);assert.equal(safe.context,undefined);assert.equal(safe.realWorldImpact,undefined);assert.notEqual(safe.headline,raw.headline);assert.equal(DATA.updates.find(u=>u.id===raw.id)?.archived,true);}
 for(const raw of updates.filter(u=>u.sources?.length))assert.equal(publicUpdate(raw),raw);
});
test("archived URLs stay out of sitemap and article schema",()=>{
 const sitemap=readFileSync("app/sitemap.ts","utf8"),page=readFileSync("app/updates/[slug]/page.tsx","utf8");
 assert.match(sitemap,/DATA\.updates\.filter\(u => !u\.archived\)/);
 assert.match(page,/if \(u\.archived\) return \{[\s\S]*?robots: NOINDEX_FOLLOW_ROBOTS/);
 assert.ok(page.indexOf("if (u.archived) return <div")<page.indexOf("const articleSchema"));
});
