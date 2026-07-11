"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { createSession, destroySession } from "@/lib/session";
import { BELTS, ROLES } from "@/lib/constants";

export type AuthState = { error?: string };

const registerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  belt: z.enum(BELTS),
  role: z.enum(ROLES),
  gym: z.string().optional(),
  coachEmail: z.string().email().optional().or(z.literal("")),
});

export async function registerAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    belt: formData.get("belt"),
    role: formData.get("role"),
    gym: formData.get("gym") || undefined,
    coachEmail: formData.get("coachEmail") || "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const data = parsed.data;

  const existing = await prisma.user.findUnique({
    where: { email: data.email },
  });
  if (existing) {
    return { error: "An account with that email already exists" };
  }

  let coachId: string | undefined;
  if (data.coachEmail) {
    const coach = await prisma.user.findUnique({
      where: { email: data.coachEmail },
    });
    if (!coach || coach.role !== "COACH") {
      return { error: "No coach found with that email" };
    }
    coachId = coach.id;
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      passwordHash,
      belt: data.belt,
      role: data.role,
      gym: data.gym,
      coachId,
    },
  });

  await createSession(user.id);
  redirect("/");
}

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export async function loginAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    return { error: "Invalid email or password" };
  }

  await createSession(user.id);
  redirect("/");
}

export async function logoutAction(): Promise<void> {
  destroySession();
  redirect("/login");
}
