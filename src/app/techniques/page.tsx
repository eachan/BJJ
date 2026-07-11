import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import BottomNav from "@/components/BottomNav";
import TechniqueCard from "@/components/TechniqueCard";
import {
  BELTS,
  BELT_LABELS,
  type Belt,
  type TechniqueStatus,
} from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function TechniquesPage({
  searchParams,
}: {
  searchParams: { belt?: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const selectedBelt = (
    BELTS.includes(searchParams.belt as Belt) ? searchParams.belt : user.belt
  ) as Belt;

  const [techniques, userTechniques] = await Promise.all([
    prisma.technique.findMany({
      where: { belt: selectedBelt },
      orderBy: { category: "asc" },
    }),
    prisma.userTechnique.findMany({ where: { userId: user.id } }),
  ]);

  const byId = new Map(userTechniques.map((ut) => [ut.techniqueId, ut]));

  return (
    <div className="flex min-h-screen flex-col">
      <header className="p-5">
        <Link href="/" className="text-sm text-indigo-600">
          ← Home
        </Link>
        <h1 className="mt-2 text-xl font-bold">Technique checklist</h1>
        <p className="text-sm text-slate-500">
          Track your progress and earn coach validation.
        </p>
      </header>

      <div className="flex gap-2 overflow-x-auto px-5 pb-3">
        {BELTS.map((b) => (
          <Link
            key={b}
            href={`/techniques?belt=${b}`}
            className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
              b === selectedBelt
                ? "bg-indigo-600 text-white"
                : "bg-white text-slate-600 ring-1 ring-slate-200"
            }`}
          >
            {BELT_LABELS[b]}
          </Link>
        ))}
      </div>

      <main className="flex-1 space-y-3 px-5 pb-6">
        {techniques.length === 0 && (
          <p className="text-sm text-slate-500">
            No techniques listed for this belt yet.
          </p>
        )}
        {techniques.map((t) => {
          const ut = byId.get(t.id);
          return (
            <TechniqueCard
              key={t.id}
              id={t.id}
              name={t.name}
              category={t.category}
              description={t.description}
              status={(ut?.status as TechniqueStatus) ?? "NOT_STARTED"}
              coachValidated={ut?.coachValidated ?? false}
              assignedPractice={ut?.assignedPractice ?? null}
              coachNote={ut?.coachNote ?? null}
            />
          );
        })}
      </main>

      <BottomNav />
    </div>
  );
}
