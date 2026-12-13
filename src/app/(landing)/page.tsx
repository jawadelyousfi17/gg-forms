import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import Features from "@/components/landing/Features";
import Details from "@/components/landing/Details";
import Faq from "@/components/landing/Faq";

export default function Home() {
  return (
    <div className="flex flex-col">
      <section className="relative isolate flex w-full flex-col items-center justify-center overflow-hidden bg-background pt-20 md:pt-28 lg:pt-36">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 -z-10 hidden w-full max-w-content -translate-x-1/2 border-x border-border/30 px-4 md:block md:px-6"
        />
        <div className="relative z-10 flex w-full max-w-content flex-col items-center px-4 text-center md:px-6">
          <h1 className="max-w-4xl bg-gradient-to-b from-foreground via-foreground/95 to-muted-foreground/65 bg-clip-text text-5xl font-medium leading-[1.04] tracking-tighter text-transparent sm:text-6xl md:text-7xl lg:text-[76px]">
            Build and deploy <br className="hidden sm:block" />
            forms that work.
          </h1>
          <p className="mt-6 max-w-[38rem] text-base leading-relaxed text-muted-foreground sm:text-lg">
            The unified platform for teams to build secure forms, collect
            answers, and analyze responses across every workflow.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <Link
              href="/register"
              className="group inline-flex h-10 items-center justify-center gap-2 rounded-full bg-foreground px-6 text-dense font-medium text-background shadow-[0_1px_20px_rgba(255,255,255,0.12)] transition-all duration-fast ease-snap hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span>Get started</span>
              <ArrowRight
                className="size-3.5 transition-transform duration-fast ease-snap group-hover:translate-x-0.5"
                strokeWidth={2}
              />
            </Link>
            <Link
              href="/#features"
              className="inline-flex h-10 items-center justify-center rounded-full border border-border/80 bg-secondary/40 px-6 text-dense font-medium text-foreground backdrop-blur-md transition-colors duration-fast ease-snap hover:border-border-strong hover:bg-secondary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Learn more
            </Link>
          </div>
        </div>
        <div className="relative mt-16 w-full md:mt-20">
          <div className="relative mx-auto max-w-content px-4 pt-6 md:px-6 md:pt-8">
            <div className="relative rounded-2xl border border-border/70 bg-secondary/20 p-1.5 shadow-2xl backdrop-blur-md sm:rounded-[20px] sm:p-2.5">
              <div className="relative overflow-hidden rounded-xl border border-border/60 bg-background sm:rounded-[14px]">
                <Image
                  width={1200}
                  height={700}
                  src="/landing/hero.png"
                  alt="Transcendence Forms Dashboard Preview"
                  className="h-auto w-full object-cover object-top"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </section>
      <Features />
      <Details />
      <Faq />
      <section className="relative isolate w-full overflow-hidden bg-background py-28 md:py-36 lg:py-44">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <svg
          viewBox="0 0 800 400"
          fill="none"
          className="absolute bottom-0 left-1/2 h-[22rem] w-[50rem] -translate-x-1/2 text-border/40 [mask-image:radial-gradient(ellipse_60%_70%_at_50%_100%,#000_30%,transparent_80%)]"
        >
          <circle cx="400" cy="400" r="180" stroke="currentColor" strokeWidth="1" />
          <circle cx="400" cy="400" r="280" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
          <circle cx="400" cy="400" r="380" stroke="currentColor" strokeWidth="1" />
        </svg>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 -z-10 hidden w-full max-w-content -translate-x-1/2 border-x border-border/25 md:block"
      >
      </div>

      <div className="relative z-10 mx-auto flex max-w-content flex-col items-center px-4 text-center md:px-6">
        
        <h2 className="max-w-3xl bg-gradient-to-b from-foreground via-foreground/95 to-muted-foreground/65 bg-clip-text text-transparent text-4xl font-medium leading-[1.06] tracking-tighter sm:text-5xl md:text-6xl lg:text-[64px]">
          Built for the future.
          <br />
          Available today.
        </h2>

        <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
          <Link
            href="/register"
            className="group inline-flex h-10 items-center justify-center gap-2 rounded-full bg-foreground px-6 text-dense font-medium text-background shadow-[0_1px_20px_rgba(255,255,255,0.12)] transition-all duration-fast ease-snap hover:scale-[1.02] hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span>Get started</span>
            <ArrowRight
              className="size-3.5 transition-transform duration-fast ease-snap group-hover:translate-x-0.5"
              strokeWidth={2}
            />
          </Link>

          <Link
            href="/login"
            className="inline-flex h-10 items-center justify-center rounded-full border border-border/80 bg-secondary/50 px-6 text-dense font-medium text-foreground-secondary backdrop-blur-md transition-colors duration-fast ease-snap hover:border-border-strong hover:bg-secondary/80 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Sign in
          </Link>
        </div>
      </div>
    </section>
    </div>
  );
}
