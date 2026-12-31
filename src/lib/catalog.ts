// Every picture choice in the app. Fixed lists live here. The "cards" are only
// the starting set: they are copied to the database, where the admin manages them.

export type Option = { id: string; label: string; icon: string };

/** Parts without an icon are shown on the body drawing instead (see BodyMap). */
export const bodyParts: Option[] = [
  { id: "head", label: "মাথা", icon: "" },
  { id: "eye", label: "চোখ", icon: "👁️" },
  { id: "ear", label: "কান", icon: "👂" },
  { id: "mouth", label: "মুখ ও দাঁত", icon: "👄" },
  { id: "throat", label: "গলা", icon: "" },
  { id: "chest", label: "বুক", icon: "" },
  { id: "belly", label: "পেট", icon: "" },
  { id: "back", label: "পিঠ ও কোমর", icon: "" },
  { id: "arm", label: "হাত", icon: "" },
  { id: "leg", label: "পা", icon: "" },
  { id: "whole", label: "সারা শরীর", icon: "" },
];

export const durations: Option[] = [
  { id: "today", label: "আজ থেকে", icon: "📅" },
  { id: "days", label: "২-৩ দিন ধরে", icon: "📅📅" },
  { id: "week", label: "প্রায় ১ সপ্তাহ ধরে", icon: "🗓️" },
  { id: "month", label: "প্রায় ১ মাস ধরে", icon: "🌙" },
  { id: "longer", label: "অনেক দিন ধরে", icon: "⏳" },
];

/** The position in this list is the pain level, 0 to 4. */
export const painLevels: Option[] = [
  { id: "0", label: "ব্যথা নেই", icon: "🙂" },
  { id: "1", label: "অল্প", icon: "😐" },
  { id: "2", label: "মাঝারি", icon: "🙁" },
  { id: "3", label: "বেশি", icon: "😣" },
  { id: "4", label: "অসহ্য", icon: "😭" },
];

/** Answers that replace all other warnings. Always available, never hidden. */
export const alertAnswers: Option[] = [
  { id: "none", label: "এগুলোর কোনোটাই নেই", icon: "✅" },
  { id: "unsure", label: "জানি না", icon: "❓" },
];

export const questionAnswers: Option[] = [
  { id: "yes", label: "হ্যাঁ", icon: "✅" },
  { id: "no", label: "না", icon: "❌" },
  { id: "unsure", label: "বুঝিনি / জানি না", icon: "❓" },
];

export const doseTimes: Option[] = [
  { id: "morning", label: "সকাল", icon: "🌅" },
  { id: "noon", label: "দুপুর", icon: "☀️" },
  { id: "night", label: "রাত", icon: "🌙" },
];

export const foodOptions: Option[] = [
  { id: "before", label: "খাওয়ার আগে", icon: "💊➡️🍛" },
  { id: "after", label: "খাওয়ার পরে", icon: "🍛➡️💊" },
  { id: "any", label: "আগে বা পরে, দুটোই চলবে", icon: "🍛👌" },
];

export const medicineForms: Option[] = [
  { id: "tablet", label: "ট্যাবলেট / ক্যাপসুল", icon: "💊" },
  { id: "syrup", label: "সিরাপ", icon: "🥄" },
  { id: "drops", label: "ড্রপ", icon: "💧" },
  { id: "cream", label: "মলম", icon: "🧴" },
];

/** 999 is the national emergency number of Bangladesh. */
export const emergencyPhrases: Option[] = [
  { id: "ambulance", label: "৯৯৯-এ ফোন করে অ্যাম্বুলেন্স ডাকুন", icon: "🚑" },
  { id: "hospital", label: "আমাকে হাসপাতালে নিয়ে যান", icon: "🏥" },
  { id: "write", label: "এখানে লিখে বলুন", icon: "✍️" },
  { id: "family", label: "আমার পরিবারকে ফোন করুন", icon: "📞" },
];

/** What a patient may want to ask or tell during a visit. */
export const patientPhrases: Option[] = [
  { id: "again", label: "আবার বুঝিয়ে দিন", icon: "🔁" },
  { id: "write", label: "লিখে দিন", icon: "✍️" },
  { id: "what", label: "আমার কী হয়েছে?", icon: "🤔" },
  { id: "when", label: "কতদিনে ভালো হব?", icon: "⏳" },
  { id: "cost", label: "কত খরচ হবে?", icon: "💰" },
  { id: "test", label: "পরীক্ষা কোথায় করাব?", icon: "🧪" },
  { id: "stop", label: "ব্যথা লাগছে, থামুন", icon: "✋" },
  { id: "toilet", label: "টয়লেট কোথায়?", icon: "🚻" },
];

export const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

/** Choices for the next visit, in days from today. */
export const returnDays = [3, 7, 14, 30];

export const amounts = [0.5, 1, 2, 3];

export type CardKind = "symptom" | "alert" | "question" | "advice";
export type Card = Option & { kind: CardKind; active: boolean };

export const cardKinds: { id: CardKind; label: string }[] = [
  { id: "symptom", label: "সমস্যা" },
  { id: "alert", label: "ডাক্তারের জানা দরকার" },
  { id: "question", label: "ডাক্তারের প্রশ্ন" },
  { id: "advice", label: "ডাক্তারের নির্দেশনা" },
];

const make = (kind: CardKind, rows: [string, string, string][]) =>
  rows.map(([id, icon, label]) => ({ id: `${kind}-${id}`, kind, icon, label }));

export const defaultCards: (Option & { kind: CardKind })[] = [
  ...make("symptom", [
    ["pain", "🤕", "ব্যথা"],
    ["fever", "🤒", "জ্বর"],
    ["cough", "😷", "কাশি"],
    ["cold", "🤧", "সর্দি"],
    ["vomit", "🤮", "বমি"],
    ["diarrhoea", "🚽", "পাতলা পায়খানা"],
    ["breath", "💨", "শ্বাসকষ্ট"],
    ["dizzy", "😵", "মাথা ঘোরা"],
    ["itch", "🔴", "চুলকানি বা লাল দাগ"],
    ["bleeding", "🩸", "রক্ত পড়া"],
    ["injury", "🩹", "আঘাত বা কাটা"],
    ["weak", "😩", "দুর্বল লাগা"],
  ]),
  ...make("alert", [
    ["drug-allergy", "💊⚠️", "ওষুধে অ্যালার্জি"],
    ["food-allergy", "🥜⚠️", "খাবারে অ্যালার্জি"],
    ["diabetes", "🍬", "ডায়াবেটিস"],
    ["pressure", "❤️", "উচ্চ রক্তচাপ"],
    ["asthma", "💨", "হাঁপানি"],
    ["pregnant", "🤰", "গর্ভবতী"],
    ["taking", "💊", "এখন অন্য ওষুধ খাচ্ছি"],
  ]),
  ...make("question", [
    ["eat", "🍛", "ঠিকমতো খেতে পারছেন?"],
    ["sleep", "😴", "রাতে ঘুম হয়?"],
    ["before", "🔁", "আগেও কি এমন হয়েছিল?"],
    ["worse", "📈", "সমস্যা কি বাড়ছে?"],
    ["urine", "🚻", "প্রস্রাবে কষ্ট হয়?"],
    ["medicine", "💊", "এর জন্য কোনো ওষুধ খেয়েছেন?"],
    ["here", "👉", "আমি যেখানে ধরছি, সেখানে ব্যথা?"],
    ["smoke", "🚬", "ধূমপান করেন?"],
  ]),
  ...make("advice", [
    ["rest", "🛏️", "বিশ্রাম নিন"],
    ["water", "💧", "বেশি পানি খান"],
    ["test", "🧪", "পরীক্ষা করান"],
    ["return", "📅", "আবার আসুন"],
    ["no-smoke", "🚭", "ধূমপান করবেন না"],
    ["hospital", "🏥", "হাসপাতালে যান"],
  ]),
];

export function findOption<T extends Option>(list: T[], id: string): T | undefined {
  return list.find((option) => option.id === id);
}
