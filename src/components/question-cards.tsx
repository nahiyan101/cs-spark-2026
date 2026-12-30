"use client";

import { useRef, useState, useTransition } from "react";
import { answerQuestion } from "@/app/actions/visits";
import { findOption, questionAnswers, type Card } from "@/lib/catalog";
import { Icon } from "./ui";

/** The doctor picks a question, it fills the screen, and the patient taps the answer. */
export function QuestionCards({ visitId, questions, answers }: {
  visitId: string;
  questions: Card[];
  answers: Record<string, string>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState<Card>();
  const [pending, startTransition] = useTransition();

  function ask(question: Card) {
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
      <ul className="grid gap-3 sm:grid-cols-2">
        {questions.map((question) => {
          const given = findOption(questionAnswers, answers[question.id]);
          return (
            <li key={question.id}>
              <button type="button" onClick={() => ask(question)} className="flex min-h-16 w-full items-center gap-3 rounded-xl border-2 border-slate-300 bg-white p-3 text-left text-lg hover:border-teal-700">
                <Icon className="text-3xl">{question.icon}</Icon>
                <span className="flex-1 font-semibold">{question.label}</span>
                {given && <span className="font-bold text-teal-800">{given.icon} {given.label}</span>}
              </button>
            </li>
          );
        })}
      </ul>

      <dialog ref={dialog} aria-labelledby="question-title" className="m-auto w-[min(95vw,42rem)] rounded-3xl p-6 text-center backdrop:bg-black/70">
        <p className="text-slate-600">এই পর্দা রোগীকে দেখান</p>
        <Icon className="mt-6 block text-8xl">{current?.icon}</Icon>
        <h3 id="question-title" className="mt-6 text-3xl font-bold">{current?.label}</h3>
        <div className="mt-8 grid grid-cols-3 gap-3">
          {questionAnswers.map((option) => (
            <button key={option.id} type="button" disabled={pending} onClick={() => answer(option.id)} className="flex min-h-32 flex-col items-center justify-center gap-3 rounded-2xl border-4 border-slate-300 p-2 text-xl font-bold hover:border-teal-700 disabled:opacity-50">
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
