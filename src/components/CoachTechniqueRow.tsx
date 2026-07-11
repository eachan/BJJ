"use client";

import { useState, useTransition } from "react";
import { coachReviewTechnique } from "@/app/actions/techniques";

type Props = {
  studentId: string;
  techniqueId: string;
  name: string;
  status: string;
  coachValidated: boolean;
  assignedPractice: string | null;
};

export default function CoachTechniqueRow(props: Props) {
  const [note, setNote] = useState("");
  const [pending, startTransition] = useTransition();

  function run(action: "validate" | "assign") {
    const fd = new FormData();
    fd.set("studentId", props.studentId);
    fd.set("techniqueId", props.techniqueId);
    fd.set("action", action);
    if (note) fd.set("note", note);
    startTransition(async () => {
      await coachReviewTechnique(fd);
      setNote("");
    });
  }

  return (
    <div className="rounded-lg border border-slate-100 p-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">{props.name}</p>
          <p className="text-xs capitalize text-slate-400">
            {props.status.toLowerCase().replace("_", " ")}
            {props.coachValidated && " · ✓ verified"}
          </p>
        </div>
      </div>
      {props.assignedPractice && (
        <p className="mt-1 text-xs text-indigo-600">
          Assigned: {props.assignedPractice}
        </p>
      )}
      <div className="mt-2 flex flex-col gap-2">
        <input
          className="input py-1.5 text-xs"
          placeholder="Optional note / practice assignment"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <div className="flex gap-2">
          <button
            type="button"
            disabled={pending}
            onClick={() => run("validate")}
            className="flex-1 rounded-lg bg-emerald-600 px-2 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
          >
            Validate mastery
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => run("assign")}
            className="flex-1 rounded-lg bg-indigo-600 px-2 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
          >
            Assign practice
          </button>
        </div>
      </div>
    </div>
  );
}
