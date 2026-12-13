"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Checkbox } from "@/components/ui/checkbox";
import { handleRegister } from "@/server/actions/auth.actions";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";
import { registerSchema } from "@/schemas/auth.schema";
import {
  AuthDivider,
  AuthError,
  AuthField,
  AuthShell,
  AuthSubmit,
  authLinkClass,
} from "@/components/auth/AuthShell";
import { Spinner } from "@/components/ui/spinner";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const formData = {
      name,
      email,
      password,
      confirmPassword,
      acceptedTerms: agreed as true,
    };
    const parsed = registerSchema.safeParse(formData);
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    setIsLoading(true);
    router.prefetch("/organizations");
    // The account is signed in as soon as it is created.
    const res = await handleRegister(formData);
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
      title="Create your account"
      subtitle="Build forms, share them and see the answers with your team."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className={authLinkClass}>
            Sign in
          </Link>
        </>
      }
    >
      <GoogleAuthButton onError={setError} />
      <AuthDivider />
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <AuthError message={error} />
        <AuthField
          id="name"
          label="Full name"
          autoComplete="name"
          placeholder="Jane Doe"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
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
          autoComplete="new-password"
          placeholder="Create a password"
          hint="At least 8 characters, with upper and lower case, a number and a symbol."
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <AuthField
          id="confirmPassword"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          placeholder="Repeat the password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />
        <label
          htmlFor="terms"
          className="flex cursor-pointer items-center gap-2.5 text-sm text-muted-foreground"
        >
          <Checkbox
            id="terms"
            checked={agreed}
            onCheckedChange={(checked) => setAgreed(checked === true)}
            className="data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600"
          />
          <span>
            I agree to the{" "}
            <Link href="/terms" className={authLinkClass}>
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className={authLinkClass}>
              Privacy policy
            </Link>
          </span>
        </label>
        <AuthSubmit busy={isLoading} className="mt-1">
          {isLoading && <Spinner className="size-4" />}
          {isLoading ? "Creating account" : "Create account"}
        </AuthSubmit>
      </form>
    </AuthShell>
  );
}
