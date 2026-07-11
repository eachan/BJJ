import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { generateSession, deleteSession } from "@/app/actions/planner";
import BottomNav from "@/components/BottomNav";

export const dynamic = "force-dynamic";

const FOCUS_OPTIONS = [
  "guard",
  "passing",
  "sweeps",
  "submissions",
  "escapes",
  "takedowns",
  "transitions",
  "control",
  "movement",
];

export default async function PlannerPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const sessions = await prisma.trainingSession.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 10,
    include: { drills: { include: { drill: true }, orderBy: { order: "asc" } } },
  });

  return (
    <div className="flex min-h-screen flex-col">
      <header className="p-5">
        <Link href="/" className="text-sm text-indigo-600">
          ← Home
        </Link>
        <h1 className="mt-2 text-xl font-bold">Training planner</h1>
        <p className="text-sm text-slate-500">
          Generate a recommended session for your belt level.
        </p>
      </header>

      <main className="flex-1 space-y-4 px-5 pb-6">
        <form action={generateSession} className="card flex flex-col gap-3">
          <div>
            <label className="label" htmlFor="type">
              Session type
            </label>
            <select id="type" name="type" className="input" defaultValue="SOLO">
              <option value="SOLO">Solo training</option>
              <option value="PARTNER">Partner training</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="focus">
              Focus area
            </label>
            <select id="focus" name="focus" className="input" defaultValue="guard">
              {FOCUS_OPTIONS.map((f) => (
                <option key={f} value={f}>
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-primary w-full">
            Generate session
          </button>
        </form>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-500">
            Recent sessions
          </h2>
          {sessions.length === 0 && (
            <p className="text-sm text-slate-400">
              No sessions yet — generate your first one above.
            </p>
          )}
          {sessions.map((s) => (
            <div key={s.id} className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold capitalize">
                    {s.type === "SOLO" ? "Solo" : "Partner"} · {s.focus}
                  </p>
                  <p className="text-xs text-slate-400">
                    {new Date(s.createdAt).toLocaleString()}
                  </p>
                </div>
                <form action={deleteSession}>
                  <input type="hidden" name="sessionId" value={s.id} />
                  <button
                    type="submit"
                    className="text-xs font-medium text-red-500"
                  >
                    Delete
                  </button>
                </form>
              </div>
              {s.notes && (
                <p className="mt-2 text-sm text-amber-600">{s.notes}</p>
              )}
              <ol className="mt-3 space-y-2">
                {s.drills.map((sd) => (
                  <li
                    key={sd.id}
                    className="flex items-start gap-3 rounded-lg bg-slate-50 p-3"
                  >
                    <span className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                      {sd.order + 1}
                    </span>
                    <div>
                      <p className="text-sm font-medium">{sd.drill.name}</p>
                      <p className="text-xs text-slate-500">
                        {sd.drill.description}
                      </p>
                      <p className="mt-1 text-[11px] font-medium text-indigo-600">
                        {sd.drill.durationMin} min · {sd.drill.focus}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
