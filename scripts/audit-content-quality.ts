import { switchingNotes } from "../lib/switching-notes";
import { DATA } from "../lib/data";
import { getAlternativePageStaticSlugs } from "../lib/alternatives";
import { SEARCH_DEMAND_GUIDES } from "../lib/content/search-demand-guides";
import { EVALUATION_GUIDES } from "../lib/evaluation-guides";
const flags: {url:string;reason:string}[]=[];
const flag=(url:string,reason:string)=>flags.push({url,reason});
const seen=new Map<string,string>();
const seenPrompts=new Map<string,string>();
function checkText(url:string,text:string){
 const normalized=text.toLowerCase().replace(/\s+/g," ").trim();
 if(!normalized){flag(url,"Missing summary");return;}
 const previous=seen.get(normalized);
 if(previous&&previous!==url)flag(url,"Exact repeated summary: "+previous);else seen.set(normalized,url);
}
for(const t of DATA.tools){const url="/tools/"+t.slug;checkText(url,t.description);if(!t.officialUrl)flag(url,"Missing official URL");if(t.rating!==undefined||t.users)flag(url,"Legacy rating/popularity lacks explicit evidence field");}
for(const p of DATA.prompts){const url="/prompts/"+p.slug;checkText(url,p.purpose);if(!p.prompt.trim())flag(url,"Missing usable prompt");else {const normalized=p.prompt.trim().replace(/\s+/g," ").toLowerCase();const previous=seenPrompts.get(normalized);if(previous&&previous!==url)flag(url,"Exact repeated prompt: "+previous);else seenPrompts.set(normalized,url);}}
for(const u of DATA.updates){const url="/updates/"+u.slug;checkText(url,u.tldr);if(u.archived)flag(url,"Archived pending source verification; original source retained in lib/content/updates.ts");else if(!u.sources?.length)flag(url,"No explicit primary references");}
for(const c of DATA.collections)checkText("/collections/"+c.slug,c.description);
for(const b of DATA.bestPages){const url="/best/"+b.slug;checkText(url,b.description);if(!b.picks.length)flag(url,"Missing resolved recommendation candidates");flag(url,"Review claims, ranking evidence and affiliate disclosures");}
for(const c of DATA.comparisons){const url="/comparisons/"+c.slug;checkText(url,c.description);if(!EVALUATION_GUIDES["comparisons/"+c.slug])flag(url,"No new structured trial guide; inspect existing evidence");}
const standalone = new Set(getAlternativePageStaticSlugs());
for (const tool of DATA.tools) {
  const slug = tool.slug;
  const url = "/alternatives/" + slug;
  const guide = EVALUATION_GUIDES["alternatives/" + slug];
  const note = switchingNotes[slug];
  if (standalone.has(slug) && guide) {
    if (note) flag(url, "A redirect would hide a published guide");
    checkText(url, guide.summary);
    if (guide.choices.length < 2 || guide.checks.length < 4 || guide.sources.length < 2) flag(url, "Review the comparison evidence and worksheet");
  } else if (note) {
    checkText("/tools/" + slug + "#alternatives", note);
    if (guide) flag(url, "Incomplete guide behind a redirect");
  } else flag(url, "No reviewed guide or profile note");
}
for(const g of SEARCH_DEMAND_GUIDES){checkText("/guides/"+g.slug,g.description);if(!g.sources.length)flag("/guides/"+g.slug,"Missing references");}
console.log(JSON.stringify({note:"Source-level flags, not Google indexing results or proof of low quality.",counts:{tools:DATA.tools.length,prompts:DATA.prompts.length,updates:DATA.updates.length,comparisons:DATA.comparisons.length,collections:DATA.collections.length,bestPages:DATA.bestPages.length,guides:SEARCH_DEMAND_GUIDES.length,alternatives:standalone.size, consolidatedAlternatives:Object.keys(switchingNotes).length},flags},null,2));
