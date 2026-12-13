import { NextResponse } from "next/server";
import { jwtVerify } from "jose";
import type { NextRequest } from "next/server";
import { LAST_ORG_COOKIE } from "@/lib/constants";

export async function proxy(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  const { pathname } = req.nextUrl;

  const protectedRoutes = ["/organizations", "/settings", "/invitations"];
  const isProtectedRoute = protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

  const authRoutes = ["/login", "/register"];
  const isAuthRoute = authRoutes.includes(pathname);

  let isAuthenticated = false;

  if (token) {
    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET as string);
      await jwtVerify(token, secret);
      isAuthenticated = true;
    } catch {
      isAuthenticated = false;
    }
  }

  if (isProtectedRoute && !isAuthenticated) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL("/organizations", req.url));
  }

  // Remember the organization being worked in, so /organizations can take
  // the user straight back to it (see src/app/organizations/page.tsx).
  const orgId = pathname.match(/^\/organizations\/([^/]+)\//)?.[1];
  if (isAuthenticated && orgId && orgId !== "new") {
    const res = NextResponse.next();
    if (req.cookies.get(LAST_ORG_COOKIE)?.value !== orgId)
      res.cookies.set(LAST_ORG_COOKIE, orgId, {
        path: "/",
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24 * 365,
      });
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/register",
    "/organizations",
    "/organizations/:path*",
    "/settings",
    "/settings/:path*",
    "/invitations/:path*",
  ],
};
