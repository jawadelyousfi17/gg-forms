import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import type { ActionResult } from "@/types/organization.types";

type GoogleProfile = {
  sub: string;
  email: string;
  email_verified: boolean;
  name?: string;
};

type LoginUser = { id: string; name: string; email: string };

async function findOrCreateGoogleUser(
  profile: GoogleProfile,
): Promise<ActionResult<LoginUser>> {
  try {
    const account = await prisma.account.findUnique({
      where: {
        provider_providerAccountId: {
          provider: "google",
          providerAccountId: profile.sub,
        },
      },
      include: { user: true },
    });

    if (account) return { success: true, data: account.user };

    const email = profile.email.toLowerCase();
    const existingUser = await prisma.user.findUnique({ where: { email } });

    if (existingUser) {
      await prisma.account.create({
        data: {
          provider: "google",
          providerAccountId: profile.sub,
          userId: existingUser.id,
        },
      });
      return { success: true, data: existingUser };
    }

    const user = await prisma.user.create({
      data: {
        email,
        name: profile.name ?? email.split("@")[0],
        accounts: {
          create: { provider: "google", providerAccountId: profile.sub },
        },
      },
    });

    return { success: true, data: user };
  } catch (error) {
    console.error("findOrCreateGoogleUser:", error);
    return { success: false, message: "Failed to find or create user" };
  }
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const appUrl = process.env.NEXT_PUBLIC_URL;

  const redirectTo = (path: string) =>
    NextResponse.redirect(new URL(path, appUrl));

  const code = url.searchParams.get("code");

  if (!code) return redirectTo("/login");

  const state = url.searchParams.get("state");
  const cookieStore = await cookies();
  const savedState = cookieStore.get("oauth_state")?.value;

  cookieStore.delete("oauth_state");

  if (!state || !savedState || state !== savedState)
    return redirectTo("/login");

  try {
    const body = new URLSearchParams({
      code: code,
      client_id: process.env.CLIENT_ID as string,
      client_secret: process.env.CLIENT_SECRET as string,
      redirect_uri: process.env.REDIRECT_GOOGLE_URI as string,
      grant_type: "authorization_code",
    });

    const googleUrl = "https://oauth2.googleapis.com/token";

    const response = await fetch(googleUrl, {
      body,
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });

    if (!response.ok) return redirectTo("/login");

    const tokenData = await response.json();

    const userResponse = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      { headers: { Authorization: `Bearer ${tokenData.access_token}` } },
    );

    if (!userResponse.ok) return redirectTo("/login");

    const profile: GoogleProfile = await userResponse.json();

    if (!profile.sub || !profile.email || !profile.email_verified)
      return redirectTo("/login");

    const user = await findOrCreateGoogleUser(profile);

    if (!user.success) return redirectTo("/login");

    const payLoad = {
      userId: user.data.id,
      username: user.data.name,
      email: user.data.email,
    };

    const token = jwt.sign(payLoad, process.env.JWT_SECRET as string, {
      expiresIn: "1d",
    });

    cookieStore.set({
      name: "token",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24,
      path: "/",
    });

    return redirectTo("/organizations");
  } catch (error) {
    console.error("handleGoogle:", error);
    return redirectTo("/login");
  }
}
