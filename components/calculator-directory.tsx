import Link from "next/link";
import { ChevronRight, Clapperboard, Cpu, WalletCards, Film, Braces } from "lucide-react";
import { calculatorLinks, calculatorPath } from "@/lib/calculators/links";

const icons = [Film, Clapperboard, Braces, WalletCards, Cpu];
export function CalculatorDirectory({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? "grid sm:grid-cols-2 lg:grid-cols-5 gap-3" : "divide-y divide-slate-200 border-y border-slate-200"}>
      {calculatorLinks.map(({ slug, title, description }, i) => {
        const Icon = icons[i];
        const Title = compact ? "h3" : "h2";
        return <Link key={slug} href={calculatorPath(slug)} className={compact
          ? "group flex min-w-0 items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 hover:border-blue-500 lg:block"
          : "group flex items-center gap-5 py-6 pr-2 hover:bg-blue-50/50 sm:px-4"}>
          <div className="flex items-center justify-between">
            <Icon size={24} className="shrink-0 text-[#1748dd]" aria-hidden="true"/>
            {compact && <ChevronRight className="hidden text-slate-400 group-hover:text-blue-700 lg:block" size={17} aria-hidden="true"/>}
          </div>
          <div className={"min-w-0 flex-1 " + (compact ? "lg:mt-5" : "md:grid md:grid-cols-[1fr_1.15fr] md:items-center md:gap-5")}>
            <Title className={(compact ? "text-lg " : "text-xl ") + "font-semibold leading-tight tracking-tight text-slate-950 group-hover:text-blue-700"}>{title}</Title>
            <p className={compact ? "mt-2 text-[.95rem] leading-6 text-slate-600" : "mt-1.5 leading-6 text-slate-600 md:mt-0"}>{description}</p>
          </div>
          <ChevronRight className={"shrink-0 self-center text-slate-400 group-hover:text-blue-700 " + (compact ? "lg:hidden" : "")} size={18} aria-hidden="true"/>
        </Link>;
      })}
    </div>
  );
}
