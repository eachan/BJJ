"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { BELTS, SESSION_TYPES, type Belt } from "@/lib/constants";

const schema = z.object({
  type: z.enum(SESSION_TYPES),
  focus: z.string().min(1),
});

function beltRank(belt: string): number {
  const idx = BELTS.indexOf(belt as Belt);
  return idx === -1 ? 0 : idx;
}

export async function generateSession(formData: FormData) {
  const user = await requireUser();
  const parsed = schema.parse({
    type: formData.get("type"),
    focus: formData.get("focus"),
  });

  const maxRank = beltRank(user.belt);
  const allowedBelts = BELTS.filter((b) => beltRank(b) <= maxRank);

  // Prefer drills matching the requested focus, then backfill with others.
  const candidates = await prisma.drill.findMany({
    where: { type: parsed.type, belt: { in: allowedBelts } },
  });

  const focusMatches = candidates.filter((d) => d.focus === parsed.focus);
  const others = candidates.filter((d) => d.focus !== parsed.focus);
  const ordered = [...focusMatches, ...others].slice(0, 5);

  if (ordered.length === 0) {
    // Still create the session so the user gets feedback in the UI.
    await prisma.trainingSession.create({
      data: {
        userId: user.id,
        type: parsed.type,
        focus: parsed.focus,
        notes: "No drills matched — try a different focus.",
      },
    });
    revalidatePath("/planner");
    return;
  }

  await prisma.trainingSession.create({
    data: {
      userId: user.id,
      type: parsed.type,
      focus: parsed.focus,
      drills: {
        create: ordered.map((d, i) => ({ drillId: d.id, order: i })),
      },
    },
  });

  revalidatePath("/planner");
  revalidatePath("/");
}

export async function deleteSession(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("sessionId") ?? "");
  if (!id) return;
  await prisma.trainingSession.deleteMany({
    where: { id, userId: user.id },
  });
  revalidatePath("/planner");
}
