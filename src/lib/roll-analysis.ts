import "server-only";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import OpenAI from "openai";

const execFileAsync = promisify(execFile);

export function isAiEnabled(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

/**
 * Extract a handful of evenly spaced frames from the video as JPEG buffers.
 * Returns an empty array if ffmpeg is unavailable or the video cannot be read.
 */
async function extractFrames(videoPath: string, count = 4): Promise<Buffer[]> {
  const dir = await mkdtemp(path.join(tmpdir(), "bjj-frames-"));
  try {
    // fps filter to sample frames spread across the clip; cap the total output.
    await execFileAsync("ffmpeg", [
      "-i",
      videoPath,
      "-vf",
      "fps=1/2,scale=512:-1",
      "-frames:v",
      String(count),
      path.join(dir, "frame-%02d.jpg"),
      "-y",
    ]);
    const files = (await readdir(dir))
      .filter((f) => f.endsWith(".jpg"))
      .sort();
    return await Promise.all(
      files.slice(0, count).map((f) => readFile(path.join(dir, f))),
    );
  } catch {
    return [];
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

function mockFeedback(): string {
  return [
    "AI analysis is running in mock mode (no OPENAI_API_KEY configured).",
    "",
    "Sample feedback structure:",
    "- Posture: Keep your spine stacked when passing to avoid getting swept.",
    "- Grips: Establish a strong collar-and-sleeve grip before initiating attacks.",
    "- Pressure: Drive your hips forward during the guard pass to maintain control.",
    "- Next steps: Drill the knee-slice pass and focus on framing during escapes.",
    "",
    "Add an OPENAI_API_KEY to receive real vision-based feedback on your roll.",
  ].join("\n");
}

const SYSTEM_PROMPT =
  "You are a world-class Brazilian Jiu-Jitsu (BJJ) coach. You are shown a few frames " +
  "sampled from a video of a training roll. Give concise, actionable feedback in " +
  "markdown-free plain text with short bullet lines covering: posture, grips, pressure/positioning, " +
  "and 1-2 concrete next steps to drill. Be encouraging but specific.";

export async function analyzeRoll(videoPath: string): Promise<string> {
  if (!isAiEnabled()) {
    return mockFeedback();
  }

  const frames = await extractFrames(videoPath);
  if (frames.length === 0) {
    return (
      "Could not extract frames from the uploaded video for analysis. " +
      "Please upload a standard mp4/mov clip and try again."
    );
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const model = process.env.OPENAI_VISION_MODEL || "gpt-4o-mini";

  const imageContent = frames.map((buf) => ({
    type: "image_url" as const,
    image_url: {
      url: `data:image/jpeg;base64,${buf.toString("base64")}`,
    },
  }));

  const completion = await client.chat.completions.create({
    model,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: "Here are frames from my roll. What feedback do you have?",
          },
          ...imageContent,
        ],
      },
    ],
    max_tokens: 500,
  });

  return (
    completion.choices[0]?.message?.content?.trim() ||
    "No feedback was generated. Please try again."
  );
}
