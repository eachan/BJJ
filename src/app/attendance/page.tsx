import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { logAttendance, deleteAttendance } from "@/app/actions/attendance";
import BottomNav from "@/components/BottomNav";

export const dynamic = "force-dynamic";

export default async function AttendancePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [records, monthCount, totalMinutesAgg] = await Promise.all([
    prisma.attendance.findMany({
      where: { userId: user.id },
      orderBy: { date: "desc" },
      take: 20,
    }),
    prisma.attendance.count({
      where: { userId: user.id, date: { gte: monthStart } },
    }),
    prisma.attendance.aggregate({
      where: { userId: user.id },
      _sum: { durationMin: true },
    }),
  ]);

  const totalHours = Math.round(((totalMinutesAgg._sum.durationMin ?? 0) / 60) * 10) / 10;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="p-5">
        <Link href="/" className="text-sm text-indigo-600">
          ← Home
        </Link>
        <h1 className="mt-2 text-xl font-bold">Attendance tracker</h1>
        <p className="text-sm text-slate-500">Log your mat time.</p>
      </header>

      <main className="flex-1 space-y-4 px-5 pb-6">
        <section className="grid grid-cols-3 gap-3 text-center">
          <Stat value={String(monthCount)} label="This month" />
          <Stat value={String(records.length)} label="Recent" />
          <Stat value={`${totalHours}h`} label="Total mat" />
        </section>

        <form action={logAttendance} className="card flex flex-col gap-3">
          <div>
            <label className="label" htmlFor="gym">
              Gym
            </label>
            <input
              id="gym"
              name="gym"
              className="input"
              defaultValue={user.gym ?? ""}
              placeholder="Downtown BJJ Academy"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="date">
                Date
              </label>
              <input id="date" name="date" type="date" className="input" />
            </div>
            <div>
              <label className="label" htmlFor="durationMin">
                Minutes
              </label>
              <input
                id="durationMin"
                name="durationMin"
                type="number"
                className="input"
                defaultValue={60}
                min={1}
              />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="notes">
              Notes (optional)
            </label>
            <input
              id="notes"
              name="notes"
              className="input"
              placeholder="Worked guard retention"
            />
          </div>
          <button type="submit" className="btn-primary w-full">
            Check in
          </button>
        </form>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-500">History</h2>
          {records.length === 0 && (
            <p className="text-sm text-slate-400">No check-ins yet.</p>
          )}
          {records.map((r) => (
            <div key={r.id} className="card flex items-center justify-between">
              <div>
                <p className="font-semibold">{r.gym}</p>
                <p className="text-xs text-slate-400">
                  {new Date(r.date).toLocaleDateString()} · {r.durationMin} min
                </p>
                {r.notes && (
                  <p className="mt-1 text-sm text-slate-500">{r.notes}</p>
                )}
              </div>
              <form action={deleteAttendance}>
                <input type="hidden" name="attendanceId" value={r.id} />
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

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="card">
      <p className="text-lg font-bold">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}
