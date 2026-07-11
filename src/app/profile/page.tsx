import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { logoutAction } from "@/app/actions/auth";
import BottomNav from "@/components/BottomNav";
import BeltBadge from "@/components/BeltBadge";
import { BELT_LABELS, type Belt } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [mastered, total, attendance] = await Promise.all([
    prisma.userTechnique.count({
      where: { userId: user.id, status: "MASTERED" },
    }),
    prisma.technique.count(),
    prisma.attendance.count({ where: { userId: user.id } }),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="p-5">
        <Link href="/" className="text-sm text-indigo-600">
          ← Home
        </Link>
        <h1 className="mt-2 text-xl font-bold">Profile</h1>
      </header>

      <main className="flex-1 space-y-4 px-5 pb-6">
        <section className="card flex flex-col items-center gap-3 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 text-3xl">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-bold">{user.name}</h2>
            <p className="text-sm text-slate-500">{user.email}</p>
          </div>
          <BeltBadge belt={user.belt} stripes={user.stripes} />
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            {user.role === "COACH" ? "Coach" : "Practitioner"}
          </span>
        </section>

        <section className="card space-y-2">
          <Row label="Gym" value={user.gym ?? "—"} />
          <Row
            label="Belt"
            value={BELT_LABELS[(user.belt as Belt) ?? "white"]}
          />
          <Row label="Stripes" value={String(user.stripes)} />
          {user.coach && <Row label="Coach" value={user.coach.name} />}
        </section>

        <section className="grid grid-cols-3 gap-3 text-center">
          <Stat value={`${mastered}/${total}`} label="Mastered" />
          <Stat value={String(attendance)} label="Sessions" />
          <Stat value={BELT_LABELS[(user.belt as Belt) ?? "white"].split(" ")[0]} label="Belt" />
        </section>

        <form action={logoutAction}>
          <button type="submit" className="btn-secondary w-full">
            Sign out
          </button>
        </form>
      </main>

      <BottomNav />
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 py-2 last:border-0">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="card">
      <p className="text-lg font-bold">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}
