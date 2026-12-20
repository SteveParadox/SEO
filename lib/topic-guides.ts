// Most tag listings are for navigation. Only publish a search landing page
// when it has a separate task and a useful next step beyond the archive.
type TopicGuide = { title: string; intro: string; label: string; href: string };
const topics: Record<string, TopicGuide> = {
  diagrams: {
    title: "Diagram tools for whiteboarding and handoff",
    intro: "A PNG is fine for a meeting recap. If someone needs to update a diagram next week, send the editable file too. Ask them to move one box and see whether the arrows follow.",
    label: "Test editable Excalidraw alternatives", href: "/alternatives/excalidraw",
  },
  resume: {
    title: "Resume prompts for evidence, bullet points and summaries",
    intro: "Start with a job requirement and one example from your work. Rewrite the bullet first, check its numbers against your records, then use the strongest bullets to draft a summary. Leave out any skill you couldn’t explain in an interview.",
    label: "Rewrite a resume bullet", href: "/prompts/resume-bullet-point-rewriter",
  },
  audio: {
    title: "Audio tools for recording and editing interviews",
    intro: "If you need to cut a cough while the guest is speaking, keep each microphone on a separate track. For a single narrator, compare the sound before and after removing a sentence. Listen for the room tone changing at the cut.",
    label: "Compare multitrack recording options", href: "/alternatives/zencastr",
  },
  video: {
    title: "Video tools for recording, editing and delivery",
    intro: "A one-hour recording at 8 megabits per second takes about 3.6 GB before audio and container overhead. Count every camera angle and the final export when planning storage.",
    label: "Calculate recording size", href: "/calculators/video-bitrate-calculator",
  },
  hosting: {
    title: "Hosting tools and website migration checks",
    intro: "A static portfolio and a shop taking orders need different moves. For a portfolio, test old links and the contact form. For a shop, reconcile sales that arrived between the first copy and the final switch.",
    label: "Plan a WordPress migration", href: "/alternatives/bluehost",
  },
  llm: {
    title: "LLM tracing, evaluation and API costs",
    intro: "A single answer can include several billed calls. Follow a sample request through retrieval and generation. Price each model separately and include any retries before dividing by the number of completed answers.",
    label: "Estimate API charges", href: "/calculators/ai-api-cost-calculator",
  },
  automation: {
    title: "Automation tools for recurring jobs",
    intro: "For an invoice workflow, count both invoices and line items. A connector may run once per order or once per product. Replay one test order and make sure the customer would receive a single receipt.",
    label: "Compare the work in a 12-item order", href: "/alternatives/make",
  },
  "project-management": {
    title: "Project planning and issue tracking tools",
    intro: "Take a delayed release from last month. Rebuild it with the original owner, due date and blocker. Can a teammate see what held up the work without reading every comment?",
    label: "Try a five-issue migration", href: "/alternatives/linear",
  },
  design: {
    title: "Design tools for prototypes and production files",
    intro: "A client approving a logo can review a PDF. A colleague changing its colour next month needs editable paths and a list of fonts. Check what the next person can open before agreeing on the delivery format.",
    label: "Compare SVG and print handoffs", href: "/alternatives/affinity-designer",
  },
  coding: {
    title: "Coding assistants and practical editor tests",
    intro: "A rename that compiles can still break an application. Ask the editor to change an internal field while leaving the public response intact. A sample order for zero cents catches code that drops a valid zero value.",
    label: "Run the Java editor trial", href: "/comparisons/cursor-vs-vscode-ai-vs-jetbrains-ai",
  },
};

export function topicGuide(tag: string): TopicGuide | undefined {
  return Object.hasOwn(topics, tag) ? topics[tag] : undefined;
}
