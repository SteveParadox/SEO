import { placements } from "@/lib/sponsorship";
import { TimedPlacement } from "./calculator-sponsor-card";

export function CalculatorSponsor({ slug }: { slug: string }) {
  const schedule = placements().filter(row => row.slug === slug);
  return schedule.length ? <TimedPlacement slug={slug} schedule={schedule} /> : null;
}
