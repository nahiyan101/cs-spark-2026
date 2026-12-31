"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { simplify, type TextKind } from "@/lib/ai";
import { requireUser } from "@/lib/auth";
import { toBn } from "@/lib/bn";
import { listCards } from "@/lib/cards";
import { questionAnswers, returnDays } from "@/lib/catalog";
import { dayAfter } from "@/lib/day";
import { checkAnswer } from "@/lib/medicine";
import { maxQuestions, maxSteps, maxTextLength, missingNumbers, parseSteps, type Step } from "@/lib/steps";
import { cleanText, parseIntake, parseMedicine } from "@/lib/validation";
import * as visits from "@/lib/visits";
import type { FormState } from "./auth";

/**
 * Loads a visit that this person may change. The patient is allowed too, because
 * the doctor often works on the patient's own phone. A finished visit is locked.
 */
async function requireOpenVisit(visitId: string) {
  const user = await requireUser();
  const visit = await visits.getVisit(user, visitId);
  if (!visit || visit.status !== "open") throw new Error("Visit is not available");
  return visit;
}

const refresh = (visitId: string) => revalidatePath(`/visits/${visitId}`, "layout");

export async function createVisit(input: unknown): Promise<{ error: string }> {
  const user = await requireUser("patient");
  const intake = parseIntake(input, await listCards());
  if (!intake) return { error: "কিছু তথ্য বাকি আছে। আগের ধাপগুলো আবার দেখুন।" };
  redirect(`/visits/${await visits.createVisit(user.id, intake)}`);
}

export async function openByCode(_state: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser("doctor");
  const visitId = await visits.claimVisit(user.id, cleanText(form.get("code"), 10));
  if (!visitId) return { error: "এই কোডে কোনো খোলা ভিজিট নেই। রোগীর ফোনে কোডটা আবার দেখুন।" };
  redirect(`/visits/${visitId}/doctor`);
}

export async function answerQuestion(visitId: string, questionId: string, answer: string): Promise<void> {
  const visit = await requireOpenVisit(visitId);
  const known = [...(await listCards()).filter((card) => card.kind === "question"), ...visit.questions];
  if (!known.some((question) => question.id === questionId) || !questionAnswers.some((option) => option.id === answer)) return;
  await visits.saveAnswer(visitId, questionId, answer);
  refresh(visitId);
}

export async function addMedicine(visitId: string, _state: FormState, form: FormData): Promise<FormState> {
  await requireOpenVisit(visitId);
  const medicine = parseMedicine(form);
  if (!medicine) return { error: "নাম, পরিমাণ, সময় আর কতদিন (১-৯০) ঠিকমতো দিন।" };
  if ((await visits.listMedicines(visitId)).length >= 20) return { error: "সর্বোচ্চ ২০টি ওষুধ দেওয়া যায়।" };
  await visits.addMedicine(visitId, medicine);
  refresh(visitId);
  return { success: `${medicine.name} যোগ হয়েছে।` };
}

export async function removeMedicine(visitId: string, medicineId: string): Promise<void> {
  await requireOpenVisit(visitId);
  await visits.removeMedicine(visitId, medicineId);
  refresh(visitId);
}

export async function toggleAdvice(visitId: string, adviceId: string): Promise<void> {
  const visit = await requireOpenVisit(visitId);
  const cards = await listCards();
  if (!cards.some((card) => card.id === adviceId && card.kind === "advice")) return;
  const advice = visit.advice.includes(adviceId)
    ? visit.advice.filter((id) => id !== adviceId)
    : [...visit.advice, adviceId];
  await visits.saveAdvice(visitId, advice);
  refresh(visitId);
}

/**
 * Makes the doctor's own advice or question simple. Nothing is saved here: the doctor reads the draft first.
 * Without AI, the draft is the doctor's text as written, so the visit can always go on.
 */
export async function draftText(visitId: string, kind: TextKind, input: string): Promise<{ steps: Step[]; warning?: string }> {
  await requireOpenVisit(visitId);
  const text = cleanText(input, maxTextLength);
  const steps = text && (await simplify(kind === "question" ? "question" : "advice", (await requireUser()).id, text));
  if (!steps) {
    const tip = kind === "question" ? " হ্যাঁ বা না দিয়ে উত্তর হয়, এমন প্রশ্ন লিখলে ভালো।" : "";
    return { steps: [{ icon: "📝", text }], warning: `AI এটা সাজাতে পারেনি। আপনার লেখাটাই দেখানো যাবে।${tip}` };
  }
  const missing = missingNumbers(text, steps);
  return {
    steps,
    warning: missing.length > 0 ? `এই সংখ্যা বাদ পড়েছে: ${missing.map((number) => toBn(Number(number))).join(", ")}` : undefined,
  };
}

/** Adds the questions the doctor approved to the picture questions of this visit. */
export async function saveQuestions(visitId: string, input: unknown): Promise<FormState> {
  const visit = await requireOpenVisit(visitId);
  const steps = parseSteps(input);
  if (!steps) return { error: "প্রশ্নটা আবার লিখুন।" };
  if (visit.questions.length + steps.length > maxQuestions) return { error: `সর্বোচ্চ ${toBn(maxQuestions)}টি নিজের প্রশ্ন দেওয়া যায়।` };
  const added = steps.map((step) => ({ id: `own-${randomUUID()}`, icon: step.icon, label: step.text }));
  await visits.saveQuestions(visitId, [...visit.questions, ...added]);
  refresh(visitId);
}

/** Saves the steps the doctor approved. */
export async function saveSteps(visitId: string, input: unknown): Promise<FormState> {
  const visit = await requireOpenVisit(visitId);
  const steps = parseSteps(input);
  if (!steps) return { error: "পরামর্শটা আবার লিখুন।" };
  if (visit.steps.length + steps.length > maxSteps) return { error: `সর্বোচ্চ ${toBn(maxSteps)}টি পরামর্শ দেওয়া যায়।` };
  await visits.saveSteps(visitId, [...visit.steps, ...steps]);
  refresh(visitId);
}

export async function clearSteps(visitId: string): Promise<void> {
  await requireOpenVisit(visitId);
  await visits.saveSteps(visitId, []);
  refresh(visitId);
}

/** Sets the next visit. Choosing the same day again removes it. */
export async function toggleReturn(visitId: string, days: number): Promise<void> {
  const visit = await requireOpenVisit(visitId);
  if (!returnDays.includes(days)) return;
  const day = dayAfter(days);
  await visits.saveReturnOn(visitId, visit.returnOn === day ? null : day);
  refresh(visitId);
}

/** Checks one medicine answer on the server and remembers whether the patient understood. */
export async function checkMedicine(
  visitId: string,
  medicineId: string,
  answer: { times: string[]; food: string },
) {
  const visit = await visits.getVisit(await requireUser(), visitId);
  const medicine = visit && (await visits.listMedicines(visitId)).find((item) => item.id === medicineId);
  if (!medicine || !Array.isArray(answer?.times)) throw new Error("Medicine is not available");
  const result = checkAnswer(medicine, answer);
  await visits.saveUnderstood(visitId, medicineId, result.correct);
  refresh(visitId);
  return result;
}

export async function finishVisit(visitId: string): Promise<void> {
  await requireOpenVisit(visitId);
  await visits.finishVisit(visitId);
  refresh(visitId);
  redirect(`/visits/${visitId}`);
}
