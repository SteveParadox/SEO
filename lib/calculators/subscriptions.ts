import { type Calculator, type Field, type Result, type Values, usd } from "./types";

// US individual web plans, checked 2026-12-20. Annual prices are the full
// invoice amounts, not the rounded monthly equivalents on pricing pages.
const plans = [
  {
    key: "chatgpt", name: "ChatGPT Plus", monthly: 20,
    url: "https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus",
  },
  {
    key: "claude", name: "Claude Pro", monthly: 20, annual: 200,
    url: "https://claude.com/pricing",
  },
  {
    key: "google", name: "Google AI Pro", monthly: 19.99, annual: 199.99,
    url: "https://one.google.com/about/google-ai-plans/?gl=US&hl=en",
  },
  {
    key: "perplexity", name: "Perplexity Pro", monthly: 20, annual: 200,
    url: "https://www.perplexity.ai/hub",
  },
];

const excluded = 0;
const monthly = 1;
const annual = 2;

const billingFields: Field[] = plans.map(({ key, name, annual: annualPrice }) => ({
  key, label: name, initial: monthly,
  options: [
    { label: "Leave out", value: excluded },
    { label: "Monthly", value: monthly },
    ...(annualPrice === undefined ? [] : [{ label: "Annual upfront", value: annual }]),
  ],
}));

const priceFields = plans.flatMap(plan => {
  const price = (period: "monthly" | "annual", initial: number): Field => ({
    key: plan.key + "_" + period,
    label: plan.name + (period === "monthly" ? " per month" : " per year"),
    initial,
    unit: "USD",
    advanced: true,
    visible: v => v[plan.key] !== excluded,
  });
  const fields = [price("monthly", plan.monthly)];
  if (plan.annual !== undefined) fields.push(price("annual", plan.annual));
  return fields;
});

const cents = (value: number) => Math.round(value * 100);
const money = (value: number) => usd(value / 100);

function calculate(v: Values): Result {
  let total = 0;
  let upfront = 0;
  let savings = 0;
  const rows: Result["rows"] = [];
  const selected = plans.filter(p => v[p.key] !== excluded);
  if (!selected.length) {
    return {
      label: "No paid plans", value: usd(0),
      note: "Choose monthly or annual billing for a plan to see its cost.", rows,
    };
  }

  for (const plan of selected) {
    const monthlyPrice = cents(v[plan.key + "_monthly"]);
    const monthTotal = monthlyPrice * v.months;
    const yearPrice = plan.annual === undefined ? undefined : cents(v[plan.key + "_annual"]);
    const prepaid = v[plan.key] === annual && yearPrice !== undefined;
    const cost = prepaid ? yearPrice : monthTotal;
    total += cost;
    upfront += prepaid ? yearPrice : monthlyPrice;

    let detail = prepaid ? "Annual payment." : money(monthlyPrice) + " per month.";
    if (yearPrice === undefined) {
      detail += " Monthly billing only.";
    } else {
      const difference = yearPrice - monthTotal;
      savings += cost - Math.min(yearPrice, monthTotal);
      if (difference === 0) detail += " Both schedules cost the same.";
      else if (difference > 0) detail += " Monthly billing saves " + money(difference) + ".";
      else detail += " Annual billing saves " + money(-difference) + ".";
    }
    rows.push({ label: plan.name, value: money(cost), detail, url: plan.url });
  }

  const months = v.months === 1 ? "1 month" : v.months + " months";
  if (v.months > 1) {
    rows.push({ label: "Average per month of use", value: money(total / v.months) });
  }
  let note = money(upfront) + " due at signup" + (selected.length === 1 ? "." : " if all plans start together.");
  if (savings > 0) note += " Changing the billing schedule saves " + money(savings) + ".";
  return {
    label: "Total for " + months,
    value: money(total),
    note,
    rows,
    action: selected.length === 1
      ? { name: "Check " + selected[0].name + " pricing", url: selected[0].url }
      : undefined,
  };
}

export const subscriptions: Calculator = {
  slug: "ai-subscription-comparison",
  title: "AI subscription cost calculator",
  description: "Compare ChatGPT Plus, Claude Pro, Google AI Pro and Perplexity Pro. Pick the plans you need and see when annual billing costs less than paying monthly.",
  fields: [
    {
      key: "months", label: "Months you’ll use the plans", initial: 12,
      min: 1, max: 12, integer: true,
      hint: "Choose 1 to 12 months. Annual plans charge the full year upfront.",
    },
    ...billingFields,
    ...priceFields,
  ],
  validate: v => {
    for (const field of priceFields) {
      const amount = v[field.key];
      if (field.visible?.(v) && cents(amount) / 100 !== amount) {
        return "Enter " + field.label + " with at most two decimal places.";
      }
    }
  },
  calculate,
  sources: plans.map(({ name, url }) => ({ name, url })),
  sections: [
    {
      title: "When does Claude Pro’s annual plan pay off?",
      body: "At $20 a month, nine months cost $180. Paying $200 upfront costs $20 more for the same project. The two options tie at ten months. If you keep Claude for a full year, the annual plan saves $40.",
    },
    {
      title: "Which subscription could you drop?",
      body: "Take a task you paid for last week, such as finding sources for a report. Try it in the other app you already pay for. If you can still verify every claim in the time you have, choose “Leave out” for the first plan to see what you could save at renewal.",
    },
    {
      title: "What if you only need a second app for two months?",
      body: "Run the calculation twice if the plans cover different periods. Twelve months of ChatGPT Plus cost $240. Two months of Perplexity Pro for a research project add $40. That’s $280 in all, compared with $480 to keep both on monthly billing all year.",
    },
    {
      title: "What the total includes",
      body: "The calculator adds each monthly price times the months of use and each annual charge once. It assumes you start fresh and stop monthly renewals when the project ends. Prices are for individual US web plans in USD. Adjust the rates for your checkout price. Taxes, trials, extra credits and API calls are excluded.",
    },
  ],
};
