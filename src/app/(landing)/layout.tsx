import type { ReactNode } from "react";
import Footer from "@/components/landing/Footer";
import Header from "@/components/landing/Header";

function LandingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <Header />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}

export default LandingLayout;
