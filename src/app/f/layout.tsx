import { ReactNode } from "react";

export default function PublicFormLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <main className="mx-auto w-full">{children}</main>
    </div>
  );
}