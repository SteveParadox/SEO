import { audio } from "./guides/audio";
import { commerce } from "./guides/commerce";
import { design } from "./guides/design";
import { desktop } from "./guides/desktop";
import { ops } from "./guides/ops";

// Documentation-based decision aids, not completed product benchmarks.
export const EVALUATION_GUIDES_REVISED = "2026-12-08";
export type EvaluationGuide = {
 title?: string; description?: string;
 heading:string; summary:string;
 revisedAt?: string;
 choices:{name:string;fit:string;tradeoff:string}[];
 checks:{task:string;pass:string}[];
 sources:{label:string;url:string}[];
 next:{label:string;href:string}[];
};
export const EVALUATION_GUIDES: Readonly<Record<string,EvaluationGuide>> = {
  ...audio,
  ...commerce,
  ...design,
  ...desktop,
  ...ops,
  "alternatives/posthog": {
    revisedAt: "2026-12-20",
    title: "PostHog alternatives for product analytics",
    description: "Compare Amplitude, Mixpanel and Heap with four sample users. Check funnel counts, repeated invites and anonymous signups before replacing PostHog.",
    heading: "Test a PostHog alternative with a real signup funnel",
    summary: "Try Amplitude for cohort analysis, Mixpanel for an event-based funnel or Heap for questions about previously captured interactions. If you also use PostHog for flags and session replay, work out what will run those features before you move your analytics.",
    choices: [
      { name: "Amplitude", fit: "Evaluate it when your team needs to compare activation across cohorts.", tradeoff: "Set the same conversion window and counting method before comparing results." },
      { name: "Mixpanel", fit: "Evaluate it when your team works from an explicit event schema and wants event-based funnels.", tradeoff: "Test how anonymous activity joins up with signed-in activity before you move historical data." },
      { name: "Heap", fit: "Evaluate it when your team wants to define funnels from captured interactions.", tradeoff: "Review what is captured and what should be excluded before using production data." },
      { name: "Stay with PostHog", fit: "Keep it as your baseline if analytics, flags and experiments already work together.", tradeoff: "Price and test each replacement separately before comparing the combined result with your current setup." },
    ],
    checks: [
      { task: "Create four synthetic users. All four sign up, three create a project and two of those three invite a teammate. Use the same ordered steps and a 24-hour window in both tools.", pass: "With unique users the expected counts are 4 → 3 → 2. Two of the original four converted, so the signup-to-invite rate is 50%." },
      { task: "Repeat one invite and move the other invite more than 24 hours after signup.", pass: "The duplicate does not add a converter, and the late invite no longer counts. Overall conversion drops to 25%." },
      { task: "Run a separate test in which a visitor goes from anonymous to signed-in midway through the funnel.", pass: "The visitor is counted once and appears in the right funnel step. Check that the event payloads contain no email addresses, tokens or private form text." },
      { task: "Write down projected monthly usage, then check the provider’s billing units, retention and export limits.", pass: "You can estimate the total at normal and peak usage and export the fields your team needs. Price flags and replay separately if you still need them." },
    ],
    sources: [
      { label: "PostHog product analytics", url: "https://posthog.com/docs/product-analytics" },
      { label: "Amplitude funnel conversion rules", url: "https://amplitude.com/docs/analytics/charts/funnel-analysis/funnel-analysis-how-amplitude-computes-conversions" },
      { label: "Mixpanel funnels", url: "https://docs.mixpanel.com/docs/reports/funnels/funnels-overview" },
      { label: "Heap funnel analysis", url: "https://help.heap.io/hc/en-us/articles/37271972717073-Funnel-analysis-overview" },
    ],
    next: [{ label: "Compare tools side by side", href: "/compare-tools" }],
  },
  "alternatives/linear": {
    title: "Linear alternatives for issue tracking and planning",
    description: "Compare Jira, Asana and self-hosted Plane. Try a five-issue import that exposes broken parent links, lost assignees and duplicate tickets.",
    revisedAt: "2026-12-20",
    heading: "Can five issues survive the move?",
    summary: "Try Jira if different teams need different paths from open to closed. Asana makes sense when a launch depends as much on copy approvals as it does on code. Choose Plane if you need to run the tracker yourself and have someone to look after it. If weekly triage is the slow part, time it before moving any data.",
    choices: [
      { name: "Jira", fit: "Use a CSV import with explicit parent references to bring across bugs and subtasks.", tradeoff: "An import can create every row and still lose the hierarchy. Open the parent and count its children." },
      { name: "Asana", fit: "Map a release to a project with owners for engineering, documentation and launch.", tradeoff: "A name like “Review” can occur under several parents. Give the tasks distinct names before mapping dependencies." },
      { name: "Plane", fit: "Consider self-hosting when your team needs to control where project data lives.", tradeoff: "Include the time to restore a backup on a clean instance. Verify that uploaded files survive along with the issues." },
    ],
    checks: [
      { task: "In a trial project, make two parents called Checkout and Receipts. Give each a child called Review. Add one unassigned bug with no parent.", pass: "The export has five distinct IDs. Keep an untouched copy so you can check the import." },
      { task: "Import a copy into a blank workspace. Keep the source ID in a field or in the title if the new tracker generates fresh IDs.", pass: "There are five records. Each Review belongs to the right parent and the bug remains unassigned." },
      { task: "Close just the Checkout review and filter for open reviews.", pass: "Only the Receipts review appears. Its parent and assignee are still correct." },
      { task: "Export the new workspace. Match the rows back to the five original IDs.", pass: "Each original ID appears once. You can reconstruct both parent links without relying on row order." },
    ],
    sources: [
      { label: "Exporting issues from Linear", url: "https://linear.app/docs/exporting-data" },
      { label: "Jira CSV fields and parent references", url: "https://support.atlassian.com/jira-cloud-administration/docs/import-data-from-a-csv-file/" },
      { label: "Asana subtasks and dependencies", url: "https://help.asana.com/s/article/advanced-csv-import-options?language=en_US" },
      { label: "Plane backup and restore", url: "https://developers.plane.so/self-hosting/manage/backup-restore" },
    ],
    next: [{ label: "Linear vs Jira vs Asana", href: "/comparisons/linear-vs-jira-vs-asana" }],
  },
  "alternatives/streamlabs": {
    title: "Streamlabs alternatives for game streams and interviews",
    description: "Compare OBS Studio and Restream Studio for live shows. A short rehearsal separates audio routing problems from internet and encoder trouble.",
    revisedAt: "2026-12-20",
    heading: "What goes wrong when the guest joins?",
    summary: "For a game stream with separate microphone and game audio, start with OBS Studio. For a talk show where guests join through a browser link, try Restream Studio. If your recording sounds fine but viewers hear gaps, check the stream connection before rebuilding your scenes.",
    choices: [
      { name: "OBS Studio", fit: "Record the full mix on track one, the microphone on two and the game on three. An editor can then turn down the game without losing your commentary.", tradeoff: "A typical player may play only one track. Check the separate tracks in an editor before assuming a microphone was silent." },
      { name: "Restream Studio", fit: "Send a guest a studio link and bring them on screen when you are ready. This suits interviews where the speaker has no broadcast software.", tradeoff: "Rehearse with the actual guest device. Ask them to wear headphones and check for echo when you play a clip." },
    ],
    checks: [
      { task: "Record a minute with a visible clock, a microphone and a clip. Clap once at the start and again at the end.", pass: "Both claps line up with your hands. A gap that grows over time points to drift." },
      { task: "Play a short alert while speaking. Then mute your microphone and play the alert again.", pass: "The alert is audible once each time. The mic mute does not silence the rest of the show." },
      { task: "Use a private test broadcast. Switch from the camera to a moving screen and back while watching a muted viewer feed on a second device.", pass: "The audience still sees motion and the correct scene. Compare any stutter with the local recording at the same instant." },
      { task: "Repeat at a lower stream bitrate with the same scene and resolution.", pass: "If only the viewer feed improves, investigate available upload bandwidth. If the local recording also stutters, inspect the capture and encoder load." },
    ],
    sources: [
      { label: "OBS guide to multiple audio tracks", url: "https://obsproject.com/kb/multiple-audio-track-recording-guide" },
      { label: "OBS connection troubleshooting", url: "https://obsproject.com/kb/stream-connection-troubleshooting" },
      { label: "Restream guest invitations", url: "https://support.restream.io/en/articles/8540529-how-to-invite-guests-in-studio" },
    ],
    next: [{ label: "Compare recording options for remote interviews", href: "/alternatives/riverside" }],
  },
  "comparisons/react-vs-vue-vs-svelte": {
    "heading": "Reproduce the same frontend workload",
    "summary": "Use matching functionality, production builds, browser versions, data sets and deployment conditions. Measure the full stack rather than attributing a bundle-size claim from another project to a framework.",
    "choices": [
      {
        "name": "React",
        "fit": "Teams with React components and ecosystem experience.",
        "tradeoff": "Choose routing, data fetching and rendering framework separately."
      },
      {
        "name": "Vue",
        "fit": "Teams comfortable with templates and single-file components.",
        "tradeoff": "Check integration and deployment requirements."
      },
      {
        "name": "Svelte",
        "fit": "Teams evaluating compiled components.",
        "tradeoff": "Check integration coverage and maintenance experience."
      }
    ],
    "checks": [
      {
        "task": "Build an identical searchable, sortable list of 1,000 synthetic items.",
        "pass": "Search, sort, keyboard access and empty states match."
      },
      {
        "task": "Add a detail route, error state, loading state and form validation.",
        "pass": "All implementations pass the same acceptance cases."
      },
      {
        "task": "Measure production bundle transfer and interaction latency on the same device.",
        "pass": "Record bytes, browser settings and repeated median measurements."
      },
      {
        "task": "Introduce a small feature and add regression tests.",
        "pass": "Record time, review effort and changes required."
      },
      {
        "task": "Check accessibility, deployment and upgrade documentation.",
        "pass": "No blocking accessibility or integration issues."
      }
    ],
    "sources": [
      {
        "label": "React documentation",
        "url": "https://react.dev/learn"
      },
      {
        "label": "Vue introduction",
        "url": "https://vuejs.org/guide/introduction"
      },
      {
        "label": "Svelte overview",
        "url": "https://svelte.dev/docs/svelte/overview"
      }
    ],
    "next": [
      {
        "label": "Compare coding environments",
        "href": "/comparisons/cursor-vs-vscode-ai-vs-jetbrains-ai"
      }
    ]
  },
  "comparisons/cursor-vs-vscode-ai-vs-jetbrains-ai": {
    revisedAt: "2026-12-20",
    heading: "Can the editor rename a field without breaking the API?",
    summary: "Start with a sample project that returns an order total in cents. From the same commit, ask each editor to “rename the internal order field total to totalCents, keep the JSON response unchanged and add a test for a free order.” Use the same model where available and record which model ran.",
    choices: [
      { name: "Cursor", fit: "Try it when you want to hand an agent the model change and the tests together.", tradeoff: "Check whether you can spot and reject an unwanted change to the API response while keeping the rest." },
      { name: "VS Code with GitHub Copilot", fit: "Start here if your workspace already has the debugger and extensions your team uses.", tradeoff: "Check that the agent runs the project’s test command with the same settings you use locally." },
      { name: "IntelliJ IDEA with JetBrains AI", fit: "For a Java project, use IntelliJ’s Rename preview to inspect references before applying changes.", tradeoff: "Try the IDE refactor alone first. Then check whether AI assistance adds a useful test." },
    ],
    checks: [
      { task: "Inspect the internal model and each caller.", pass: "The renamed field holds the same amount in cents. The change never multiplies or divides the value." },
      { task: "Run the API test with a 1,250-cent order.", pass: "The response still includes “total” with value 1250. It does not expose “totalCents”." },
      { task: "Try an order for zero cents.", pass: "The test checks for “total” with value 0. A missing field or a null value would fail the test." },
      { task: "Review the diff and run the full suite.", pass: "The original tests still pass without weakening any assertions. The change leaves unrelated files alone." },
    ],
    sources: [
      { label: "Grok Build (formerly Cursor)", url: "https://grok.com/news/cursor-is-now-grok-build" },
      { label: "VS Code agents", url: "https://code.visualstudio.com/docs/agents/overview" },
      { label: "IntelliJ IDEA Rename refactoring", url: "https://www.jetbrains.com/help/idea/rename-refactorings.html" },
      { label: "JetBrains AI Assistant", url: "https://www.jetbrains.com/help/ai-assistant/about-ai-assistant.html" },
    ],
    next: [{ label: "Compare tools side by side", href: "/compare-tools" }],
  },
  "comparisons/linear-vs-jira-vs-asana": {
    "heading": "Run a comparable project-management pilot",
    "summary": "Model one workflow from intake to closure. Treat the trial as a decision experiment rather than a universal ranking of brands.",
    "choices": [
      {
        "name": "Linear",
        "fit": "Issue-driven engineering workflow.",
        "tradeoff": "Verify reporting and permission requirements."
      },
      {
        "name": "Jira",
        "fit": "Configurable issue processes.",
        "tradeoff": "Budget setup and administrative time."
      },
      {
        "name": "Asana",
        "fit": "Cross-functional project tracking.",
        "tradeoff": "Check developer integrations and reporting."
      }
    ],
    "checks": [
      {
        "task": "Create the same backlog and status transitions.",
        "pass": "All required fields and states are represented."
      },
      {
        "task": "Link a code change to a ticket and demonstrate closure.",
        "pass": "Trace work without manual copying."
      },
      {
        "task": "Assign owners, permissions and one dependency.",
        "pass": "Required collaboration works with least privilege."
      },
      {
        "task": "Export the pilot and calculate seat and migration costs.",
        "pass": "Recover required data and meet the budget."
      }
    ],
    sources: [
      { label: "Linking GitHub activity to Linear", url: "https://linear.app/integrations/github" },
      { label: "Jira issue closure requirements", url: "https://support.atlassian.com/jira/kb/mandatory-field-validation-for-issue-closure-in-jira-cloud/" },
      { label: "Asana task types", url: "https://help.asana.com/s/article/different-types-of-tasks" },
    ],
    "next": [
      {
        "label": "Linear alternatives",
        "href": "/alternatives/linear"
      }
    ]
  }
};
export function evaluationGuide(key:string): EvaluationGuide | undefined {
 return Object.prototype.hasOwnProperty.call(EVALUATION_GUIDES,key) ? EVALUATION_GUIDES[key] : undefined;
}
