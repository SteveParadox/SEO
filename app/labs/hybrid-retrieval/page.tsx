import type {Metadata} from "next";
import {absoluteUrl,INDEXABLE_ROBOTS,NOINDEX_FOLLOW_ROBOTS} from "@/lib/seo";
import {AdvancedLabPage} from "@/components/advanced-lab-page";
export const metadata:Metadata={title:"Keyword, concept-vector and hybrid retrieval",description:"Compare BM25, a transparent concept dictionary and reciprocal rank fusion on the original 16-query fixture.",alternates:{canonical:absoluteUrl("/labs/hybrid-retrieval")},robots:process.env.VERCEL_ENV==="preview"?NOINDEX_FOLLOW_ROBOTS:INDEXABLE_ROBOTS};
export default function Page(){return <AdvancedLabPage slug="hybrid-retrieval"/>;}
