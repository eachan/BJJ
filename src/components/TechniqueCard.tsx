"use client";

import { useTransition } from "react";
import { updateTechniqueStatus } from "@/app/actions/techniques";
import {
  STATUS_LABELS,
  TECHNIQUE_STATUSES,
  type TechniqueStatus,
} from "@/lib/constants";

type Props = {
  id: string;
  name: string;
  category: string;
  description: string;
  status: TechniqueStatus;
  coachValidated: boolean;
  assignedPractice: string | null;
  coachNote: string | null;
};

const statusStyles: Record<TechniqueStatus, string> = {
  NOT_STARTED: "bg-slate-100 text-slate-600",
  PRACTICING: "bg-amber-100 text-amber-700",
  MASTERED: "bg-emerald-100 text-emerald-700",
};

export default function TechniqueCard(props: Props) {
  const [pending, startTransition] = useTransition();

  function setStatus(status: TechniqueStatus) {
    const fd = new FormData();
    fd.set("techniqueId", props.id);
    fd.set("status", status);
    startTransition(() => {
      void updateTechniqueStatus(fd);
    });
  }

  return (
    <div className="card">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{props.name}</p>
          <p className="text-xs uppercase tracking-wide text-slate-400">
            {props.category}
          </p>
        </div>
        {props.coachValidated && (
          <span className="rounded-full bg-emerald-100 px-2 py-1 text-[11px] font-semibold text-emerald-700">
            ✓ Coach verified
          </span>
        )}
      </div>
      <p className="mt-1 text-sm text-slate-500">{props.description}</p>

      {props.assignedPractice && (
        <p className="mt-2 rounded-lg bg-indigo-50 px-3 py-2 text-xs text-indigo-700">
          <span className="font-semibold">Coach assigned: </span>
          {props.assignedPractice}
        </p>
      )}
      {props.coachNote && (
        <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
          <span className="font-semibold">Coach note: </span>
          {props.coachNote}
        </p>
      )}

      <div className="mt-3 flex gap-2">
        {TECHNIQUE_STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            disabled={pending}
            onClick={() => setStatus(s)}
            className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
              props.status === s
                ? statusStyles[s] + " ring-2 ring-offset-1 ring-current"
                : "bg-slate-50 text-slate-400 hover:bg-slate-100"
            }`}
          >
            {STATUS_LABELS[s]}
          </button>
        ))}
      </div>
    </div>
  );
}
