"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { TECHNIQUE_STATUSES } from "@/lib/constants";

const statusSchema = z.object({
  techniqueId: z.string().min(1),
  status: z.enum(TECHNIQUE_STATUSES),
});

export async function updateTechniqueStatus(formData: FormData) {
  const user = await requireUser();
  const parsed = statusSchema.parse({
    techniqueId: formData.get("techniqueId"),
    status: formData.get("status"),
  });

  await prisma.userTechnique.upsert({
    where: {
      userId_techniqueId: {
        userId: user.id,
        techniqueId: parsed.techniqueId,
      },
    },
    update: { status: parsed.status },
    create: {
      userId: user.id,
      techniqueId: parsed.techniqueId,
      status: parsed.status,
    },
  });

  revalidatePath("/techniques");
  revalidatePath("/");
}

const coachSchema = z.object({
  studentId: z.string().min(1),
  techniqueId: z.string().min(1),
  action: z.enum(["validate", "assign"]),
  note: z.string().optional(),
});

export async function coachReviewTechnique(formData: FormData) {
  const coach = await requireUser();
  if (coach.role !== "COACH") {
    throw new Error("FORBIDDEN");
  }

  const parsed = coachSchema.parse({
    studentId: formData.get("studentId"),
    techniqueId: formData.get("techniqueId"),
    action: formData.get("action"),
    note: formData.get("note") || undefined,
  });

  // Ensure the student belongs to this coach.
  const student = await prisma.user.findFirst({
    where: { id: parsed.studentId, coachId: coach.id },
  });
  if (!student) throw new Error("FORBIDDEN");

  const base = {
    userId: parsed.studentId,
    techniqueId: parsed.techniqueId,
  };

  if (parsed.action === "validate") {
    await prisma.userTechnique.upsert({
      where: { userId_techniqueId: base },
      update: {
        coachValidated: true,
        status: "MASTERED",
        coachNote: parsed.note,
        assignedPractice: null,
      },
      create: {
        ...base,
        coachValidated: true,
        status: "MASTERED",
        coachNote: parsed.note,
      },
    });
  } else {
    await prisma.userTechnique.upsert({
      where: { userId_techniqueId: base },
      update: {
        coachValidated: false,
        assignedPractice: parsed.note || "Keep drilling this technique.",
      },
      create: {
        ...base,
        status: "PRACTICING",
        assignedPractice: parsed.note || "Keep drilling this technique.",
      },
    });
  }

  revalidatePath("/coach");
  revalidatePath("/techniques");
}
