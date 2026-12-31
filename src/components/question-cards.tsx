"use client";

import { useRef, useState, useTransition } from "react";
import { answerQuestion } from "@/app/actions/visits";
import { findOption, questionAnswers, type Option } from "@/lib/catalog";
import { Icon } from "./ui";

/** The doctor picks a question, it fills the screen, and the patient taps the answer. */
export function QuestionCards({ visitId, questions, answers }: {
  visitId: string;
  questions: Option[];
  answers: Record<string, string>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState<Option>();
  const [pending, startTransition] = useTransition();

  function ask(question: Option) {
    setCurrent(question);
    dialog.current?.showModal();
  }

  function answer(answerId: string) {
    if (!current) return;
    startTransition(async () => {
      await answerQuestion(visitId, current.id, answerId);
      dialog.current?.close();
    });
  }

  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2">
        {questions.map((question) => {
          const given = findOption(questionAnswers, answers[question.id]);
          return (
            <li key={question.id}>
              <button type="button" onClick={() => ask(question)} className="flex min-h-16 w-full items-center gap-3 rounded-2xl border-2 border-ink bg-paper p-3 text-left text-lg shadow-hard transition hover:bg-white active:translate-1 active:shadow-none">
                <Icon className="text-3xl">{question.icon}</Icon>
                <span className="flex-1 font-semibold">{question.label}</span>
                {given && <span className="shrink-0 rounded-full border-2 border-ink bg-sun px-3 py-1 font-bold">{given.icon} {given.label}</span>}
              </button>
            </li>
          );
        })}
      </ul>

      <dialog ref={dialog} aria-labelledby="question-title" className="m-auto w-[min(94vw,42rem)] rounded-3xl border-3 border-ink bg-paper p-6 text-center text-ink backdrop:bg-ink/80">
        <p className="mx-auto w-fit rounded-full border-2 border-ink bg-mint px-4 py-1 font-semibold">এই পর্দা রোগীকে দেখান</p>
        <Icon className="mt-6 block text-8xl">{current?.icon}</Icon>
        <h3 id="question-title" className="mt-6 text-3xl">{current?.label}</h3>
        <div className="mt-8 grid grid-cols-3 gap-3">
          {questionAnswers.map((option) => (
            <button key={option.id} type="button" disabled={pending} onClick={() => answer(option.id)} className="flex min-h-32 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-ink bg-white p-2 text-xl font-bold shadow-hard transition hover:bg-sun active:translate-1 active:shadow-none disabled:opacity-50">
              <Icon className="text-5xl">{option.icon}</Icon>
              {option.label}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => dialog.current?.close()} className="mt-6 min-h-12 px-6 text-lg font-semibold underline">বন্ধ করুন</button>
      </dialog>
    </>
  );
}
