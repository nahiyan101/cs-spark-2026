import { dayInDhaka, daysBetween } from "./day";
import { query } from "./db";
import type { Medicine } from "./medicine";

/** A medicine the patient should still be taking, with what they ticked so far. */
export type CurrentMedicine = Medicine & {
  takenToday: string[];
  /** Doses ticked and doses due on the full days before today. */
  takenBefore: number;
  dueBefore: number;
  /** Today counts too, so this is 1 on the last day. */
  daysLeft: number;
};

/** Medicines from finished visits whose number of days is not over yet. */
export async function listCurrentMedicines(patientId: string, now = new Date()): Promise<CurrentMedicine[]> {
  const [medicines, doses] = await Promise.all([
    query<Medicine & { startedAt: Date }>(
      `select m.id, m.name, m.form, m.amount, m.times, m.food, m.days, m.understood, v.created_at as "startedAt"
       from medicines m join visits v on v.id = m.visit_id
       where v.patient_id = $1 and v.status = 'done' order by v.created_at desc, m.created_at, m.id`,
      [patientId],
    ),
    query<{ medicineId: string; day: string; time: string }>(
      `select d.medicine_id as "medicineId", d.day, d.time
       from doses d join medicines m on m.id = d.medicine_id join visits v on v.id = m.visit_id
       where v.patient_id = $1`,
      [patientId],
    ),
  ]);
  const today = dayInDhaka(now);
  return medicines.flatMap(({ startedAt, ...medicine }) => {
    const daysPassed = daysBetween(dayInDhaka(startedAt), today);
    if (daysPassed >= medicine.days) return [];
    const ticks = doses.filter((dose) => dose.medicineId === medicine.id);
    return [{
      ...medicine,
      takenToday: ticks.filter((dose) => dose.day === today).map((dose) => dose.time),
      takenBefore: ticks.filter((dose) => dose.day !== today).length,
      dueBefore: daysPassed * medicine.times.length,
      daysLeft: medicine.days - daysPassed,
    }];
  });
}

/** Ticks one of today's doses, or removes the tick. Ignores medicines that are not this patient's. */
export async function toggleDose(patientId: string, medicineId: string, time: string): Promise<void> {
  const medicine = (await listCurrentMedicines(patientId)).find((item) => item.id === medicineId);
  if (!medicine?.times.includes(time)) return;
  const values = [medicineId, dayInDhaka(new Date()), time];
  if (medicine.takenToday.includes(time)) {
    await query("delete from doses where medicine_id = $1 and day = $2 and time = $3", values);
  } else {
    await query("insert into doses (medicine_id, day, time) values ($1, $2, $3) on conflict do nothing", values);
  }
}
