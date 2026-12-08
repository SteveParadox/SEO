import type {Metadata} from "next";
import {absoluteUrl,INDEXABLE_ROBOTS,NOINDEX_FOLLOW_ROBOTS} from "@/lib/seo";
import {AdvancedLabPage} from "@/components/advanced-lab-page";
export const metadata:Metadata={title:"Embedding model accuracy evaluator",description:"Compare actual embedding vectors from different models using a fixed corpus and identical relevance labels.",alternates:{canonical:absoluteUrl("/labs/embedding-evaluation")},robots:process.env.VERCEL_ENV==="preview"?NOINDEX_FOLLOW_ROBOTS:INDEXABLE_ROBOTS};
export default function Page(){return <AdvancedLabPage slug="embedding-evaluation"/>;}
