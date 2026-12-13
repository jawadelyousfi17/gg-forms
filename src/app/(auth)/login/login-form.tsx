"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { handleLogin } from "@/server/actions/auth.actions";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";
import { loginSchema } from "@/schemas/auth.schema";
import {
  AuthDivider,
  AuthError,
  AuthField,
  AuthShell,
  AuthSubmit,
  authLinkClass,
} from "@/components/auth/AuthShell";
import { Spinner } from "@/components/ui/spinner";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    setIsLoading(true);
    // Start loading the next page while the password is checked.
    router.prefetch("/organizations");
    const res = await handleLogin({ email, password });
    if (res.success) {
      router.push("/organizations");
      router.refresh();
    } else {
      setIsLoading(false);
      setError(res.message);
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to your workspace."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link href="/register" className={authLinkClass}>
            Sign up
          </Link>
        </>
      }
    >
      <GoogleAuthButton onError={setError} />
      <AuthDivider />
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <AuthError message={error} />
        <AuthField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <AuthField
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <AuthSubmit busy={isLoading} className="mt-1">
          {isLoading && <Spinner className="size-4" />}
          {isLoading ? "Signing in" : "Sign in"}
        </AuthSubmit>
      </form>
    </AuthShell>
  );
}
