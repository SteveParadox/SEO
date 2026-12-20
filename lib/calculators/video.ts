import { usd, type Calculator, type Field, type Result, type Values } from "./types"

type Mode = { name: string; rate: number; min: number; max: number }
type Plan = { name: string; price: number; credits: number }
type VideoSettings = { modes: Mode[]; plans: Plan[]; balance: number; clips: number; takes: number }

const units = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 3 })
const credits = (n: number) => units(n) + (n === 1 ? " credit" : " credits")
const money = (n: number) => n > 0 && n < 0.01 ? "<$0.01" : usd(n)

function videoCalculator(
  page: Omit<Calculator, "fields" | "validate" | "calculate">,
  settings: VideoSettings,
  action: NonNullable<Result["action"]>,
  showDollars: boolean,
): Calculator {
  const { modes, plans } = settings
  // Keep custom subscriptions and one-time top-ups separate. Only packs round up.
  const pack = plans.length + 1
  const customPrice = (v: Values) => v.plan === 0 || v.plan === pack
  const fields: Field[] = [
    { key: "mode", label: "Video settings", initial: 1, options: [
      ...modes.map((m, i) => ({ value: i + 1, label: m.name })),
      { value: 0, label: "Use my own credit quote" },
    ] },
    { key: "seconds", label: "Length of one clip", unit: "sec", initial: 5, min: 1, max: 45, integer: true, visible: v => v.mode !== 0 },
    { key: "quote", label: "Credits per generation", initial: modes[0].rate * 5, min: 0.001, max: 100000, visible: v => v.mode === 0,
      hint: "Use the quote for one full clip at your chosen length." },
    { key: "clips", label: "Clips to keep", initial: settings.clips, min: 1, max: 10000, integer: true },
    { key: "takes", label: "Paid takes per clip", initial: settings.takes, min: 1, max: 100, integer: true,
      hint: "Count the first take and any paid retries." },
    { key: "balance", label: "Credits available now", initial: settings.balance, hint: "Use your remaining balance, even if you change the pricing below." },
    { key: "plan", label: "Credit price for this estimate", initial: 1, options: [
      ...plans.map((p, i) => ({ value: i + 1, label: p.name + " · " + usd(p.price) + " / " + units(p.credits) })),
      { value: 0, label: "My subscription price" },
      { value: pack, label: "My credit pack price" },
    ], hint: "Presets use monthly renewal prices. Enter your own price for discounts or top-ups." },
    { key: "price", label: "Plan or pack price", initial: plans[0].price, unit: "USD", visible: customPrice },
    { key: "allowance", label: "Credits included", initial: plans[0].credits, min: 1, integer: true, visible: customPrice },
    { key: "extras", label: "Additional paid takes", initial: 0, max: 10000, integer: true, advanced: true,
      hint: "Add individual retakes for difficult shots, once for the whole project." },
  ]

  return {
    ...page, fields,
    validate(v) {
      const mode = modes[v.mode - 1]
      if (v.mode !== 0 && !mode) return "Choose a video setting or enter a custom quote."
      if (!customPrice(v) && !plans[v.plan - 1]) return "Select a credit price."
      if (customPrice(v) && Number(v.price.toFixed(2)) !== v.price) return "Enter a dollar price with up to two decimal places."
      if (mode && (v.seconds < mode.min || v.seconds > mode.max)) {
        return "Choose a clip length between " + mode.min + " and " + mode.max + " seconds for " + mode.name + "."
      }
      const amounts = v.mode === 0 ? [v.balance, v.quote] : [v.balance]
      if (amounts.some(n => Number(n.toFixed(3)) !== n)) return "Enter credits with up to three decimal places."
    },
    calculate(v: Values) {
      const mode = modes[v.mode - 1]
      const plan = plans[v.plan - 1] ?? { name: "Custom", price: v.price, credits: v.allowance }
      // Count thousandths so that a 0.3 balance covers exactly three 0.1-credit takes.
      const rate = Math.round((mode ? mode.rate * v.seconds : v.quote) * 1000)
      const balance = Math.round(v.balance * 1000)
      const attempts = v.clips * v.takes + v.extras
      const used = attempts * rate
      const cost = (used / 1000) * plan.price / plan.credits
      const capacity = Math.max(0, Math.floor((balance - v.extras * rate) / (rate * v.takes)))
      const gap = (balance - used) / 1000
      const packs = Math.max(0, Math.ceil((used - balance) / (plan.credits * 1000)))
      const note = units(attempts) + (attempts === 1 ? " paid take" : " paid takes") + " × " + credits(rate / 1000)
        + (mode ? " (" + units(mode.rate) + " per second)." : " per clip at your quoted rate.")
      return {
        label: showDollars ? "Value of credits used" : "Project credits",
        value: showDollars ? money(cost) : credits(used / 1000),
        note,
        rows: [
          showDollars
            ? { label: "Project credits", value: credits(used / 1000) }
            : { label: "Value of credits used", value: money(cost) },
          { label: "Cost per clip kept", value: money(cost / v.clips) },
          { label: "Clips your balance covers", value: units(capacity),
            detail: v.extras ? "After reserving the additional paid takes." : undefined },
          { label: gap < 0 ? "Shortfall" : "Balance after project", value: credits(Math.abs(gap)) },
          ...(v.plan === pack ? [{
            label: "Top-up cost", value: money(packs * plan.price),
            detail: units(packs) + (packs === 1 ? " pack" : " packs") + " needed after using your current balance.",
          }] : []),
          { label: "Price basis", value: usd(plan.price) + " / " + units(plan.credits),
            detail: "This allocates the price across all included credits. Your bill depends on the plan or packs you buy." },
        ],
        warning: gap < 0 && v.plan !== pack
          ? "Your balance is short by " + credits(-gap) + ". Check top-up prices before you start."
          : undefined,
        action,
      }
    },
  }
}

const klingMode = (name: string, rate: number): Mode => ({ name: "3.0 · " + name, rate, min: 3, max: 15 })
const seedance = (name: string, rate: number): Mode => ({ name: "Seedance 2.6 " + name, rate, min: 4, max: 30 })

export const kling = videoCalculator({
  slug: "kling-credit-calculator",
  title: "Kling AI credit calculator",
  description: "See how many Kling clips your credits cover. Budget for resolution, native audio and retakes, or enter the quote from your Kling generation screen.",
  sources: [
    { name: "Kling 3.0 video and audio rates", url: "https://kling.ai/quickstart/klingai-video-3-model-user-guide" },
    { name: "Kling 4K rate and sample membership prices", url: "https://kling.ai/blog/kling-video-3-0-credit-cost-guide" },
  ],
  sections: [
    { title: "What can 66 Kling credits buy?", body: "A silent five-second Kling 3.0 clip at 720p uses 30 credits. You can make two and have six credits left. Turn on native audio and each take costs 45 credits. Your balance now covers one take, with 21 credits left." },
    { title: "When to use your own quote", body: "The presets use Kling’s published 3.0 web rates. Multiply seconds by credits per second, then by the number of paid takes. Voice control adds two credits per second to native audio. For Kling 4.0, 4.5 or a promotion, enter the full credit quote shown before generation. API units and credits on other sites have different prices." },
    { title: "What does a retake cost?", body: "At 1080p with native audio, a five-second take costs 60 credits. If only one scene needs a second try, add one extra take under advanced settings. Raising the takes per clip to two would budget for filming every scene twice." },
  ],
}, {
  modes: [
    klingMode("720p, silent", 6), klingMode("720p, native audio", 9), klingMode("720p, audio + voice control", 11),
    klingMode("1080p, silent", 8), klingMode("1080p, native audio", 12), klingMode("1080p, audio + voice control", 14),
    klingMode("4K", 30),
  ],
  plans: [
    { name: "Standard", price: 8.8, credits: 660 }, { name: "Pro", price: 32.56, credits: 3000 },
    { name: "Premier", price: 80.96, credits: 8000 }, { name: "Ultra", price: 159.99, credits: 26000 },
  ],
  balance: 66, clips: 2, takes: 1,
}, { name: "Check your quote in Kling", url: "https://kling.ai/app/" }, false)

export const higgsfield = videoCalculator({
  slug: "higgsfield-video-cost-calculator",
  title: "Higgsfield video cost calculator",
  description: "Estimate the cost of a video on Higgsfield. Compare Seedance and Kling credit use, include rejected takes and check whether your balance covers the shoot.",
  sources: [
    { name: "Higgsfield US plan prices and allowances", url: "https://higgsfield.ai/pricing.md" },
    { name: "Higgsfield credit packs and API billing", url: "https://higgsfield.ai/blog/higgsfield-pricing-explained" },
    { name: "Seedance 2.6 and Flash rates", url: "https://higgsfield.ai/blog/how-to-make-videos-with-seedance-2-6" },
    { name: "Kling 4.5 draft and 1080p rates", url: "https://higgsfield.ai/blog/kling-4-5-on-higgsfield" },
  ],
  sections: [
    { title: "How much does a 30-second reel cost?", body: "Six five-second scenes at two takes each require 60 seconds of generation. Seedance 2.6 at 720p uses eight credits per second, so the reel needs 480 credits. That works out to $23.60 of a $59 Plus renewal with 1,200 credits." },
    { title: "When are drafts worth it?", body: "Two 15-second Kling 4.5 renders at 1080p use 75 credits. Trying the same shot once at 480p before a single 1080p render uses 15 + 37.5 = 52.5 credits. Run the draft and final settings separately if you mix resolutions." },
    { title: "What will you actually pay?", body: "Multiply credits used by the plan price divided by its full allowance. Using only half the credits still costs the full subscription. Confirm that your plan includes the model, and exclude free or unlimited takes. For other models, enter the quote on the Generate button. The Higgsfield API has separate billing." },
  ],
}, {
  modes: [
    seedance("· 720p", 8), seedance("· 1080p", 18), seedance("· 4K", 32),
    seedance("Flash · 720p", 3), seedance("Flash · 1080p", 6),
    { name: "Kling 4.5 · 480p draft", rate: 1, min: 3, max: 45 },
    { name: "Kling 4.5 · 1080p", rate: 2.5, min: 3, max: 45 },
  ],
  plans: [
    { name: "Plus", price: 59, credits: 1200 }, { name: "Ultra", price: 129, credits: 3000 },
    { name: "Ultra", price: 250, credits: 6000 }, { name: "Ultra", price: 375, credits: 9000 },
  ],
  balance: 1200, clips: 6, takes: 2,
}, { name: "Check Higgsfield plans", url: "https://higgsfield.ai/pricing" }, true)
