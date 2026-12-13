"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { usePathname } from "next/navigation";

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  const pathname = usePathname();
  const isPublicForm = pathname.startsWith("/f/");
  return (
    <NextThemesProvider
      {...props}
      forcedTheme={isPublicForm ? "light" : undefined}
    >
      {children}
    </NextThemesProvider>
  );
}
