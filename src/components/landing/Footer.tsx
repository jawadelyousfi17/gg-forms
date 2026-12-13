import Link from "next/link";

export default function Footer() {
  return (
    <footer className="w-full border-t border-border/40 bg-background pb-12 pt-16 md:pb-16 md:pt-24">
      <div className="mx-auto max-w-content px-4 md:px-6">
        <div className="grid grid-cols-1 gap-y-12 md:grid-cols-12 md:gap-x-8">
          <div className="flex flex-col gap-5 md:col-span-5">
            <Link
              href="/"
              className="text-sm font-semibold tracking-tight text-foreground"
            >
                Transcendence Forms
            </Link>
            <p className="max-w-xs text-xs text-muted-foreground/60">
              Build forms, collect answers, understand them.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8 md:col-span-5">
            <div className="flex flex-col gap-5">
              <h3 className="text-xs font-medium text-foreground">Product</h3>
              <ul className="flex flex-col gap-3.5">
                <li>
                  <Link href="/#features" className="text-xs text-muted-foreground transition-colors duration-fast ease-snap hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                    Features
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="text-xs text-muted-foreground transition-colors duration-fast ease-snap hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                    Log in
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="text-xs text-muted-foreground transition-colors duration-fast ease-snap hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                    Sign up
                  </Link>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-5">
              <h3 className="text-xs font-medium text-foreground">Legal</h3>
              <ul className="flex flex-col gap-3.5">
                <li>
                  <Link href="/privacy" className="text-xs text-muted-foreground transition-colors duration-fast ease-snap hover:text-foreground">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="text-xs text-muted-foreground transition-colors duration-fast ease-snap hover:text-foreground">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/status" className="text-xs text-muted-foreground transition-colors duration-fast ease-snap hover:text-foreground">
                    Status
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-24 grid grid-cols-1 gap-y-4 md:grid-cols-12 md:items-center md:gap-x-8">
          
          <div className="hidden md:block md:col-span-5" />
          
          <div className="flex flex-col gap-4 md:col-span-7 md:flex-row justify-between md:items-center md:gap-8">
            <p className="shrink-0 text-xs text-muted-foreground/50">
              &copy; 2026 transcendence forms
            </p>
            <p className="text-xs text-muted-foreground/50">
              Built by team l4afla as part of the 42 curriculum at 1337.
            </p>
          </div>
          
        </div>
      </div>
    </footer>
  );
}