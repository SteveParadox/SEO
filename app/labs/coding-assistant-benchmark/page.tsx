import type {Metadata} from "next";
import {absoluteUrl,INDEXABLE_ROBOTS,NOINDEX_FOLLOW_ROBOTS} from "@/lib/seo";
import {AdvancedLabPage} from "@/components/advanced-lab-page";
export const metadata:Metadata={title:"AI coding assistant benchmark kit",description:"Run three small coding tasks with shared executable checks and record pass rates, elapsed time and cost.",alternates:{canonical:absoluteUrl("/labs/coding-assistant-benchmark")},robots:process.env.VERCEL_ENV==="preview"?NOINDEX_FOLLOW_ROBOTS:INDEXABLE_ROBOTS};
export default function Page(){return <AdvancedLabPage slug="coding-assistant-benchmark"/>;}
