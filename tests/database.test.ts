import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { simplify, takeAiTurn } from "@/lib/ai";
import { addCard, listCards, setCardActive } from "@/lib/cards";
import { dayAfter, daysBetween } from "@/lib/day";
import { query, transaction } from "@/lib/db";
import { listCurrentMedicines, toggleDose } from "@/lib/doses";
import { demoPassword, demoVisitCode } from "@/lib/demo";
import { resetDemoData, setupDatabase } from "@/lib/schema";
import { getTotals } from "@/lib/totals";
import { checkLogin, createSession, createUser, deleteSession, findSessionUser, getBloodGroup, saveBloodGroup, type User } from "@/lib/users";
import {
  addMedicine, claimVisit, createVisit, finishVisit, getVisit, listMedicines, listVisits, saveAnswer, saveReturnOn, saveUnderstood,
} from "@/lib/visits";

async function login(email: string, password = demoPassword): Promise<User> {
  const result = await checkLogin(email, password, "test");
  if (!("user" in result)) throw new Error(result.error);
  return result.user;
}

const intake = {
  bodyPartIds: ["head"], symptomIds: ["symptom-fever"], alertIds: ["none"], durationId: "today", pain: 2, note: "",
};

beforeEach(() => transaction(resetDemoData));

describe("login", () => {
  test("every demo role can log in", async () => {
    for (const role of ["patient", "doctor", "admin"]) {
      expect((await login(`${role}@demo.test`)).role).toBe(role);
    }
  });

  test("wrong password and unknown email give the same answer", async () => {
    expect(await checkLogin("patient@demo.test", "wrong", "a")).toEqual({ error: "wrong" });
    expect(await checkLogin("nobody@demo.test", "wrong", "a")).toEqual({ error: "wrong" });
  });

  test("blocks after ten wrong tries, but only for that address", async () => {
    for (let i = 0; i < 10; i++) await checkLogin("doctor@demo.test", "wrong", "attacker");
    expect(await checkLogin("doctor@demo.test", demoPassword, "attacker")).toEqual({ error: "blocked" });
    expect(await checkLogin("doctor@demo.test", demoPassword, "judge")).toHaveProperty("user");
  });

  test("sessions end after logout", async () => {
    const token = await createSession("demo-patient");
    expect((await findSessionUser(token))?.id).toBe("demo-patient");
    await deleteSession(token);
    expect(await findSessionUser(token)).toBeNull();
  });

  test("the same email cannot register twice", async () => {
    expect(await createUser("patient", "ক", "new@demo.test", "password1")).toBe(true);
    expect(await createUser("patient", "খ", "new@demo.test", "password2")).toBe(false);
  });
});

describe("visits", () => {
  test("full visit: intake, code, answer, medicine, check, finish", async () => {
    const patient = await login("patient@demo.test");
    const doctor = await login("doctor@demo.test");
    const id = await createVisit(patient.id, intake);
    const created = await getVisit(patient, id);
    expect(created?.intake).toEqual(intake);

    expect(await claimVisit(doctor.id, created!.code.toLowerCase())).toBe(id);
    await saveAnswer(id, "question-eat", "yes");
    await saveAnswer(id, "question-eat", "no");
    await addMedicine(id, { name: "নমুনা", form: "syrup", amount: 0.5, times: ["night"], food: "after", days: 3 });
    const [medicine] = await listMedicines(id);
    expect(medicine).toMatchObject({ amount: 0.5, times: ["night"], understood: null });
    await saveUnderstood(id, medicine.id, true);
    await finishVisit(id);

    const finished = await getVisit(doctor, id);
    expect(finished).toMatchObject({ status: "done", answers: { "question-eat": "no" }, doctorName: doctor.name });
    expect((await listMedicines(id))[0].understood).toBe(true);
  });

  test("other people cannot open a visit, and neither can the admin", async () => {
    await createUser("patient", "অন্য রোগী", "other@demo.test", "password1");
    await createUser("doctor", "অন্য ডাক্তার", "other-doctor@demo.test", "password1");
    const others = [
      await login("other@demo.test", "password1"),
      await login("other-doctor@demo.test", "password1"),
      await login("admin@demo.test"),
    ];
    for (const user of others) {
      expect(await getVisit(user, "demo-visit-done")).toBeNull();
      expect(await listVisits(user)).toEqual([]);
    }
  });

  test("a code works for one doctor only, and not after the visit ends", async () => {
    await createUser("doctor", "দ্বিতীয় ডাক্তার", "second@demo.test", "password1");
    const second = await login("second@demo.test", "password1");
    expect(await claimVisit("demo-doctor", demoVisitCode)).toBe("demo-visit-open");
    expect(await claimVisit("demo-doctor", demoVisitCode)).toBe("demo-visit-open");
    expect(await claimVisit(second.id, demoVisitCode)).toBeNull();
    await finishVisit("demo-visit-open");
    expect(await claimVisit("demo-doctor", demoVisitCode)).toBeNull();
    expect(await claimVisit("demo-doctor", "NOPE99")).toBeNull();
  });
});

test("two demo resets at the same moment both work", async () => {
  await Promise.all([transaction(resetDemoData), transaction(resetDemoData)]);
  expect(await listVisits(await login("patient@demo.test"))).toHaveLength(2);
});

test("demo reset restores cards and demo visits", async () => {
  await setCardActive("symptom-fever", false);
  await addCard("symptom", "নতুন", "🆕");
  await createVisit("demo-patient", intake);
  await transaction(resetDemoData);

  const cards = await listCards();
  expect(cards.find((card) => card.id === "symptom-fever")?.active).toBe(true);
  expect(cards.find((card) => card.label === "নতুন")?.active).toBe(false);
  expect((await listVisits(await login("patient@demo.test"))).map((visit) => visit.id)).toEqual([
    "demo-visit-open", "demo-visit-done",
  ]);
});

describe("AI help", () => {
  beforeEach(() => query("delete from ai_uses"));
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  // No test calls the real service.
  function fakeAi(status: number, content: string) {
    const fake = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () =>
      Response.json({ choices: [{ message: { content } }] }, { status }));
    vi.stubEnv("OPENAI_API_KEY", "test-key");
    vi.stubGlobal("fetch", fake);
    return fake;
  }

  test("sends only the advice text and returns the steps", async () => {
    const steps = [{ icon: "🚶", text: "প্রতিদিন হাঁটুন" }];
    const fake = fakeAi(200, JSON.stringify({ steps }));
    expect(await simplify("advice", "demo-doctor", "প্রতিদিন হাঁটবেন")).toEqual(steps);
    const { messages } = JSON.parse(String(fake.mock.calls[0][1].body));
    expect(messages[1]).toEqual({ role: "user", content: "প্রতিদিন হাঁটবেন" });
    expect(messages).toHaveLength(2);
  });

  test("returns null on an error, a broken answer or an empty list", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    for (const [status, content] of [[500, "{}"], [200, "not json"], [200, '{"steps":[]}']] as const) {
      fakeAi(status, content);
      expect(await simplify("advice", "demo-doctor", "হাঁটুন")).toBeNull();
    }
  });

  test("does nothing without a key", async () => {
    const fake = fakeAi(200, "{}");
    vi.stubEnv("OPENAI_API_KEY", "");
    expect(await simplify("advice", "demo-doctor", "হাঁটুন")).toBeNull();
    expect(fake).not.toHaveBeenCalled();
  });

  test("stops after 40 requests a day for one user", async () => {
    for (let i = 0; i < 40; i++) expect(await takeAiTurn("demo-doctor")).toBe(true);
    expect(await takeAiTurn("demo-doctor")).toBe(false);
    expect(await takeAiTurn("demo-patient")).toBe(true);
  });

  test("stops after 200 requests a day for everyone", async () => {
    await query("insert into ai_uses (user_id) select 'demo-admin' from generate_series(1, 200)");
    expect(await takeAiTurn("demo-doctor")).toBe(false);
  });
});

test("a database from the first release is updated and keeps its visits", async () => {
  await query("alter table visits drop column steps, drop column questions, drop column return_on");
  await query("alter table users drop column blood_group");
  await query("drop table ai_uses, doses");
  await transaction(setupDatabase);
  const visits = await listVisits(await login("patient@demo.test"));
  expect(visits.map((visit) => [visit.steps, visit.questions])).toEqual([[[], []], [[], []]]);
  expect(await takeAiTurn("demo-doctor")).toBe(true);
});

describe("today's medicines", () => {
  const names = async (now?: Date) => (await listCurrentMedicines("demo-patient", now)).map((medicine) => medicine.name);

  test("counts the days before today and shows a missed dose", async () => {
    const [tablet, syrup] = await listCurrentMedicines("demo-patient");
    expect(tablet).toMatchObject({ dueBefore: 4, takenBefore: 3, takenToday: [], daysLeft: 3 });
    expect(syrup).toMatchObject({ dueBefore: 6, takenBefore: 5, takenToday: [] });
  });

  test("a medicine disappears when its days are over", async () => {
    const inDays = (days: number) => new Date(Date.now() + days * 86_400_000);
    expect(await names(inDays(2))).toHaveLength(2);
    expect(await names(inDays(3))).toEqual(["নমুনা সিরাপ খ"]);
    expect(await names(inDays(5))).toEqual([]);
  });

  test("ticks and unticks today's dose, but only the patient's own", async () => {
    const today = async () => (await listCurrentMedicines("demo-patient"))[0].takenToday;
    await toggleDose("demo-patient", "demo-medicine-1", "morning");
    expect(await today()).toEqual(["morning"]);
    await toggleDose("demo-patient", "demo-medicine-1", "noon"); // not a time for this medicine
    await toggleDose("demo-doctor", "demo-medicine-1", "night"); // not this person's medicine
    expect(await today()).toEqual(["morning"]);
    await toggleDose("demo-patient", "demo-medicine-1", "morning");
    expect(await today()).toEqual([]);
  });
});

test("keeps the next visit day and the blood group", async () => {
  await saveReturnOn("demo-visit-open", dayAfter(7));
  const visit = await getVisit(await login("patient@demo.test"), "demo-visit-open");
  expect(visit?.returnOn).toBe(dayAfter(7));
  expect(daysBetween(dayAfter(0), visit!.returnOn!)).toBe(7);
  await saveReturnOn("demo-visit-open", null);
  expect(await getBloodGroup("demo-patient")).toBe("B+");
  await saveBloodGroup("demo-patient", "O-");
  expect(await getBloodGroup("demo-patient")).toBe("O-");
});

test("the admin totals are only counts", async () => {
  await transaction(resetDemoData);
  await query("delete from ai_uses");
  expect(await getTotals()).toEqual({ visits: 2, checked: 1, understood: 1, aiToday: 0 });
});
