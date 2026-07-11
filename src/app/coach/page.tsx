import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import BottomNav from "@/components/BottomNav";
import BeltBadge from "@/components/BeltBadge";
import CoachTechniqueRow from "@/components/CoachTechniqueRow";

export const dynamic = "force-dynamic";

export default async function CoachPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "COACH") redirect("/");

  const students = await prisma.user.findMany({
    where: { coachId: user.id },
    orderBy: { name: "asc" },
    include: {
      techniques: {
        where: { status: { in: ["PRACTICING", "MASTERED"] } },
        include: { technique: true },
        orderBy: { updatedAt: "desc" },
      },
    },
  });

  return (
    <div className="flex min-h-screen flex-col">
      <header className="p-5">
        <Link href="/" className="text-sm text-indigo-600">
          ← Home
        </Link>
        <h1 className="mt-2 text-xl font-bold">Coach dashboard</h1>
        <p className="text-sm text-slate-500">
          Validate mastery or assign extra practice.
        </p>
      </header>

      <main className="flex-1 space-y-4 px-5 pb-6">
        {students.length === 0 && (
          <p className="text-sm text-slate-400">
            No students linked to you yet. Students can add your email
            (&quot;{user.email}&quot;) when they register.
          </p>
        )}
        {students.map((s) => (
          <section key={s.id} className="card">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="font-semibold">{s.name}</p>
                <p className="text-xs text-slate-400">{s.email}</p>
              </div>
              <BeltBadge belt={s.belt} stripes={s.stripes} />
            </div>
            {s.techniques.length === 0 ? (
              <p className="text-sm text-slate-400">
                No techniques in progress to review yet.
              </p>
            ) : (
              <div className="space-y-2">
                {s.techniques.map((ut) => (
                  <CoachTechniqueRow
                    key={ut.id}
                    studentId={s.id}
                    techniqueId={ut.techniqueId}
                    name={ut.technique.name}
                    status={ut.status}
                    coachValidated={ut.coachValidated}
                    assignedPractice={ut.assignedPractice}
                  />
                ))}
              </div>
            )}
          </section>
        ))}
      </main>

      <BottomNav />
    </div>
  );
}
