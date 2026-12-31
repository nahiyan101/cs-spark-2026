import { describe, expect, test } from "vitest";
import { toBn } from "@/lib/bn";
import { bodyParts, defaultCards, type Card } from "@/lib/catalog";
import { checkAnswer, doseText } from "@/lib/medicine";
import { hashPassword, verifyPassword } from "@/lib/password";
import { buildSummary, type Intake } from "@/lib/summary";
import { missingNumbers, parseSteps } from "@/lib/steps";
import { cleanText, isEmail, parseIntake, parseMedicine } from "@/lib/validation";

const cards: Card[] = defaultCards.map((card) => ({ ...card, active: true }));
const intake: Intake = {
  bodyPartIds: ["belly"],
  symptomIds: ["symptom-pain", "symptom-vomit"],
  alertIds: ["alert-drug-allergy"],
  durationId: "days",
  pain: 3,
  note: "",
};

test("numbers use Bangla digits", () => {
  expect(toBn(1205)).toBe("১২০৫");
});

test("catalog ids are unique", () => {
  for (const list of [bodyParts, defaultCards]) {
    expect(new Set(list.map((item) => item.id)).size).toBe(list.length);
  }
});

describe("doctor summary", () => {
  test("repeats what the patient tapped", () => {
    const lines = buildSummary(intake, cards);
    expect(lines.map((line) => `${line.title}: ${line.text}`)).toEqual([
      "সমস্যা: ব্যথা, বমি",
      "কোথায়: পেট",
      "কতদিন: ২-৩ দিন ধরে",
      "ব্যথা: বেশি (৪-এর মধ্যে ৩)",
      "সতর্কতা: ওষুধে অ্যালার্জি",
    ]);
  });

  test("marks warnings, and 'I don't know', as important", () => {
    const important = (alertIds: string[]) =>
      buildSummary({ ...intake, alertIds }, cards).find((line) => line.title === "সতর্কতা")?.important;
    expect(important(["alert-drug-allergy"])).toBe(true);
    expect(important(["unsure"])).toBe(true);
    expect(important(["none"])).toBe(false);
  });

  test("shows the note only when there is one", () => {
    expect(buildSummary({ ...intake, note: "রাতে বাড়ে" }, cards).at(-1)?.text).toBe("রাতে বাড়ে");
    expect(buildSummary(intake, cards)).toHaveLength(5);
  });
});

describe("intake validation", () => {
  test("accepts a correct intake", () => {
    expect(parseIntake(intake, cards)).toEqual(intake);
  });

  test.each([
    ["nothing", null],
    ["no body part", { ...intake, bodyPartIds: [] }],
    ["unknown symptom", { ...intake, symptomIds: ["symptom-magic"] }],
    ["a card of the wrong kind", { ...intake, symptomIds: ["advice-rest"] }],
    ["warnings left unanswered", { ...intake, alertIds: [] }],
    ["'none' together with a warning", { ...intake, alertIds: ["none", "alert-diabetes"] }],
    ["unknown duration", { ...intake, durationId: "never" }],
    ["pain above the scale", { ...intake, pain: 5 }],
    ["pain as text", { ...intake, pain: "3" }],
  ])("rejects %s", (_name, value) => {
    expect(parseIntake(value, cards)).toBeNull();
  });

  test("rejects a card the admin has hidden", () => {
    const hidden = cards.map((card) => ({ ...card, active: card.id !== "symptom-pain" }));
    expect(parseIntake(intake, hidden)).toBeNull();
  });
});

describe("medicine", () => {
  const form = (values: Record<string, string>, times = ["morning", "night"]) => {
    const data = new FormData();
    const all = { name: "নমুনা", form: "tablet", amount: "1", food: "after", days: "5", ...values };
    for (const [key, value] of Object.entries(all)) data.set(key, value);
    for (const time of times) data.append("times", time);
    return data;
  };

  test("accepts a correct form", () => {
    expect(parseMedicine(form({}))).toEqual({
      name: "নমুনা", form: "tablet", amount: 1, times: ["morning", "night"], food: "after", days: 5,
    });
  });

  test("rejects missing or impossible values", () => {
    expect(parseMedicine(form({ name: "  " }))).toBeNull();
    expect(parseMedicine(form({}, []))).toBeNull();
    expect(parseMedicine(form({ days: "0" }))).toBeNull();
    expect(parseMedicine(form({ days: "2.5" }))).toBeNull();
    expect(parseMedicine(form({ amount: "50" }))).toBeNull();
    expect(parseMedicine(form({ form: "drops", amount: "0.5" }))).toBeNull();
  });

  test("dose text", () => {
    expect(doseText("tablet", 0.5)).toBe("অর্ধেক");
    expect(doseText("tablet", 2)).toBe("২টি");
    expect(doseText("syrup", 0.5)).toBe("আধা চামচ");
    expect(doseText("drops", 3)).toBe("৩ ফোঁটা");
  });

  test("understanding check", () => {
    const medicine = { times: ["morning", "night"], food: "after" };
    expect(checkAnswer(medicine, { times: ["night", "morning"], food: "after" }).correct).toBe(true);
    expect(checkAnswer(medicine, { times: ["morning"], food: "after" })).toEqual({
      timesCorrect: false, foodCorrect: true, correct: false,
    });
    expect(checkAnswer(medicine, { times: ["morning", "noon", "night"], food: "after" }).correct).toBe(false);
    expect(checkAnswer(medicine, { times: ["morning", "night"], food: "before" }).foodCorrect).toBe(false);
  });
});

test("passwords are hashed and checked", async () => {
  const stored = await hashPassword("Demo1234!");
  expect(stored).not.toContain("Demo1234!");
  expect(await verifyPassword("Demo1234!", stored)).toBe(true);
  expect(await verifyPassword("wrong", stored)).toBe(false);
});

test("text helpers", () => {
  expect(cleanText("  a   b ", 10)).toBe("a b");
  expect(cleanText(42, 10)).toBe("");
  expect(isEmail("a@b.test")).toBe(true);
  expect(isEmail("a b@c")).toBe(false);
});

describe("advice steps", () => {
  test("keeps good steps and gives a plain icon when there is no emoji", () => {
    expect(parseSteps([{ icon: "🚶", text: " হাঁটুন " }, { icon: "walk", text: "বিশ্রাম" }])).toEqual([
      { icon: "🚶", text: "হাঁটুন" }, { icon: "👉", text: "বিশ্রাম" },
    ]);
  });

  test("refuses empty, oversized and broken lists", () => {
    const step = { icon: "🚶", text: "হাঁটুন" };
    for (const bad of [null, "text", [], [null], [{ icon: "🚶" }], Array(7).fill(step)]) {
      expect(parseSteps(bad)).toBeNull();
    }
  });

  test("finds a number the AI left out, in Bangla or English digits", () => {
    const steps = [{ icon: "🍲", text: "৭ দিন পর আসুন" }];
    expect(missingNumbers("Come back after 7 days", steps)).toEqual([]);
    expect(missingNumbers("২ সপ্তাহ ঝাল খাবেন না, 7 দিন পর আসবেন", steps)).toEqual(["2"]);
  });
});
