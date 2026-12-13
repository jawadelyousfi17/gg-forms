import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

async function Header() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="max-w-content mx-auto md:px-0 px-2 flex h-18 items-center justify-between">
        <Link
          href="/"
          className="text-sm font-semibold tracking-tight text-foreground"
        >
            Transcendence Forms
        </Link>

        <div className="flex items-center gap-6">
          <nav className="hidden items-center gap-5 md:flex">
              <Link
                href="#features"
                className="text-dense text-muted-foreground hover:text-foreground"
              >
                Features
              </Link>
          </nav>

          <div className="flex items-center gap-4">
            {user ? (
              <Link
                href="/organizations"
                className="inline-flex h-7 items-center justify-center rounded-full bg-foreground px-3.5 text-dense font-medium text-background hover:opacity-90 "
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-dense text-muted-foreground hover:text-foreground"
                >
                  Log in
                </Link>
                <span aria-hidden className="hidden h-3.5 w-px bg-border/80 sm:block" />
                <Link
                  href="/register"
                  className="inline-flex h-7 items-center justify-center rounded-full bg-foreground px-3.5 text-dense font-medium text-background hover:opacity-90 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
