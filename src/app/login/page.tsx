"use client";

import Link from "next/link";
import { useFormState, useFormStatus } from "react-dom";
import { loginAction, type AuthState } from "@/app/actions/auth";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-primary w-full" disabled={pending}>
      {pending ? "Signing in..." : "Sign in"}
    </button>
  );
}

export default function LoginPage() {
  const [state, formAction] = useFormState<AuthState, FormData>(loginAction, {});

  return (
    <main className="flex min-h-screen flex-col justify-center gap-6 p-6">
      <div className="text-center">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-3xl">
          🥋
        </div>
        <h1 className="text-2xl font-bold">BJJ Companion</h1>
        <p className="text-sm text-slate-500">
          Plan, track, and monitor your training.
        </p>
      </div>

      <form action={formAction} className="card flex flex-col gap-4">
        <div>
          <label className="label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className="input"
            placeholder="student@bjj.test"
            defaultValue="student@bjj.test"
          />
        </div>
        <div>
          <label className="label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            className="input"
            placeholder="••••••••"
            defaultValue="password123"
          />
        </div>
        {state.error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {state.error}
          </p>
        )}
        <SubmitButton />
      </form>

      <p className="text-center text-sm text-slate-500">
        No account?{" "}
        <Link href="/register" className="font-semibold text-indigo-600">
          Create one
        </Link>
      </p>
      <p className="text-center text-xs text-slate-400">
        Demo: student@bjj.test / coach@bjj.test — password123
      </p>
    </main>
  );
}
