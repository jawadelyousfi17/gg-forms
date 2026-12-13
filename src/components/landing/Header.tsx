import Link from "next/link";
import { Brand, btn } from "@/components/layout/PageShell";
import { getCurrentUser } from "@/lib/auth";

async function Header() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-50 w-full bg-slate-50/90 backdrop-blur-md dark:bg-[#0c0c0e]/90">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 md:px-6">
        <Brand href="/" />
        <nav className="flex items-center gap-1">
          <Link href="/#features" className={`${btn.ghost} hidden sm:inline-flex hover:bg-slate-200/60`}>
            Features
          </Link>
          <Link href="/#faq" className={`${btn.ghost} hidden sm:inline-flex hover:bg-slate-200/60`}>
            FAQ
          </Link>
          {user ? (
            <Link href="/organizations" className={`${btn.primary} ml-2`}>
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className={`${btn.ghost} hover:bg-slate-200/60`}>
                Log in
              </Link>
              <Link href="/register" className={`${btn.primary} ml-1`}>
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Header;
