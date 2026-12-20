import { usd, type Calculator, type Field, type Result, type Source, type Values } from "./types"

// Round only for display. A single call can cost a fraction of a cent.
function price(amount: number) {
  if (amount > 0 && amount < 0.00000001) return "<$0.00000001"
  return usd(amount, amount < 0.01 ? 8 : amount < 1 ? 5 : 2)
}

type Quote = {
  provider: string
  label: string
  amount: number
  detail: string
  url: string
}

function compare(quotes: Quote[], scope: string): Result {
  const value = price(Math.min(...quotes.map(q => q.amount)))
  // If the difference isn't visible at the displayed precision, don't promote a winner.
  const lowest = quotes.filter(q => price(q.amount) === value)
  const pick = lowest.length === 1 ? lowest[0] : undefined
  const tied = lowest.length === quotes.length ? "All providers" : lowest.map(q => q.provider).join(" and ")
  return {
    label: "Lowest monthly estimate",
    value,
    note: pick
      ? `${pick.label} for ${scope}.`
      : `${tied} show the same total for ${scope}.`,
    rows: quotes.map(({ label, amount, detail, url }) => ({ label, value: price(amount), detail, url })),
    action: pick && { name: `Check ${pick.provider} pricing`, url: pick.url },
  }
}

// Standard paid text inference, USD per million tokens. Short prompts only.
// Source pages checked 2026-12-20. The same records drive presets, reset values and row links.
const apis = [
  {
    id: "openai", name: "OpenAI", url: "https://developers.openai.com/api/docs/pricing",
    models: [
      { label: "GPT-6.1 Terra", input: 1, output: 5 },
      { label: "GPT-6 Luna", input: 0.1, output: 0.5 },
      { label: "GPT-6.3 Astra", input: 8, output: 40 },
    ],
  },
  {
    id: "anthropic", name: "Anthropic", url: "https://platform.claude.com/docs/en/about-claude/pricing",
    models: [
      { label: "Claude Sonnet 5.5", input: 2, output: 10 },
      { label: "Claude Haiku 5.5", input: 0.1, output: 0.5 },
      { label: "Claude Opus 5.5", input: 4, output: 20 },
    ],
  },
  {
    id: "google", name: "Google", url: "https://aistudio.google.com/docs/pricing",
    models: [
      { label: "Gemini Hydrogen", input: 1.5, output: 7.5 },
      { label: "Gemini 3.5 Flash-Lite", input: 0.3, output: 2.5 },
      { label: "Gemini Carbon", input: 4, output: 20 },
    ],
  },
]

function modelFields({ id, name, models }: (typeof apis)[number]): Field[] {
  return [
    {
      key: id, label: `${name} model`, initial: 0, advanced: true,
      options: models.map(({ label, input, output }, value) => ({
        label, value, set: { [id + "Input"]: input, [id + "Output"]: output },
      })),
    },
    {
      key: id + "Input", label: `${name} input`, initial: models[0].input,
      unit: "$/1M", max: 10000, advanced: true,
    },
    {
      key: id + "Output", label: `${name} output`, initial: models[0].output,
      unit: "$/1M", max: 10000, advanced: true,
    },
  ]
}

function source({ name, url }: Source) {
  return { name: name + " pricing", url }
}

function apiQuotes(v: Values): Quote[] {
  return apis.map(({ id, name, url, models }) => {
    const model = models[v[id]]
    const input = v[id + "Input"]
    const output = v[id + "Output"]
    const custom = input !== model.input || output !== model.output
    const promptCost = (v.calls * v.input * input) / 1_000_000
    const responseCost = (v.calls * v.output * output) / 1_000_000
    return {
      provider: name,
      label: model.label,
      amount: promptCost + responseCost,
      detail: `${price(promptCost)} input + ${price(responseCost)} output${custom ? " at your rates" : ""}`,
      url,
    }
  })
}

export function apiTotals(v: Values) {
  return apiQuotes(v).map(({ label: name, amount }) => ({ name, amount }))
}

export const api: Calculator = {
  slug: "ai-api-cost-calculator",
  title: "AI API cost calculator",
  description: "Compare monthly OpenAI, Anthropic and Google Gemini API costs. Enter your call volume and token counts, then change the models or the price per million tokens.",
  fields: [
    {
      key: "calls", label: "API calls per month", initial: 10_000, max: 1_000_000_000, integer: true,
      hint: "Count every billed attempt, including retries.",
    },
    { key: "input", label: "Input tokens per call", initial: 2_000, max: 100_000, integer: true },
    {
      key: "output", label: "Output tokens per call", initial: 500, max: 64_000, integer: true,
      hint: "Include billed reasoning tokens, even if the user sees only the final answer.",
    },
    ...apis.flatMap(modelFields),
  ],
  validate: v => v.input + v.output === 0 ? "Enter the input or output token count for one call." : undefined,
  calculate(v) {
    const quotes = apiQuotes(v)
    const result = compare(quotes, `${v.calls.toLocaleString("en-US")} ${v.calls === 1 ? "call" : "calls"}`)
    if (v.calls === 0) result.note = "No billed calls this month."
    return result
  },
  sources: apis.map(source),
  sections: [
    {
      title: "What 10,000 calls cost",
      body: "At 2,000 input and 500 output tokens per call, the month adds up to 20 million input and 5 million output tokens. GPT-6.1 Terra at $1 and $5 per million costs $20 for the prompts and $25 for the answers. Cutting each answer by 100 tokens saves $5, the same as removing 500 tokens from each prompt.",
    },
    {
      title: "How to use your API logs",
      body: "Divide billed input and output tokens by the number of calls to get two averages. For each, multiply the average by monthly calls, divide by one million and apply the matching rate. Add the two amounts. Each model gets the same counts here. Run a sample on each provider before committing, since identical text can produce different token counts.",
    },
    {
      title: "Which rates apply?",
      body: "The presets use standard paid text rates. This comparison caps input at 100,000 tokens per request because Claude Haiku 5.5 changes price above that point. Calculate longer prompts separately. The estimate excludes caching, batch discounts, separate tool fees and tax. A chat subscription does not enter the calculation.",
    },
  ],
}

// Separate single-GPU instances. Multi-GPU nodes can have different per-card prices.
const clouds = [
  { id: "runpod", name: "Runpod", url: "https://www.runpod.io/product/cloud-gpus" },
  { id: "nebius", name: "Nebius", url: "https://nebius.com/prices" },
  { id: "lambda", name: "Lambda", url: "https://lambda.com/pricing" },
] as const
const cards = [
  { label: "NVIDIA H100 SXM 80 GB", rates: { runpod: 4.39, nebius: 4.50, lambda: 4.89 } },
  { label: "NVIDIA B200 180 GB", rates: { runpod: 8.99, nebius: 8.50, lambda: 7.99 } },
] as const

export const gpu: Calculator = {
  slug: "gpu-cloud-cost-calculator",
  title: "GPU cloud cost calculator",
  description: "Compare NVIDIA H100 and B200 rental costs on Runpod, Nebius and Lambda. Set a schedule and add storage or transfer charges to estimate your monthly GPU bill.",
  fields: [
    {
      key: "card", label: "GPU", initial: 0,
      options: cards.map(({ label, rates }, value) => ({ label, value, set: { ...rates } })),
    },
    {
      key: "instances", label: "Single-GPU instances", initial: 1, min: 1, max: 10_000, integer: true,
      hint: "Each instance follows the same schedule.",
    },
    {
      key: "hours", label: "Billed hours per day", initial: 8, max: 24, unit: "hr",
      hint: "Include setup time and any time the instance stays on between jobs.",
    },
    { key: "days", label: "Days per month", initial: 20, max: 31, integer: true },
    ...clouds.flatMap(({ id, name }): Field[] => [
      { key: id, label: `${name} per GPU`, initial: cards[0].rates[id], unit: "$/hr", advanced: true },
      {
        key: id + "Extra", label: `${name} extras`, initial: 0, unit: "$/mo", advanced: true,
        hint: "Total storage and transfer charges across all instances.",
      },
    ]),
  ],
  calculate(v) {
    const hours = v.instances * v.days * v.hours
    const quotes = clouds.map(({ id, name, url }) => {
      const custom = v[id] !== cards[v.card].rates[id]
      const extras = v[id + "Extra"]
      return {
        provider: name,
        label: name,
        amount: hours * v[id] + extras,
        detail: `${price(v[id])}/GPU-hour${custom ? " (your rate)" : ""}${extras ? " + " + price(extras) + " extras" : ""}`,
        url,
      }
    })
    const schedule = `${hours.toLocaleString("en-US", { maximumFractionDigits: 6 })} GPU-${hours === 1 ? "hour" : "hours"}`
    const result = compare(quotes, schedule)
    if (!hours) result.note = "No GPU hours scheduled. Only monthly extras count."
    return result
  },
  sources: clouds.map(source),
  sections: [
    {
      title: "What does an eight-hour shift cost?",
      body: "One H100 at $4.39 an hour costs $35.12 for eight hours. Over 20 working days that comes to $702.40. Keeping the same instance running around the clock for 30 days costs $3,160.80. Shutting it down after each shift saves $2,458.40 in compute charges.",
    },
    {
      title: "What the hourly price covers",
      body: "Multiply the number of instances by billed hours per day and days per month. Multiply these GPU-hours by each provider’s rate. The presets use on-demand prices for Runpod Secure Cloud, Nebius HGX and Lambda single-GPU instances. Region, availability, attached storage and CPU allocations can differ. Check the quote for your region before renting.",
    },
    {
      title: "When the hourly ranking changes",
      body: "At 160 hours, a rate difference of $0.11 per hour is worth $17.60. A separate $20 disk charge can reverse that lead. Add each provider’s monthly extras once across all instances, including persistent disks that survive shutdown. Taxes and charges you leave out won’t appear in the total.",
    },
  ],
}
