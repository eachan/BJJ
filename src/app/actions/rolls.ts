"use server";

import { revalidatePath } from "next/cache";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { analyzeRoll } from "@/lib/roll-analysis";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const MAX_BYTES = 50 * 1024 * 1024; // 50MB

function sanitize(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-60);
}

export async function uploadAndAnalyzeRoll(formData: FormData) {
  const user = await requireUser();
  const file = formData.get("video");

  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Please choose a video file to upload.");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("Video is too large (max 50MB).");
  }

  await mkdir(UPLOAD_DIR, { recursive: true });

  const safeName = sanitize(file.name || "roll.mp4");
  const stored = `${Date.now()}-${safeName}`;
  const diskPath = path.join(UPLOAD_DIR, stored);

  const bytes = Buffer.from(await file.arrayBuffer());
  await writeFile(diskPath, bytes);

  const roll = await prisma.rollVideo.create({
    data: {
      userId: user.id,
      filename: file.name || safeName,
      url: `/uploads/${stored}`,
      status: "ANALYZING",
    },
  });

  revalidatePath("/rolls");

  try {
    const feedback = await analyzeRoll(diskPath);
    await prisma.rollVideo.update({
      where: { id: roll.id },
      data: { status: "DONE", feedback },
    });
  } catch (err) {
    await prisma.rollVideo.update({
      where: { id: roll.id },
      data: {
        status: "ERROR",
        feedback:
          err instanceof Error ? err.message : "Analysis failed unexpectedly.",
      },
    });
  }

  revalidatePath("/rolls");
}

export async function deleteRoll(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("rollId") ?? "");
  if (!id) return;
  await prisma.rollVideo.deleteMany({ where: { id, userId: user.id } });
  revalidatePath("/rolls");
}
