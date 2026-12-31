import { defaultCards } from "./catalog";
import { dayAfter } from "./day";
import { demoPassword, demoUsers, demoVisitCode } from "./demo";
import { hashPassword } from "./password";

export type Run = <T>(sql: string, params?: unknown[]) => Promise<T[]>;

const tables = [
  `create table if not exists users (
    id text primary key,
    email text not null unique,
    password_hash text not null,
    name text not null,
    role text not null check (role in ('patient', 'doctor', 'admin'))
  )`,
  `create table if not exists sessions (
    token_hash text primary key,
    user_id text not null references users(id) on delete cascade,
    expires_at timestamptz not null
  )`,
  `create table if not exists login_failures (
    key text not null,
    created_at timestamptz not null default now()
  )`,
  `create index if not exists login_failures_key on login_failures (key, created_at)`,
  `create table if not exists cards (
    id text primary key,
    kind text not null check (kind in ('symptom', 'alert', 'question', 'advice')),
    label text not null,
    icon text not null,
    active boolean not null default true,
    position serial
  )`,
  `create table if not exists visits (
    id text primary key,
    code text not null unique,
    patient_id text not null references users(id) on delete cascade,
    doctor_id text references users(id) on delete set null,
    status text not null default 'open' check (status in ('open', 'done')),
    intake jsonb not null,
    answers jsonb not null default '{}',
    advice jsonb not null default '[]',
    created_at timestamptz not null default now()
  )`,
  // Added after the first release, so it also updates a database that already exists.
  `alter table visits add column if not exists steps jsonb not null default '[]'`,
  `alter table visits add column if not exists questions jsonb not null default '[]'`,
  `alter table visits add column if not exists return_on text`,
  `alter table users add column if not exists blood_group text`,
  `create index if not exists visits_patient on visits (patient_id, created_at desc)`,
  `create index if not exists visits_doctor on visits (doctor_id, created_at desc)`,
  `create table if not exists medicines (
    id text primary key,
    visit_id text not null references visits(id) on delete cascade,
    name text not null,
    form text not null,
    amount real not null,
    times jsonb not null,
    food text not null,
    days integer not null,
    understood boolean,
    created_at timestamptz not null default now()
  )`,
  `create index if not exists medicines_visit on medicines (visit_id, created_at)`,
  `create table if not exists doses (
    medicine_id text not null references medicines(id) on delete cascade,
    day text not null,
    time text not null,
    primary key (medicine_id, day, time)
  )`,
  `create table if not exists ai_uses (
    user_id text not null references users(id) on delete cascade,
    created_at timestamptz not null default now()
  )`,
  `create index if not exists ai_uses_time on ai_uses (created_at)`,
];

/** Makes others wait until this transaction ends, so two servers never set up or reset together. */
const waitForTurn = (run: Run) => run("select pg_advisory_xact_lock(20261230)");

/** Creates missing tables, starting cards and demo accounts. Safe to run again, in a transaction. */
export async function setupDatabase(run: Run): Promise<void> {
  await waitForTurn(run);
  for (const sql of tables) await run(sql);

  for (const card of defaultCards) {
    await run(
      "insert into cards (id, kind, label, icon) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [card.id, card.kind, card.label, card.icon],
    );
  }

  const existing = await run<{ id: string }>("select id from users where id = $1", [demoUsers[0].id]);
  if (existing.length > 0) return;
  const passwordHash = await hashPassword(demoPassword);
  for (const user of demoUsers) {
    await run(
      "insert into users (id, email, password_hash, name, role) values ($1, $2, $3, $4, $5)",
      [user.id, user.email, passwordHash, user.name, user.role],
    );
  }
  await resetDemoData(run);
}

/**
 * Puts the demo accounts back to their starting state. Other users' visits are not touched.
 * Run it in a transaction.
 */
export async function resetDemoData(run: Run): Promise<void> {
  await waitForTurn(run);
  const [patient, doctor] = demoUsers;
  await run("delete from visits where patient_id = $1", [patient.id]);
  const defaultIds = JSON.stringify(defaultCards.map((card) => card.id));
  await run("update cards set active = id in (select jsonb_array_elements_text($1::jsonb))", [defaultIds]);

  const addVisit = (id: string, code: string, doctorId: string | null, status: string, intake: object, answers: object, advice: string[], daysAgo: number) =>
    run(
      `insert into visits (id, code, patient_id, doctor_id, status, intake, answers, advice, created_at)
       values ($1, $2, $3, $4, $5, $6, $7, $8, now() - $9 * interval '1 day')`,
      [id, code, patient.id, doctorId, status, JSON.stringify(intake), JSON.stringify(answers), JSON.stringify(advice), daysAgo],
    );

  await addVisit(
    "demo-visit-done", "DEMO23", doctor.id, "done",
    { bodyPartIds: ["throat"], symptomIds: ["symptom-cough", "symptom-fever"], alertIds: ["none"], durationId: "days", pain: 1, note: "" },
    { "question-eat": "yes", "question-sleep": "no" },
    ["advice-rest", "advice-water"], 2,
  );
  await run("update visits set return_on = $1 where id = 'demo-visit-done'", [dayAfter(5)]);
  await run("update users set blood_group = 'B+' where id = $1", [patient.id]);
  await addVisit(
    "demo-visit-open", demoVisitCode, null, "open",
    { bodyPartIds: ["belly"], symptomIds: ["symptom-pain", "symptom-vomit"], alertIds: ["alert-drug-allergy"], durationId: "days", pain: 3, note: "" },
    {}, [], 0,
  );
  // Invented names, so nobody mistakes the demo for medical advice.
  const medicines = [
    ["demo-medicine-1", "নমুনা ট্যাবলেট ক", "tablet", 1, ["morning", "night"], "after", 5, true],
    ["demo-medicine-2", "নমুনা সিরাপ খ", "syrup", 2, ["morning", "noon", "night"], "before", 7, null],
  ];
  for (const [id, name, form, amount, times, food, days, understood] of medicines) {
    await run(
      `insert into medicines (id, visit_id, name, form, amount, times, food, days, understood)
       values ($1, 'demo-visit-done', $2, $3, $4, $5, $6, $7, $8)`,
      [id, name, form, amount, JSON.stringify(times), food, days, understood],
    );
  }
  // Two days of ticks, with one missed dose of each medicine.
  const dosesTaken = [
    ["demo-medicine-1", 2, ["morning", "night"]], ["demo-medicine-1", 1, ["morning"]],
    ["demo-medicine-2", 2, ["morning", "noon", "night"]], ["demo-medicine-2", 1, ["morning", "night"]],
  ] as const;
  for (const [id, daysAgo, times] of dosesTaken) {
    for (const time of times) await run("insert into doses (medicine_id, day, time) values ($1, $2, $3)", [id, dayAfter(-daysAgo), time]);
  }
}
