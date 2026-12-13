"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import { registerSchema, loginSchema } from "@/schemas/auth.schema";
import type { RegisterInput, LoginInput } from "@/schemas/auth.schema";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomBytes } from "crypto";

const SESSION_MAX_AGE = 60 * 60 * 24;

/** Signs the user in by setting the session cookie. */
async function startSession(user: { id: string; name: string; email: string }) {
  const token = jwt.sign(
    { userId: user.id, username: user.name, email: user.email },
    process.env.JWT_SECRET as string,
    { expiresIn: SESSION_MAX_AGE },
  );
  (await cookies()).set({
    name: "token",
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE,
    path: "/",
  });
}
const STATE_MAX_AGE = 10 * 60;

export async function handleRegister(input: RegisterInput) {
  const parsed = registerSchema.safeParse(input);

  if (!parsed.success)
    return {
      success: false,
      message: parsed.error.issues[0].message,
    };

  const data = parsed.data;

  try {
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
      select: { id: true },
    });

    if (existingUser)
      return { success: false, message: "Email already in use" };

    const salt = await bcrypt.genSalt(12);

    const hashedPassword = await bcrypt.hash(data.password, salt);

    // No email verification: the account is ready and signed in at once.
    const user = await prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        passwordHash: hashedPassword,
        emailVerifiedAt: new Date(),
      },
      select: { id: true, name: true, email: true },
    });

    await startSession(user);

    return {
      success: true,
      data: user,
      message: "Account created",
    };
  } catch (error) {
    console.error("handleRegister :", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleLogin(input: LoginInput) {
  const parsed = loginSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0].message,
    };
  }

  const data = parsed.data;
  try {
    const user = await prisma.user.findUnique({
      where: { email: data.email },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
      },
    });

    if (!user || !user.passwordHash) {
      return { success: false, message: "Invalid email or password" };
    }

    const isValidPassword = await bcrypt.compare(
      data.password,
      user.passwordHash,
    );

    if (!isValidPassword) {
      return { success: false, message: "Invalid email or password" };
    }

    await startSession(user);

    return { success: true, message: "User login successful" };
  } catch (error) {
    console.error("handle login:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleLogout() {
  try {
    const cookieStore = await cookies();

    cookieStore.delete("token");
  } catch (error) {
    console.error("handleLogout:", error);
    return { success: false, message: "Internal server error" };
  }
  redirect("/login");
}

export async function prepareGoogleLogin(): Promise<string> {
  const state = randomBytes(32).toString("hex");

  const cookieStore = await cookies();
  cookieStore.set({
    name: "oauth_state",
    value: state,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: STATE_MAX_AGE,
    path: "/",
  });

  return state;
}
