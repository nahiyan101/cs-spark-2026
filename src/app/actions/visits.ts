"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { listCards } from "@/lib/cards";
import { questionAnswers } from "@/lib/catalog";
import { checkAnswer } from "@/lib/medicine";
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
  await requireOpenVisit(visitId);
  const cards = await listCards();
  const question = cards.find((card) => card.id === questionId && card.kind === "question");
  if (!question || !questionAnswers.some((option) => option.id === answer)) return;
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
