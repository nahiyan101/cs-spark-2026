import { toBn } from "./bn";

export type Medicine = {
  id: string;
  name: string;
  form: string;
  amount: number;
  times: string[];
  food: string;
  days: number;
  understood: boolean | null;
};

/** Text for one dose, e.g. "১টি", "অর্ধেক", "২ চামচ". */
export function doseText(form: string, amount: number): string {
  if (form === "cream") return "পাতলা করে লাগান";
  if (form === "tablet") return amount === 0.5 ? "অর্ধেক" : `${toBn(amount)}টি`;
  const unit = form === "syrup" ? "চামচ" : "ফোঁটা";
  return `${amount === 0.5 ? "আধা" : toBn(amount)} ${unit}`;
}

export type CheckResult = { timesCorrect: boolean; foodCorrect: boolean; correct: boolean };

/** Compares what the patient tapped with what the doctor wrote. */
export function checkAnswer(
  medicine: Pick<Medicine, "times" | "food">,
  answer: { times: string[]; food: string },
): CheckResult {
  const picked = new Set(answer.times);
  const timesCorrect =
    picked.size === medicine.times.length && medicine.times.every((time) => picked.has(time));
  const foodCorrect = answer.food === medicine.food;
  return { timesCorrect, foodCorrect, correct: timesCorrect && foodCorrect };
}
