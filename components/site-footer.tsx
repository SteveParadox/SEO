import Link from "next/link";
import { calculatorLinks, calculatorPath } from "@/lib/calculators/links";

const groups = [
  {
    label: "Cost calculators",
    hub: "/calculators",
    links: [...calculatorLinks.map(({ slug, title }) => [calculatorPath(slug), title]), ["/labs/llm-cost-calculator#token-counter", "Token calculator"]],
  },
  {
    label: "Research",
    links: [
      ["/tools", "Tool directory"],
      ["/compare-tools", "Compare tools"],
      ["/ai-stack-builder", "AI stack builder"],
      ["/guides", "Guides"],
      ["/labs", "Labs"],
      ["/updates", "Updates"],
    ],
  },
  {
    label: "Xavkit",
    links: [
      ["/about", "About"],
      ["/editorial-policy", "Editorial policy"],
      ["/contact#partnerships", "Partnerships"],
      ["/contact", "Contact"],
      ["/privacy", "Privacy"],
      ["/terms", "Terms of service"],
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t bg-slate-50 text-sm">
      <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6">
        <nav aria-label="Footer" className="grid grid-cols-2 gap-7 sm:grid-cols-[2fr_1fr_1fr]">
          {groups.map(({ label, links, hub }) => (
            <div key={label} className={hub ? "col-span-2 sm:col-span-1" : undefined}>
              <h2 className="mb-3 font-semibold text-slate-950">
                {hub ? <Link href={hub} className="hover:underline">{label}</Link> : label}
              </h2>
              <ul className="space-y-2 text-slate-600">
                {links.map(([href, name]) => (
                  <li key={href}>
                    <Link href={href} prefetch={false} className="hover:text-[#1748dd] hover:underline">{name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <p className="mt-7 border-t pt-5 text-slate-600">© {new Date().getFullYear()} Xavkit</p>
      </div>
    </footer>
  );
}
