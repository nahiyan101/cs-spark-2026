import { randomInt, randomUUID } from "node:crypto";
import type { Option } from "./catalog";
import { query } from "./db";
import type { Medicine } from "./medicine";
import type { Step } from "./steps";
import type { Intake } from "./summary";
import type { User } from "./users";
import type { MedicineInput } from "./validation";

export type Visit = {
  id: string;
  code: string;
  patientId: string;
  patientName: string;
  doctorId: string | null;
  doctorName: string | null;
  status: "open" | "done";
  intake: Intake;
  answers: Record<string, string>;
  advice: string[];
  steps: Step[];
  /** Questions the doctor wrote for this visit only. */
  questions: Option[];
  /** The day of the next visit, such as 2027-01-07. */
  returnOn: string | null;
  createdAt: Date;
};

const selectVisit = `
  select v.id, v.code, v.status, v.intake, v.answers, v.advice, v.steps, v.questions, v.return_on as "returnOn",
    v.patient_id as "patientId", p.name as "patientName",
    v.doctor_id as "doctorId", d.name as "doctorName", v.created_at as "createdAt"
  from visits v
  join users p on p.id = v.patient_id
  left join users d on d.id = v.doctor_id`;

// No 0/O or 1/I/L, because people read the code from one screen and type it on another.
const codeLetters = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const newCode = () =>
  Array.from({ length: 6 }, () => codeLetters[randomInt(codeLetters.length)]).join("");

export async function createVisit(patientId: string, intake: Intake): Promise<string> {
  const id = randomUUID();
  await query("insert into visits (id, code, patient_id, intake) values ($1, $2, $3, $4)", [
    id, newCode(), patientId, JSON.stringify(intake),
  ]);
  return id;
}

/** Only the patient and the doctor of this visit may see it. Not even an admin can. */
export async function getVisit(user: User, id: string): Promise<Visit | null> {
  const [visit] = await query<Visit>(
    `${selectVisit} where v.id = $1 and (v.patient_id = $2 or v.doctor_id = $2)`,
    [id, user.id],
  );
  return visit ?? null;
}

export function listVisits(user: User): Promise<Visit[]> {
  const column = user.role === "doctor" ? "v.doctor_id" : "v.patient_id";
  return query<Visit>(`${selectVisit} where ${column} = $1 order by v.created_at desc limit 50`, [user.id]);
}

/** Links the doctor to an open visit. Returns null if the code is wrong or already taken. */
export async function claimVisit(doctorId: string, code: string): Promise<string | null> {
  const [visit] = await query<{ id: string }>(
    `update visits set doctor_id = $1
     where code = $2 and status = 'open' and (doctor_id is null or doctor_id = $1) returning id`,
    [doctorId, code.toUpperCase()],
  );
  return visit?.id ?? null;
}

export async function saveAnswer(visitId: string, questionId: string, answer: string): Promise<void> {
  await query("update visits set answers = answers || jsonb_build_object($2::text, $3::text) where id = $1", [
    visitId, questionId, answer,
  ]);
}

export async function saveAdvice(visitId: string, advice: string[]): Promise<void> {
  await query("update visits set advice = $2 where id = $1", [visitId, JSON.stringify(advice)]);
}

export async function saveSteps(visitId: string, steps: Step[]): Promise<void> {
  await query("update visits set steps = $2 where id = $1", [visitId, JSON.stringify(steps)]);
}

export async function saveQuestions(visitId: string, questions: Option[]): Promise<void> {
  await query("update visits set questions = $2 where id = $1", [visitId, JSON.stringify(questions)]);
}

export async function saveReturnOn(visitId: string, day: string | null): Promise<void> {
  await query("update visits set return_on = $2 where id = $1", [visitId, day]);
}

export async function finishVisit(visitId: string): Promise<void> {
  await query("update visits set status = 'done' where id = $1", [visitId]);
}

export function listMedicines(visitId: string): Promise<Medicine[]> {
  return query<Medicine>(
    `select id, name, form, amount, times, food, days, understood
     from medicines where visit_id = $1 order by created_at, id`,
    [visitId],
  );
}

export async function addMedicine(visitId: string, medicine: MedicineInput): Promise<void> {
  await query(
    `insert into medicines (id, visit_id, name, form, amount, times, food, days)
     values ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [randomUUID(), visitId, medicine.name, medicine.form, medicine.amount, JSON.stringify(medicine.times), medicine.food, medicine.days],
  );
}

export async function removeMedicine(visitId: string, medicineId: string): Promise<void> {
  await query("delete from medicines where id = $1 and visit_id = $2", [medicineId, visitId]);
}

export async function saveUnderstood(visitId: string, medicineId: string, understood: boolean): Promise<void> {
  await query("update medicines set understood = $3 where id = $1 and visit_id = $2", [
    medicineId, visitId, understood,
  ]);
}
