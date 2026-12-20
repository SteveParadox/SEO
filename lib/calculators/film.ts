import { defaults, usd, type Calculator, type Values } from "./types";
import { higgsfield, kling } from "./video";

// Each video calculator's initial quote is for one default-length take.
// Reuse that mode, its duration limits and its plan, including future rate edits.
function preset(label: string, calculator: Calculator) {
  const initial = defaults(calculator);
  return {
    label, calculator, initial,
    creditsPerSecond: initial.quote / initial.seconds,
    action: calculator.calculate(initial).action,
  };
}

const presets = [
  preset("Kling 3.0 · 720p silent · Standard", kling),
  preset("Higgsfield · Seedance 2.6 720p · Plus", higgsfield),
];
const ownQuote = (v: Values) => v.generator === 0;
const runtime = (v: Values) => v.minutes * 60 + v.seconds;
const units = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 3 });
const money = (n: number) => n > 0 && n < 0.01 ? "<$0.01" : usd(n);

function duration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (!minutes) return rest + " sec";
  return units(minutes) + " min" + (rest ? " " + rest + " sec" : "");
}

export const film: Calculator = {
  slug: "ai-video-production-cost-calculator",
  title: "AI video production cost calculator",
  description: "Budget an AI movie from its finished length. See how trimming, retakes, editing and sound affect the total cost and the price per finished minute.",
  sources: [...kling.sources, ...higgsfield.sources.slice(0, 3)],
  fields: [
    { key: "minutes", label: "Finished minutes", initial: 10, max: 360, integer: true },
    { key: "seconds", label: "Extra seconds", initial: 0, max: 59, integer: true },
    { key: "generator", label: "Video pricing", initial: 1, options: [
      ...presets.map(({ label }, i) => ({ value: i + 1, label })),
      { value: 0, label: "My own price per take" },
    ] },
    { key: "clip", label: "Generated clip length", unit: "sec", initial: 5, min: 1, max: 120, integer: true },
    { key: "trim", label: "Trim per kept clip", unit: "sec", initial: 0, max: 120 },
    { key: "price", label: "Price for one full clip", unit: "USD", initial: 0.4, max: 10000, visible: ownQuote,
      hint: "The sample price covers a five-second silent Kling take. Enter your quote for the length above." },
    { key: "takes", label: "Paid takes per shot", initial: 2, min: 1, max: 100, integer: true,
      hint: "Count the first take. If you retry only a few shots, enter 1 and add those retries below." },
    { key: "covered", label: "Footage already covered", unit: "sec", initial: 0, integer: true, advanced: true,
      hint: "Include titles, stock footage and any other seconds you won’t generate." },
    { key: "extras", label: "Extra paid takes", initial: 0, max: 10000, integer: true, advanced: true,
      hint: "Add individual retakes once for the whole project." },
    { key: "hours", label: "Editing time", unit: "hr", initial: 0, max: 10000, advanced: true },
    { key: "hourly", label: "Editing per hour", unit: "USD", initial: 0, max: 10000, advanced: true },
    { key: "other", label: "Other production costs", unit: "USD", initial: 0, advanced: true,
      hint: "Add the total for sound, music licences, upscaling and other expenses." },
  ],
  validate(v) {
    if (!runtime(v)) return "Enter at least one second of finished video.";
    if (v.covered >= runtime(v)) return "Leave at least one second of the film to generate.";
    if (v.trim >= v.clip) return "Trim less than the full clip length.";
    if (Number(v.trim.toFixed(1)) !== v.trim) return "Enter trim time to the nearest tenth of a second.";
    if ([v.hourly, v.other].some(n => Number(n.toFixed(2)) !== n)) return "Use up to two decimal places for editing rates and other costs.";
    if (ownQuote(v)) {
      if (Number(v.price.toFixed(4)) !== v.price) return "Use up to four decimal places for the price per take.";
    } else {
      const choice = presets[v.generator - 1];
      if (!choice) return "Select a video pricing option.";
      return choice.calculator.validate?.({ ...choice.initial, seconds: v.clip });
    }
  },
  calculate(v) {
    const choice = presets[v.generator - 1];
    const finished = runtime(v);
    // Count tenths as integers. A partial final shot still costs a full take.
    const usable = v.clip * 10 - Math.round(v.trim * 10);
    const shots = Math.ceil((finished - v.covered) * 10 / usable);
    const attempts = shots * v.takes + v.extras;
    const generated = attempts * v.clip;
    const credits = choice ? generated * choice.creditsPerSecond : 0;
    const render = choice ? credits * choice.initial.price / choice.initial.allowance : attempts * v.price;
    const edit = v.hours * v.hourly;
    const total = render + edit + v.other;
    const retries = attempts - shots;
    const basis = choice
      ? units(credits) + " credits at " + usd(choice.initial.price) + " per " + units(choice.initial.allowance) + "."
      : usd(v.price, 4) + " per full take.";
    return {
      label: "Estimated production cost",
      value: money(total),
      note: duration(finished) + " finished. " + duration(generated) + " generated across " + units(attempts) + (attempts === 1 ? " paid take." : " paid takes."),
      rows: [
        { label: "Shots to generate", value: units(shots),
          detail: units(usable / 10) + (usable === 10 ? " usable second" : " usable seconds") + " per shot. " + units(retries) + (retries === 1 ? " retake included." : " retakes included.") },
        { label: "Video generation", value: money(render), detail: basis },
        { label: "Editing and other costs", value: money(edit + v.other),
          detail: edit + v.other ? money(edit) + " for editing and " + money(v.other) + " for other expenses." : undefined },
        { label: "Cost per finished minute", value: money(total * 60 / finished) },
      ],
      warning: choice && credits > choice.initial.allowance
        ? "This project exceeds one plan allowance. The estimate values each credit at the plan rate. Check the price of extra credits before buying."
        : undefined,
      action: choice?.action,
    };
  },
  sections: [
    { title: "How much does a 10-minute AI movie cost?",
      body: "With five-second shots and two takes per shot, a 10-minute film needs 120 shots and 240 paid takes. That’s 20 minutes of generated video. Silent Kling 3.0 at 720p uses 7,200 credits for those takes, worth $96 at the Standard rate. Four hours of editing at $25 an hour would bring the estimate to $196." },
    { title: "What does one second of trimming cost?",
      body: "If the camera wobbles at the end of every five-second take, you might keep only four seconds. The same 10-minute film now needs 150 shots. At two takes each, the generation estimate rises from $96 to $120. The last shot costs the full amount even if you keep only a second." },
    { title: "How to budget a film with mixed footage",
      body: "Enter the full running time, then deduct titles and existing footage in the additional inputs. For example, a minute of opening and closing credits leaves nine minutes to generate. If you switch models halfway through, estimate each sequence separately and add shared editing expenses only once." },
    { title: "What will appear on the invoice?",
      body: "The presets divide a monthly renewal price by its included credits. A short project can use a fraction of a plan, while a long film may need extra packs at a different price. For a direct quote, choose your own price per take and enter the charge for one complete generation." },
  ],
};
