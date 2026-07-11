export const BELTS = ["white", "blue", "purple", "brown", "black"] as const;
export type Belt = (typeof BELTS)[number];

export const BELT_LABELS: Record<Belt, string> = {
  white: "White Belt",
  blue: "Blue Belt",
  purple: "Purple Belt",
  brown: "Brown Belt",
  black: "Black Belt",
};

export const BELT_HEX: Record<Belt, string> = {
  white: "#e2e8f0",
  blue: "#2563eb",
  purple: "#7c3aed",
  brown: "#78350f",
  black: "#111827",
};

export const ROLES = ["PRACTITIONER", "COACH"] as const;
export type Role = (typeof ROLES)[number];

export const TECHNIQUE_STATUSES = [
  "NOT_STARTED",
  "PRACTICING",
  "MASTERED",
] as const;
export type TechniqueStatus = (typeof TECHNIQUE_STATUSES)[number];

export const STATUS_LABELS: Record<TechniqueStatus, string> = {
  NOT_STARTED: "Not started",
  PRACTICING: "Practicing",
  MASTERED: "Mastered",
};

export const SESSION_TYPES = ["SOLO", "PARTNER"] as const;
export type SessionType = (typeof SESSION_TYPES)[number];
