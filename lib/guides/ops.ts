import type { EvaluationGuide } from "../evaluation-guides";

export const ops: Record<string, EvaluationGuide & { title: string; description: string }> = {
  "alternatives/helicone": {
    title: "Helicone alternatives for LLM routing and retries",
    description: "Compare LiteLLM and Portkey for replacing Helicone’s AI gateway. Trace a failed request through a fallback and check for duplicate calls.",
    revisedAt: "2026-12-20",
    heading: "Which provider gets the second call?",
    summary: "LiteLLM lets you define a group of model deployments and choose another group if it fails. Portkey lets several apps share a routing policy. If your app sends requests through Helicone, moving the logs alone leaves a gap. Something still has to decide where to send a request when the first provider is busy.",
    choices: [
      {
        name: "LiteLLM",
        fit: "Use it when you want to retry another deployment of the same model before switching models. LiteLLM can retry inside a group, then fall back to a different group.",
        tradeoff: "Check which deployments belong to each group. Two endpoints under the same quota can both refuse the request.",
      },
      {
        name: "Portkey",
        fit: "Use a shared gateway configuration when several apps need the same fallback rules. You can attach a default configuration to an API key.",
        tradeoff: "An edit to a shared policy can affect every app using it. Test a separate copy on one app first.",
      },
    ],
    checks: [
      {
        task: "In a test environment, have a mock primary provider return a rate limit error and a backup return a reply. Turn off client retries and allow one fallback.",
        pass: "The mock servers see two calls in total. The app receives one reply and the logs identify which provider served it.",
      },
      {
        task: "Have both providers fail. Set the gateway to make at most two attempts per client request. Allow the client one retry.",
        pass: "The servers see at most four calls. If four is too many for one user action, reduce the retry limit in one layer.",
      },
      {
        task: "Interrupt a streamed reply after the first sentence reaches the app.",
        pass: "The app marks the reply as incomplete or restarts it cleanly. The reader never sees two answers spliced together.",
      },
      {
        task: "Return a known usage record from the backup, with 800 input tokens and 120 output tokens. The primary rejects the call before processing it.",
        pass: "The usage report attributes 920 tokens to the backup and keeps the failed attempt visible without counting those tokens twice.",
      },
    ],
    sources: [
      { label: "How Helicone routes and logs calls", url: "https://docs.helicone.ai/getting-started/quick-start" },
      { label: "LiteLLM request routing and retries", url: "https://docs.litellm.ai/docs/proxy/architecture" },
      { label: "Portkey gateway configurations", url: "https://portkey.ai/docs/aigw/product/ai-gateway/configs" },
    ],
    next: [],
  },
  "alternatives/langfuse": {
    title: "Langfuse alternatives for tracing and evaluation",
    description: "Compare LangSmith and Arize Phoenix with a four-case test. Find a regression that an average score would hide before moving your Langfuse datasets.",
    revisedAt: "2026-12-20",
    heading: "Two prompts score 75%. Which one broke refunds?",
    summary: "LangSmith is useful when you regularly rerun a subset of a large test set. Arize Phoenix is a good candidate if you want to host traces and experiments yourself. Before moving from Langfuse, check whether the new report can tell you which individual answers changed even when the overall score stayed flat.",
    choices: [
      {
        name: "LangSmith",
        fit: "Save difficult examples in a dataset split and rerun that split when you edit the prompt. A support team could isolate refund requests without copying the full dataset.",
        tradeoff: "A score from that split answers a narrower question. Keep a full run for release decisions so improvements on refunds cannot hide mistakes elsewhere.",
      },
      {
        name: "Arize Phoenix",
        fit: "Turn a failed trace into a dataset example and run an experiment against it. A self-hosted instance can store the results in your own database.",
        tradeoff: "Plan for database backups and retention. A self-hosted trace store still leaves you responsible for where the model calls send their inputs.",
      },
    ],
    checks: [
      {
        task: "Create four support tickets with stable IDs. The correct labels in order are refund, delivery, billing and account. Score exact label matches.",
        pass: "Each ID points to its own expected label. You can change the display order without changing which answer gets scored.",
      },
      {
        task: "Use fixed outputs for a dry run. Version A gets only delivery wrong. Version B fixes delivery but sends the refund ticket to billing.",
        pass: "Each version scores 3 out of 4. The comparison identifies both the delivery improvement and the refund regression.",
      },
      {
        task: "Open the failed refund case. Give the two versions different prompt identifiers and record the same policy lookup in both traces.",
        pass: "You can tell which prompt produced the mistake and verify that both versions saw the same policy text.",
      },
      {
        task: "Repeat version B with the account ticket timing out. Check how the report handles a missing prediction.",
        pass: "The report accounts for two correct labels, one wrong label and one timeout. If it shows 2 out of 3, the excluded case is easy to find.",
      },
    ],
    sources: [
      { label: "Langfuse datasets and expected outputs", url: "https://langfuse.com/docs/evaluation/experiments/datasets" },
      { label: "Running LangSmith evaluations on a dataset split", url: "https://docs.langchain.com/langsmith/manage-datasets" },
      { label: "Phoenix tracing, experiments and self-hosting", url: "https://arize.com/docs/phoenix" },
    ],
    next: [],
  },
  "alternatives/mixpanel": {
    title: "Mixpanel alternatives for retention analysis",
    description: "Compare Amplitude and PostHog with four sample users. See why the same activity can produce 25% or 50% day-one retention after a Mixpanel migration.",
    revisedAt: "2026-12-20",
    heading: "Why did day-one retention double?",
    summary: "Try Amplitude if the question is how to count a day. Try PostHog if you need to inspect the people behind a number in a retention table. A change from 25% to 50% can come entirely from counting people who returned later in the week. Check the definition in your saved Mixpanel report before comparing charts.",
    choices: [
      {
        name: "Amplitude",
        fit: "Compare calendar dates with rolling 24-hour windows. A signup ten minutes before midnight followed by a return ten minutes after midnight crosses a calendar day in just twenty minutes.",
        tradeoff: "Amplitude defaults to rolling windows. For a calendar report, match the time zone as well as the date range.",
      },
      {
        name: "PostHog",
        fit: "Open a retention cell to see which users qualified. That makes it possible to investigate a discrepancy one user at a time.",
        tradeoff: "Check the denominator on multi-day charts. PostHog can compare returns with the original cohort or with the previous period.",
      },
    ],
    checks: [
      {
        task: "Use four test accounts that first signed up on Monday at noon UTC. Use an export as the return event. Ana exports twice on Tuesday, Ben once on Thursday, and the other two never export.",
        pass: "The starting group has four unique accounts. The completed week has three exports from two people.",
      },
      {
        task: "Count accounts that exported exactly one calendar day after signup. Use the original group as the denominator.",
        pass: "Only Ana qualifies. Her second export leaves Tuesday’s retention at 1 out of 4, or 25%.",
      },
      {
        task: "Change the return rule to on or after day one, keeping the end of the week fixed.",
        pass: "Ben now qualifies too. The same events give 2 out of 4, or 50%.",
      },
      {
        task: "In a separate group, sign up ten minutes before midnight on Monday and export twenty minutes later. Set the report to UTC and use UTC for both events.",
        pass: "Calendar dates put the Tuesday export on day one. With rolling 24-hour windows, it falls on day zero.",
      },
    ],
    sources: [
      { label: "Mixpanel retention criteria", url: "https://docs.mixpanel.com/docs/reports/retention" },
      { label: "How Amplitude defines a day", url: "https://amplitude.com/docs/analytics/charts/retention-analysis/retention-analysis-time" },
      { label: "PostHog retention periods and reference groups", url: "https://posthog.com/docs/product-analytics/retention" },
    ],
    next: [{ label: "Check a signup funnel before leaving PostHog", href: "/alternatives/posthog" }],
  },
  "alternatives/make": {
    title: "Make.com alternatives for multi-step automations",
    description: "Compare Make credits, Zapier tasks and n8n executions for a 12-item order. Check the cost of loops and how to retry without duplicating records.",
    revisedAt: "2026-12-20",
    heading: "How much work does one order create?",
    summary: "For orders with many line items, price n8n by workflow execution. For a simple handoff between two apps, count Zapier’s successful actions. The distinction matters when one order contains 12 products and your automation writes a separate row for each one.",
    choices: [
      {
        name: "n8n",
        fit: "On an execution-based plan, one workflow run can process all 12 products in one execution. Keep the loop inside that run.",
        tradeoff: "Check what the source app sends. If it triggers your workflow once per product, those 12 runs count separately.",
      },
      {
        name: "Zapier",
        fit: "If the destination accepts the whole order in one standard action, a Classic Zap can record it in one task.",
        tradeoff: "Looping itself uses no tasks, but a standard row creation action inside the loop uses 12 tasks for 12 successful writes.",
      },
    ],
    checks: [
      {
        task: "Send one sample order with 12 line items into a test sheet. In Make, start counting at the iterator and use one standard row creation module after it.",
        pass: "This part of the scenario uses 13 credits. Splitting the array costs one and the writes cost 12. Count the trigger and any other modules separately.",
      },
      {
        task: "Include the same product twice on different lines, each with a distinct line ID. Compare the output with the order.",
        pass: "The sheet contains 12 rows, including both purchases of that product. Each row carries its order ID and line ID.",
      },
      {
        task: "Make one row fail validation, correct it and rerun the order. Use the order ID and line ID together to match existing records.",
        pass: "The corrected sheet still contains exactly 12 rows. Record how many successful writes ran again during recovery.",
      },
      {
        task: "Estimate a month with 100 identical orders before retries. Assume one run per order and one standard write per line.",
        pass: "Compare 1,300 Make credits for the iterator and writes, 1,200 Zapier tasks for the writes, or 100 n8n executions. Add any extra billable steps before comparing plan prices.",
      },
    ],
    sources: [
      { label: "Make credits for iterators and actions", url: "https://help.make.com/how-features-use-credits" },
      { label: "n8n workflow execution pricing", url: "https://n8n.io/pricing/" },
      { label: "How Zapier counts tasks", url: "https://help.zapier.com/hc/en-us/articles/8496196837261-How-is-task-usage-measured-in-Zapier" },
      { label: "Looping by Zapier and task usage", url: "https://help.zapier.com/hc/en-us/articles/42969233918477-Understanding-Looping-by-Zapier" },
    ],
    next: [{ label: "Compare Zapier, Make and n8n", href: "/comparisons/zapier-vs-make-vs-n8n" }],
  },
};
