import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight } from "@/components/icons";
import { btn } from "@/components/layout/PageShell";
import Details from "@/components/landing/Details";
import Faq from "@/components/landing/Faq";
import Features from "@/components/landing/Features";
import { getCurrentUser } from "@/lib/auth";

export default async function Home() {
  // Signed-in people go straight to their workspaces.
  if (await getCurrentUser()) redirect("/organizations");

  return (
    <div className="flex flex-col">
      <section className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-4 pt-20 md:px-6 md:pt-28">
        <div className="flex max-w-2xl flex-col gap-5">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Build forms that work.
            <br />
            <span className="text-muted-foreground">Read every answer.</span>
          </h1>
          <p className="max-w-lg text-base text-muted-foreground sm:text-lg">
            Build forms with your team, share them with one link, and see
            every response as it comes in.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/register" className={`${btn.primary} group h-10 px-4`}>
              Get started
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link href="/#features" className={`${btn.ghost} h-10 px-4`}>
              See features
            </Link>
          </div>
        </div>
        <div className="rounded-2xl bg-slate-50 p-2 dark:bg-white/[0.03]">
          <Image
            width={1200}
            height={700}
            src="/landing/hero.png"
            alt="The form list in Transcendence Forms"
            className="h-auto w-full rounded-xl object-cover object-top shadow-[0_1px_2px_rgba(15,23,42,0.06)]"
            priority
          />
        </div>
      </section>
      <Features />
      <Details />
      <Faq />
      <section className="mx-auto w-full max-w-5xl px-4 pb-20 md:px-6 md:pb-28">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-blue-600 p-8 text-white sm:flex-row sm:items-center md:p-10">
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-semibold tracking-tight">
              Make your first form in a minute.
            </h2>
            <p className="text-blue-100">Respondents never need an account.</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/register"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-white px-4 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-50"
            >
              Get started
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              Log in
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
