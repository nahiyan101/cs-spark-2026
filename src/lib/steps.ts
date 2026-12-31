import { cleanText } from "./validation";

/** One thing the patient must do or answer, shown as a picture with a short text. */
export type Step = { icon: string; text: string };

export const maxTextLength = 300;
export const maxSteps = 12;
export const maxQuestions = 8;

/** Checks steps that came from the AI or the browser. Returns null when they cannot be used. */
export function parseSteps(value: unknown): Step[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > 6) return null;
  const steps = value.map((item) => {
    const icon = cleanText(item?.icon, 16);
    return { icon: /\p{Extended_Pictographic}/u.test(icon) ? icon : "👉", text: cleanText(item?.text, maxTextLength) };
  });
  return steps.every((step) => step.text) ? steps : null;
}

const numbersIn = (text: string) =>
  text.replace(/[০-৯]/g, (digit) => String("০১২৩৪৫৬৭৮৯".indexOf(digit))).match(/\d+/g) ?? [];

/** Numbers the doctor wrote that are missing from the steps, such as a lost "2 weeks". */
export function missingNumbers(advice: string, steps: Step[]): string[] {
  const kept = new Set(numbersIn(steps.map((step) => step.text).join(" ")));
  return [...new Set(numbersIn(advice))].filter((number) => !kept.has(number));
}
