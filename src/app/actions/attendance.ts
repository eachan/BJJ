"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";

const schema = z.object({
  gym: z.string().min(1, "Gym is required"),
  date: z.string().optional(),
  durationMin: z.coerce.number().int().min(1).max(600).default(60),
  notes: z.string().optional(),
});

export async function logAttendance(formData: FormData) {
  const user = await requireUser();
  const parsed = schema.parse({
    gym: formData.get("gym"),
    date: formData.get("date") || undefined,
    durationMin: formData.get("durationMin") || 60,
    notes: formData.get("notes") || undefined,
  });

  await prisma.attendance.create({
    data: {
      userId: user.id,
      gym: parsed.gym,
      date: parsed.date ? new Date(parsed.date) : new Date(),
      durationMin: parsed.durationMin,
      notes: parsed.notes,
    },
  });

  revalidatePath("/attendance");
  revalidatePath("/");
}

export async function deleteAttendance(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("attendanceId") ?? "");
  if (!id) return;
  await prisma.attendance.deleteMany({ where: { id, userId: user.id } });
  revalidatePath("/attendance");
}
