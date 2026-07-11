"use client";

import { useRef } from "react";
import { useFormStatus } from "react-dom";
import { uploadAndAnalyzeRoll } from "@/app/actions/rolls";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-primary w-full" disabled={pending}>
      {pending ? "Uploading & analyzing…" : "Analyze my roll"}
    </button>
  );
}

export default function RollUploadForm({ aiEnabled }: { aiEnabled: boolean }) {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={async (fd) => {
        await uploadAndAnalyzeRoll(fd);
        formRef.current?.reset();
      }}
      className="card flex flex-col gap-3"
    >
      <div>
        <label className="label" htmlFor="video">
          Upload a roll (mp4/mov)
        </label>
        <input
          id="video"
          name="video"
          type="file"
          accept="video/*"
          required
          className="input file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3 file:py-1.5 file:text-white"
        />
      </div>
      <p className="text-xs text-slate-400">
        {aiEnabled
          ? "Frames are sampled and sent to the vision AI for feedback."
          : "Running in mock mode — add OPENAI_API_KEY for real AI feedback."}
      </p>
      <SubmitButton />
    </form>
  );
}
