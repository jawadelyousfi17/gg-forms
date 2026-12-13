"use client";

import { prepareGoogleLogin } from "@/server/actions/auth.actions";
import { FaGoogle } from "react-icons/fa6";

type GoogleAuthButtonProps = {
  onError?: (message: string) => void;
};

export function GoogleAuthButton({ onError }: GoogleAuthButtonProps) {
  async function redirectToGoogle() {
    try {
      const clientId = process.env.NEXT_PUBLIC_CLIENT_ID as string;
      const redirectUri = process.env.NEXT_PUBLIC_REDIRECT_GOOGLE_URI as string;
      const state = await prepareGoogleLogin();

      const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(
        redirectUri,
      )}&response_type=code&scope=openid%20email%20profile&prompt=select_account&state=${encodeURIComponent(state)}`;

      window.location.href = googleAuthUrl;
    } catch {
      onError?.("Could not start Google sign-in. Please try again.");
    }
  }

  return (
    <button
      type="button"
      onClick={redirectToGoogle}
      className="flex h-10 w-full items-center justify-center gap-2.5 rounded-lg border border-border/70 bg-background text-sm font-medium shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.04]"
    >
      <FaGoogle className="size-4" />
      Continue with Google
    </button>
  );
}
