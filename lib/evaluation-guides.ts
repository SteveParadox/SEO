// Documentation-based decision aids, not completed product benchmarks.
export const EVALUATION_GUIDES_REVISED = "2026-12-08";
export type EvaluationGuide = {
 heading:string; summary:string;
 choices:{name:string;fit:string;tradeoff:string}[];
 checks:{task:string;pass:string}[];
 sources:{label:string;url:string}[];
 next:{label:string;href:string}[];
};
export const EVALUATION_GUIDES: Readonly<Record<string,EvaluationGuide>> = {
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
    "heading": "Test AI coding editors on a controlled repository",
    "summary": "Choose a disposable repository with a known test suite. Pin the baseline commit, editor and model versions. Start each trial from a clean checkout using the same task specification.",
    "choices": [
      {
        "name": "Cursor",
        "fit": "AI-oriented editor and multi-file workflow.",
        "tradeoff": "Review usage limits, data settings and switching costs."
      },
      {
        "name": "VS Code with AI",
        "fit": "Retain the VS Code extension ecosystem.",
        "tradeoff": "Compare the exact extension, model, permissions and plan."
      },
      {
        "name": "JetBrains AI",
        "fit": "Retain IDE navigation, refactoring and language tooling.",
        "tradeoff": "Include the IDE license and AI costs."
      }
    ],
    "checks": [
      {
        "task": "Fix a known bug with a hidden regression test.",
        "pass": "The hidden test and unrelated tests pass."
      },
      {
        "task": "Perform a multi-file refactor with fixed acceptance criteria.",
        "pass": "References update correctly; no unrelated dependency changes."
      },
      {
        "task": "Explain an existing component.",
        "pass": "Cited code paths exist and the explanation matches the repository."
      },
      {
        "task": "Review permissions with a harmless synthetic secret.",
        "pass": "Unapproved actions are prevented; never use actual credentials."
      },
      {
        "task": "Record end-to-end time, rejected changes and cost.",
        "pass": "Include human review and corrections, not just generation time."
      }
    ],
    "sources": [
      {
        "label": "VS Code AI agents",
        "url": "https://code.visualstudio.com/docs/agents/overview"
      },
      {
        "label": "JetBrains AI Assistant",
        "url": "https://www.jetbrains.com/help/ai-assistant/about-ai-assistant.html"
      },
      {
        "label": "Cursor data use",
        "url": "https://cursor.com/data-use"
      },
      {
        "label": "Cursor security",
        "url": "https://cursor.com/security"
      }
    ],
    "next": [
      {
        "label": "React vs Vue vs Svelte",
        "href": "/comparisons/react-vs-vue-vs-svelte"
      }
    ]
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
