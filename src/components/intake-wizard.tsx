"use client";

import { useRef, useState, useTransition } from "react";
import { createVisit } from "@/app/actions/visits";
import { toBn } from "@/lib/bn";
import { alertAnswers, bodyParts, durations, painLevels, type Card } from "@/lib/catalog";
import { buildSummary, type Intake } from "@/lib/summary";
import { BodyMap } from "./body-map";
import { PickGrid, toggle } from "./pick-grid";
import { SummaryList } from "./summary-list";
import { field, Icon, Message, primary, secondary } from "./ui";

const empty: Intake = { bodyPartIds: [], symptomIds: [], alertIds: [], durationId: "", pain: -1, note: "" };

const steps = [
  { title: "কোথায় সমস্যা?", icon: "👉🧍", isDone: (v: Intake) => v.bodyPartIds.length > 0 },
  { title: "কী হয়েছে?", icon: "🤒", isDone: (v: Intake) => v.symptomIds.length > 0 },
  { title: "কতদিন ধরে?", icon: "📅", isDone: (v: Intake) => v.durationId !== "" },
  { title: "ব্যথা কতটা?", icon: "😣", isDone: (v: Intake) => v.pain >= 0 },
  { title: "এগুলোর কোনোটা আছে?", icon: "⚠️", isDone: (v: Intake) => v.alertIds.length > 0 },
  { title: "সব ঠিক আছে?", icon: "👀", isDone: () => true },
];

export function IntakeWizard({ cards }: { cards: Card[] }) {
  const [step, setStep] = useState(0);
  const [intake, setIntake] = useState(empty);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);

  const change = (values: Partial<Intake>) => setIntake({ ...intake, ...values });
  const symptoms = cards.filter((card) => card.kind === "symptom");
  const alerts = [...cards.filter((card) => card.kind === "alert"), ...alertAnswers];
  const isLast = step === steps.length - 1;

  function goTo(next: number) {
    setStep(next);
    setError(undefined);
    window.scrollTo({ top: 0 });
    heading.current?.focus();
  }

  // "None" and "I don't know" replace the other answers, and the other way round.
  function pickAlert(id: string) {
    const isAnswer = (value: string) => alertAnswers.some((option) => option.id === value);
    if (isAnswer(id)) change({ alertIds: intake.alertIds.includes(id) ? [] : [id] });
    else change({ alertIds: toggle(intake.alertIds.filter((value) => !isAnswer(value)), id) });
  }

  function save() {
    startTransition(async () => {
      const result = await createVisit(intake);
      setError(result?.error);
    });
  }

  return (
    <div>
      <p className="font-semibold">ধাপ {toBn(step + 1)} / {toBn(steps.length)}</p>
      <div aria-hidden="true" className="mt-2 flex gap-1">
        {steps.map((item, index) => (
          <span key={item.title} className={`h-4 flex-1 rounded-full border-2 border-ink ${index <= step ? "bg-sun" : "bg-paper"}`} />
        ))}
      </div>
      <h1 ref={heading} tabIndex={-1} className="mt-5 flex items-center gap-3 text-3xl outline-none">
        <Icon>{steps[step].icon}</Icon>
        {steps[step].title}
      </h1>

      <div className="mt-6">
        {step === 0 && (
          <div className="grid items-start gap-6 md:grid-cols-[auto_1fr]">
            <BodyMap className="mx-auto h-[28rem] rounded-2xl border-2 border-ink bg-white p-5 shadow-hard" selected={intake.bodyPartIds} onPick={(id) => change({ bodyPartIds: toggle(intake.bodyPartIds, id) })} />
            <PickGrid label={steps[0].title} options={bodyParts} selected={intake.bodyPartIds} onPick={(id) => change({ bodyPartIds: toggle(intake.bodyPartIds, id) })} />
          </div>
        )}
        {step === 1 && (
          <PickGrid label={steps[1].title} options={symptoms} selected={intake.symptomIds} onPick={(id) => change({ symptomIds: toggle(intake.symptomIds, id) })} />
        )}
        {step === 2 && (
          <PickGrid label={steps[2].title} options={durations} selected={[intake.durationId]} onPick={(id) => change({ durationId: id })} />
        )}
        {step === 3 && (
          <PickGrid label={steps[3].title} options={painLevels} selected={[String(intake.pain)]} onPick={(id) => change({ pain: Number(id) })} />
        )}
        {step === 4 && (
          <PickGrid label={steps[4].title} options={alerts} selected={intake.alertIds} onPick={pickAlert} />
        )}
        {isLast && (
          <>
            <SummaryList lines={buildSummary({ ...intake, note: "" }, cards)} />
            <label className="mt-6 block text-lg font-semibold">
              আর কিছু লিখতে চান? (না লিখলেও চলবে)
              <textarea className={field} rows={2} maxLength={300} value={intake.note} onChange={(event) => change({ note: event.target.value })} />
            </label>
          </>
        )}
      </div>

      <div className="sticky bottom-0 mt-6 border-t-2 border-ink bg-page py-4">
        <Message state={error ? { error } : undefined} />
        <div className="flex justify-between gap-3">
          <button type="button" className={secondary} disabled={step === 0 || pending} onClick={() => goTo(step - 1)}>⬅️ আগে</button>
          {isLast ? (
            <button type="button" className={primary} disabled={pending} onClick={save}>{pending ? "হচ্ছে…" : "✅ তৈরি"}</button>
          ) : (
            <button type="button" className={primary} disabled={!steps[step].isDone(intake)} onClick={() => goTo(step + 1)}>পরে ➡️</button>
          )}
        </div>
      </div>
    </div>
  );
}
