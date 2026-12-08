import type {Metadata} from "next";
import {absoluteUrl,INDEXABLE_ROBOTS,NOINDEX_FOLLOW_ROBOTS} from "@/lib/seo";
import {AdvancedLabPage} from "@/components/advanced-lab-page";
export const metadata:Metadata={title:"Quantization and LLM memory calculator",description:"Estimate packed weight memory and dense transformer KV cache for a specified architecture, precision and context.",alternates:{canonical:absoluteUrl("/labs/model-memory-calculator")},robots:process.env.VERCEL_ENV==="preview"?NOINDEX_FOLLOW_ROBOTS:INDEXABLE_ROBOTS};
export default function Page(){return <AdvancedLabPage slug="model-memory-calculator"/>;}
