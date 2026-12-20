// Keep navigation and site search independent of the calculator engines.
export const pricingReviewDate = "2026-12-20";

export const calculatorLinks = [
  {
    slug: "kling-credit-calculator",
    title: "Kling credit calculator",
    description: "See how many clips you can generate with the credits you have left.",
    keywords: "Kling AI video credits 3.0 duration audio 720p 1080p 4K per second",
  },
  {
    slug: "higgsfield-video-cost-calculator",
    title: "Higgsfield video cost calculator",
    description: "Budget a shoot by scene length, model and number of takes.",
    keywords: "Higgsfield AI Seedance Kling Plus video credits plan cost per clip",
  },
  {
    slug: "ai-api-cost-calculator",
    title: "AI API cost calculator",
    description: "Price the same requests across OpenAI, Anthropic and Google.",
    keywords: "LLM input output token price GPT API Claude Gemini inference per million Luna Terra Astra Sonnet Opus Haiku Hydrogen Carbon Flash-Lite",
  },
  {
    slug: "ai-subscription-comparison",
    title: "AI subscription comparison",
    description: "Check what you’ll pay upfront and when annual billing saves money.",
    keywords: "AI plans ChatGPT Plus Google AI Pro Claude Perplexity monthly annual subscriptions",
  },
  {
    slug: "gpu-cloud-cost-calculator",
    title: "GPU cloud cost calculator",
    description: "Compare the bill for running an H100 or B200 on different clouds.",
    keywords: "NVIDIA cloud GPU rental H100 B200 RunPod Lambda Nebius hourly compute storage",
  },
  {
    slug: "ai-video-production-cost-calculator",
    title: "AI video production cost calculator",
    description: "Turn your film’s running time into a budget for shots, retakes and editing.",
    keywords: "AI movie production cost calculator 10 minute film video generation editing budget Kling Higgsfield retakes animation",
  },
  {
    slug: "video-bitrate-calculator",
    title: "Video bitrate and storage calculator",
    description: "Find a bitrate for your upload limit or estimate file sizes with audio and backups.",
    keywords: "video file size calculator bitrate storage Mbps MB GB duration upload export compression backups",
  },
];

export const calculatorPath = (slug: string) => "/calculators/" + slug;
