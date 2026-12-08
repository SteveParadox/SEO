import type {Metadata} from "next";
import {absoluteUrl,INDEXABLE_ROBOTS,NOINDEX_FOLLOW_ROBOTS} from "@/lib/seo";
import {AdvancedLabPage} from "@/components/advanced-lab-page";
export const metadata:Metadata={title:"RAG retrieval coverage and local latency",description:"Measure evidence retrieval coverage at different top-k settings and run a local retrieval-only latency trial.",alternates:{canonical:absoluteUrl("/labs/rag-retrieval-latency")},robots:process.env.VERCEL_ENV==="preview"?NOINDEX_FOLLOW_ROBOTS:INDEXABLE_ROBOTS};
export default function Page(){return <AdvancedLabPage slug="rag-retrieval-latency"/>;}
