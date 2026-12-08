import type {Metadata} from "next";
import {absoluteUrl,INDEXABLE_ROBOTS,NOINDEX_FOLLOW_ROBOTS} from "@/lib/seo";
import {AdvancedLabPage} from "@/components/advanced-lab-page";
export const metadata:Metadata={title:"LLM token cost and inference calculator",description:"Estimate token-based inference spending with separate uncached input, cached input and output prices.",alternates:{canonical:absoluteUrl("/labs/llm-cost-calculator")},robots:process.env.VERCEL_ENV==="preview"?NOINDEX_FOLLOW_ROBOTS:INDEXABLE_ROBOTS};
export default function Page(){return <AdvancedLabPage slug="llm-cost-calculator"/>;}
