"use client";

import Link from "next/link";
import { useFormState, useFormStatus } from "react-dom";
import { registerAction, type AuthState } from "@/app/actions/auth";
import { BELTS, BELT_LABELS } from "@/lib/constants";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-primary w-full" disabled={pending}>
      {pending ? "Creating account..." : "Create account"}
    </button>
  );
}

export default function RegisterPage() {
  const [state, formAction] = useFormState<AuthState, FormData>(
    registerAction,
    {},
  );

  return (
    <main className="flex min-h-screen flex-col justify-center gap-6 p-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Create your account</h1>
        <p className="text-sm text-slate-500">Start your training journey.</p>
      </div>

      <form action={formAction} className="card flex flex-col gap-4">
        <div>
          <label className="label" htmlFor="name">
            Full name
          </label>
          <input id="name" name="name" required className="input" />
        </div>
        <div>
          <label className="label" htmlFor="email">
            Email
          </label>
          <input id="email" name="email" type="email" required className="input" />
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
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="belt">
              Belt
            </label>
            <select id="belt" name="belt" className="input" defaultValue="white">
              {BELTS.map((b) => (
                <option key={b} value={b}>
                  {BELT_LABELS[b]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="role">
              Role
            </label>
            <select id="role" name="role" className="input" defaultValue="PRACTITIONER">
              <option value="PRACTITIONER">Practitioner</option>
              <option value="COACH">Coach</option>
            </select>
          </div>
        </div>
        <div>
          <label className="label" htmlFor="gym">
            Gym (optional)
          </label>
          <input id="gym" name="gym" className="input" />
        </div>
        <div>
          <label className="label" htmlFor="coachEmail">
            Coach email (optional)
          </label>
          <input
            id="coachEmail"
            name="coachEmail"
            type="email"
            className="input"
            placeholder="coach@bjj.test"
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
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-indigo-600">
          Sign in
        </Link>
      </p>
    </main>
  );
}
