import { BELT_HEX, BELT_LABELS, type Belt } from "@/lib/constants";

export default function BeltBadge({
  belt,
  stripes = 0,
}: {
  belt: string;
  stripes?: number;
}) {
  const key = (belt in BELT_HEX ? belt : "white") as Belt;
  const isLight = key === "white";
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ring-black/10"
      style={{
        backgroundColor: BELT_HEX[key],
        color: isLight ? "#0f172a" : "#ffffff",
      }}
    >
      {BELT_LABELS[key]}
      {stripes > 0 && (
        <span className="flex gap-0.5">
          {Array.from({ length: stripes }).map((_, i) => (
            <span
              key={i}
              className="inline-block h-2.5 w-1 rounded-sm"
              style={{ backgroundColor: isLight ? "#0f172a" : "#ffffff" }}
            />
          ))}
        </span>
      )}
    </span>
  );
}
