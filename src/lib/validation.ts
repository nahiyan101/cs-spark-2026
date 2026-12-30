import {
  alertAnswers,
  amounts,
  bodyParts,
  doseTimes,
  durations,
  foodOptions,
  medicineForms,
  painLevels,
  type Card,
  type Option,
} from "./catalog";
import type { Medicine } from "./medicine";
import type { Intake } from "./summary";

// Everything from the browser is untrusted, so each function rebuilds its value
// from checked parts and returns null when something is wrong.

export function cleanText(value: unknown, maxLength: number): string {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, maxLength) : "";
}

export function isEmail(value: string): boolean {
  return value.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function knownIds(value: unknown, options: Option[]): string[] | null {
  if (!Array.isArray(value) || value.length === 0) return null;
  const allowed = new Set(options.map((option) => option.id));
  const ids = [...new Set(value)];
  return ids.every((id) => allowed.has(id)) ? ids : null;
}

const has = (options: Option[], id: unknown): id is string =>
  options.some((option) => option.id === id);

export function parseIntake(value: unknown, cards: Card[]): Intake | null {
  if (typeof value !== "object" || value === null) return null;
  const input = value as Record<string, unknown>;
  const active = (kind: Card["kind"]) => cards.filter((card) => card.kind === kind && card.active);

  const bodyPartIds = knownIds(input.bodyPartIds, bodyParts);
  const symptomIds = knownIds(input.symptomIds, active("symptom"));
  const alertIds = knownIds(input.alertIds, [...active("alert"), ...alertAnswers]);
  if (!bodyPartIds || !symptomIds || !alertIds) return null;

  // "None of these" or "I don't know" cannot be combined with a warning.
  if (alertIds.length > 1 && alertIds.some((id) => has(alertAnswers, id))) return null;
  if (!has(durations, input.durationId)) return null;
  const pain = input.pain;
  if (typeof pain !== "number" || !Number.isInteger(pain) || !painLevels[pain]) return null;

  return {
    bodyPartIds,
    symptomIds,
    alertIds,
    durationId: input.durationId,
    pain,
    note: cleanText(input.note, 300),
  };
}

export type MedicineInput = Omit<Medicine, "id" | "understood">;

export function parseMedicine(form: FormData): MedicineInput | null {
  const name = cleanText(form.get("name"), 80);
  const kind = form.get("form");
  const amount = Number(form.get("amount"));
  const times = knownIds(form.getAll("times"), doseTimes);
  const food = form.get("food");
  const days = Number(form.get("days"));

  if (!name || !times || !has(medicineForms, kind) || !has(foodOptions, food)) return null;
  if (!amounts.includes(amount) || (kind === "drops" && amount < 1)) return null;
  if (!Number.isInteger(days) || days < 1 || days > 90) return null;
  return { name, form: kind, amount, times, food, days };
}
