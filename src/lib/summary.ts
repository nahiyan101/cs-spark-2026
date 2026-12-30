import { toBn } from "./bn";
import { alertAnswers, bodyParts, durations, painLevels, type Option } from "./catalog";

/** What the patient tells the doctor, stored as option ids. */
export type Intake = {
  bodyPartIds: string[];
  symptomIds: string[];
  alertIds: string[];
  durationId: string;
  pain: number;
  note: string;
};

export type SummaryLine = { title: string; text: string; icons: string; bodyPartIds?: string[]; important?: boolean };

function pick(ids: string[], options: Option[]) {
  const found = ids.flatMap((id) => options.filter((option) => option.id === id));
  return {
    text: found.map((option) => option.label).join(", "),
    icons: found.map((option) => option.icon).join(" "),
  };
}

/** Turns the patient's taps into short Bangla lines. It only repeats; it never interprets. */
export function buildSummary(intake: Intake, cards: Option[]): SummaryLine[] {
  const pain = painLevels[intake.pain];
  const lines: SummaryLine[] = [
    { title: "সমস্যা", ...pick(intake.symptomIds, cards) },
    { title: "কোথায়", ...pick(intake.bodyPartIds, bodyParts), bodyPartIds: intake.bodyPartIds },
    { title: "কতদিন", ...pick([intake.durationId], durations) },
    {
      title: "ব্যথা",
      text: `${pain.label} (৪-এর মধ্যে ${toBn(intake.pain)})`,
      icons: pain.icon,
    },
    {
      title: "সতর্কতা",
      ...pick(intake.alertIds, [...cards, ...alertAnswers]),
      important: !intake.alertIds.includes("none"),
    },
  ];
  if (intake.note) lines.push({ title: "রোগীর লেখা", text: intake.note, icons: "✏️" });
  return lines;
}
