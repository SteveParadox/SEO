// Documentation-based decision aids, not completed product benchmarks.
export const EVALUATION_GUIDES_REVISED = "2026-12-08";
export type EvaluationGuide = {
 heading:string; summary:string;
 revisedAt?: string;
 choices:{name:string;fit:string;tradeoff:string}[];
 checks:{task:string;pass:string}[];
 sources:{label:string;url:string}[];
 next:{label:string;href:string}[];
};
export const EVALUATION_GUIDES: Readonly<Record<string,EvaluationGuide>> = {
  "alternatives/posthog": {
    revisedAt: "2026-12-11",
    heading: "Test a PostHog alternative with a real signup funnel",
    summary: "Start with the part of PostHog you want to replace. If it’s product analytics, move one funnel first and check that the numbers still mean the same thing. Feature flags, session replay and experiments have their own migration checks.",
    choices: [
      { name: "Amplitude", fit: "Evaluate it when your team needs to compare activation across cohorts.", tradeoff: "Set the same conversion window and counting method before comparing results." },
      { name: "Mixpanel", fit: "Evaluate it when your team works from an explicit event schema and wants event-based funnels.", tradeoff: "Test how anonymous activity joins up with signed-in activity before you move historical data." },
      { name: "Heap", fit: "Evaluate it when your team wants to define funnels from captured interactions.", tradeoff: "Review what is captured and what should be excluded before using production data." },
      { name: "Stay with PostHog", fit: "Keep it as your baseline if analytics, flags and experiments already work together.", tradeoff: "Price and test each replacement separately before comparing the combined result with your current setup." },
    ],
    checks: [
      { task: "Create four synthetic users. All four sign up, three create a project and two of those three invite a teammate. Use the same ordered steps and a 24-hour window in both tools.", pass: "Count unique users: 4 → 3 → 2. Overall conversion is 50%, not 2 divided by 3. This is the expected result for the sample, not a measured vendor result." },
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
    "heading": "Choose a Linear alternative with a real migration trial",
    "summary": "Separate the actual constraint (workflow, cross-team coordination, data ownership or cost) from familiarity. Test a disposable workspace before moving an entire backlog.",
    "choices": [
      {
        "name": "Jira",
        "fit": "Configurable issue workflows and permissions.",
        "tradeoff": "Include administration and training costs."
      },
      {
        "name": "Asana",
        "fit": "Cross-functional project coordination.",
        "tradeoff": "Check engineering integrations and issue history."
      },
      {
        "name": "Plane",
        "fit": "Evaluate self-hosted issue tracking.",
        "tradeoff": "Include backups, upgrades and operator time."
      },
      {
        "name": "Stay with Linear",
        "fit": "Existing issue-driven workflow already meets needs.",
        "tradeoff": "Measure the actual bottleneck before switching."
      }
    ],
    "checks": [
      {
        "task": "Export 20 representative issues and import into a disposable workspace.",
        "pass": "All required titles, owners, status values and identifiers survive; document unmapped fields."
      },
      {
        "task": "Test a Git-linked update and a cross-team dependency.",
        "pass": "No duplicate tickets or manual reconciliation."
      },
      {
        "task": "Invite a test guest and restrict a project.",
        "pass": "Guest cannot view restricted data."
      },
      {
        "task": "Time triage and planning with representative users.",
        "pass": "Meet your agreed time budget without help."
      },
      {
        "task": "Export the pilot and calculate seats, migration and operating costs.",
        "pass": "Required data is recoverable and total cost fits the budget."
      }
    ],
    "sources": [
      {
        "label": "Linear issue import",
        "url": "https://linear.app/docs/import-issues"
      },
      {
        "label": "Linear data export",
        "url": "https://linear.app/docs/exporting-data"
      },
      {
        "label": "Jira migration guide",
        "url": "https://linear.app/docs/jira-to-linear"
      }
    ],
    "next": [
      {
        "label": "Linear vs Jira vs Asana",
        "href": "/comparisons/linear-vs-jira-vs-asana"
      },
      {
        "label": "Compare tools",
        "href": "/compare-tools"
      }
    ]
  },
  "alternatives/streamlabs": {
    "heading": "Evaluate a streaming setup before switching",
    "summary": "Use the same machine, capture source, resolution, frame rate, bitrate and encoder. Change one variable at a time. Separate network dropped frames from rendering and encoding lag.",
    "choices": [
      {
        "name": "OBS Studio",
        "fit": "Local capture and fine-grained scene and encoder control.",
        "tradeoff": "Allow time to recreate scenes, alerts and audio."
      },
      {
        "name": "Stay with Streamlabs",
        "fit": "Existing integrated creator workflows already meet requirements.",
        "tradeoff": "Check whether paid extras are necessary."
      },
      {
        "name": "Browser-based streaming",
        "fit": "Remote guests and lightweight workflows.",
        "tradeoff": "Test upload bandwidth, recording exports and guest audio."
      }
    ],
    "checks": [
      {
        "task": "Recreate one scene with camera, microphone, screen and alert.",
        "pass": "All sources are visible and audible."
      },
      {
        "task": "Record for 15 minutes at identical encoder settings.",
        "pass": "Playback is intact and lag meets your declared threshold."
      },
      {
        "task": "Run a private stream and inspect connection statistics.",
        "pass": "Distinguish network loss from encoding lag."
      },
      {
        "task": "Replay the result and check sync, transitions and text.",
        "pass": "No material sync or visibility problems."
      },
      {
        "task": "Back up scenes and restore them in a clean profile.",
        "pass": "Recover a usable configuration without rebuilding it."
      }
    ],
    "sources": [
      {
        "label": "OBS encoding troubleshooting",
        "url": "https://obsproject.com/kb/encoding-performance-troubleshooting/"
      },
      {
        "label": "OBS help",
        "url": "https://obsproject.com/help"
      }
    ],
    "next": [
      {
        "label": "Browse alternatives",
        "href": "/alternatives"
      },
      {
        "label": "Compare tools",
        "href": "/compare-tools"
      }
    ]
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
      { label: "Cursor coding agent", url: "https://cursor.com/" },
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
    "sources": [
      {
        "label": "Linear import documentation",
        "url": "https://linear.app/docs/import-issues"
      },
      {
        "label": "Linear Jira migration guide",
        "url": "https://linear.app/docs/jira-to-linear"
      }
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
