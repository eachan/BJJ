import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { isAiEnabled } from "@/lib/roll-analysis";
import { deleteRoll } from "@/app/actions/rolls";
import BottomNav from "@/components/BottomNav";
import RollUploadForm from "@/components/RollUploadForm";

export const dynamic = "force-dynamic";

const statusStyles: Record<string, string> = {
  PENDING: "bg-slate-100 text-slate-600",
  ANALYZING: "bg-amber-100 text-amber-700",
  DONE: "bg-emerald-100 text-emerald-700",
  ERROR: "bg-red-100 text-red-700",
};

export default async function RollsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const rolls = await prisma.rollVideo.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  const aiEnabled = isAiEnabled();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="p-5">
        <Link href="/" className="text-sm text-indigo-600">
          ← Home
        </Link>
        <h1 className="mt-2 text-xl font-bold">Roll analysis</h1>
        <p className="text-sm text-slate-500">
          Get AI feedback on your rolls.
        </p>
      </header>

      <main className="flex-1 space-y-4 px-5 pb-6">
        <RollUploadForm aiEnabled={aiEnabled} />

        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-500">Your rolls</h2>
          {rolls.length === 0 && (
            <p className="text-sm text-slate-400">
              No rolls analyzed yet — upload one above.
            </p>
          )}
          {rolls.map((r) => (
            <div key={r.id} className="card">
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{r.filename}</p>
                  <p className="text-xs text-slate-400">
                    {new Date(r.createdAt).toLocaleString()}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2 py-1 text-[11px] font-semibold ${
                    statusStyles[r.status] ?? "bg-slate-100"
                  }`}
                >
                  {r.status}
                </span>
              </div>

              <video
                src={r.url}
                controls
                className="mt-3 w-full rounded-lg bg-black"
              />

              {r.feedback && (
                <div className="mt-3 rounded-lg bg-slate-50 p-3">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Coach AI feedback
                  </p>
                  <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700">
                    {r.feedback}
                  </pre>
                </div>
              )}

              <form action={deleteRoll} className="mt-2 text-right">
                <input type="hidden" name="rollId" value={r.id} />
                <button
                  type="submit"
                  className="text-xs font-medium text-red-500"
                >
                  Delete
                </button>
              </form>
            </div>
          ))}
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
