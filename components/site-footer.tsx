import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t bg-background">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 md:flex-row md:items-center">
        <div className="text-sm text-muted-foreground">
          Copyright {new Date().getFullYear()} XavKit. All rights reserved.
        </div>

        <nav className="flex flex-wrap items-center gap-4 text-sm">
          <Link href="/about" className="text-muted-foreground transition hover:text-foreground">About</Link>
          <Link href="/editorial-policy" className="text-muted-foreground transition hover:text-foreground">Editorial policy</Link>
          <Link href="/guides" className="text-muted-foreground transition hover:text-foreground">Guides</Link>
          <Link href="/labs" className="text-muted-foreground transition hover:text-foreground">Labs</Link>
          <Link
            href="/ai-stack-builder"
            className="text-muted-foreground transition hover:text-foreground"
          >
            AI Stack Builder
          </Link>
          <Link
            href="/compare-tools"
            className="text-muted-foreground transition hover:text-foreground"
          >
            Compare Tools
          </Link>
          <Link
            href="/privacy"
            className="text-muted-foreground transition hover:text-foreground"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="text-muted-foreground transition hover:text-foreground"
          >
            Terms of Service
          </Link>
          <Link
            href="/contact"
            className="text-muted-foreground transition hover:text-foreground"
          >
            Contact
          </Link>
        </nav>
      </div>
    </footer>
  );
}
