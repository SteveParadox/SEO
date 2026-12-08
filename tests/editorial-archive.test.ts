import test from "node:test";
import assert from "node:assert/strict";
import {DATA,PUBLIC_UPDATES,publicUpdate,getUnifiedIndex,getUnifiedItem,getUnifiedItemBySlug,getItemsByTag,getRelatedUpdates,resolveCollectionItems} from "../lib/data";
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

test("archives cannot enter public discovery, but direct saved-item resolution survives",()=>{
 const archives=DATA.updates.filter(u=>u.archived);
 assert.ok(archives.length);
 const indexed=getUnifiedIndex();
 for(const u of archives){
  assert.ok(!PUBLIC_UPDATES.some(x=>x.id===u.id));
  assert.ok(!indexed.some(x=>x.kind==="update"&&x.id===u.id));
  assert.equal(getUnifiedItem("update",u.id)?.slug,u.slug);
  assert.equal(getUnifiedItemBySlug("update",u.slug)?.id,u.id);
  assert.deepEqual(getRelatedUpdates(u.id),[]);
  for(const tag of u.tags)assert.ok(!getItemsByTag(tag).some(x=>x.kind==="update"&&x.id===u.id));
 }
 for(const u of PUBLIC_UPDATES)assert.ok(getRelatedUpdates(u.id).every(x=>!x.archived));
 for(const c of DATA.collections)assert.ok(resolveCollectionItems(c).every(x=>x.kind!=="update"||!x.item?.archived));
});
