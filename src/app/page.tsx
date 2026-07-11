import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import BottomNav from "@/components/BottomNav";
import BeltBadge from "@/components/BeltBadge";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [mastered, practicing, attendanceThisMonth, sessionsCount, rollsCount] =
    await Promise.all([
      prisma.userTechnique.count({
        where: { userId: user.id, status: "MASTERED" },
      }),
      prisma.userTechnique.count({
        where: { userId: user.id, status: "PRACTICING" },
      }),
      prisma.attendance.count({
        where: { userId: user.id, date: { gte: monthStart } },
      }),
      prisma.trainingSession.count({ where: { userId: user.id } }),
      prisma.rollVideo.count({ where: { userId: user.id } }),
    ]);

  const studentCount =
    user.role === "COACH"
      ? await prisma.user.count({ where: { coachId: user.id } })
      : 0;

  const tiles = [
    { href: "/techniques", label: "Techniques", value: `${mastered} mastered`, icon: "✅" },
    { href: "/planner", label: "Training plans", value: `${sessionsCount} planned`, icon: "🗓️" },
    { href: "/attendance", label: "Attendance", value: `${attendanceThisMonth} this month`, icon: "📍" },
    { href: "/rolls", label: "Roll analysis", value: `${rollsCount} analyzed`, icon: "🎥" },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between p-5">
        <div>
          <p className="text-sm text-slate-500">Welcome back,</p>
          <h1 className="text-xl font-bold">{user.name}</h1>
        </div>
        <Link href="/profile">
          <BeltBadge belt={user.belt} stripes={user.stripes} />
        </Link>
      </header>

      <main className="flex-1 space-y-4 px-5 pb-6">
        <section className="card bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
          <p className="text-sm opacity-90">Currently practicing</p>
          <p className="text-3xl font-bold">{practicing} techniques</p>
          <p className="mt-1 text-sm opacity-90">
            Keep drilling to earn your coach&apos;s validation.
          </p>
        </section>

        {user.role === "COACH" && (
          <Link href="/coach" className="card flex items-center justify-between">
            <div>
              <p className="font-semibold">Coach dashboard</p>
              <p className="text-sm text-slate-500">
                {studentCount} student{studentCount === 1 ? "" : "s"} to review
              </p>
            </div>
            <span className="text-2xl">👨‍🏫</span>
          </Link>
        )}

        <div className="grid grid-cols-2 gap-3">
          {tiles.map((t) => (
            <Link key={t.href} href={t.href} className="card">
              <span className="text-2xl">{t.icon}</span>
              <p className="mt-2 font-semibold">{t.label}</p>
              <p className="text-sm text-slate-500">{t.value}</p>
            </Link>
          ))}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
