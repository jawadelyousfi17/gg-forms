import Link from "next/link";
import { Brand } from "@/components/layout/PageShell";

const links = [
  { href: "/#features", label: "Features" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/status", label: "Status" },
];

export default function Footer() {
  return (
    <footer className="w-full bg-slate-50 dark:bg-[#0c0c0e]">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10 md:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <Brand href="/" />
          <nav className="flex flex-wrap gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-lg px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-slate-200/60 hover:text-foreground"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex flex-col justify-between gap-1 text-xs text-muted-foreground sm:flex-row">
          <span>&copy; 2026 Transcendence Forms</span>
          <span>Built by team l4afla as part of the 42 curriculum at 1337.</span>
        </div>
      </div>
    </footer>
  );
}
