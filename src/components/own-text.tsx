"use client";

import { useState, useTransition } from "react";
import { draftText, saveQuestions, saveSteps } from "@/app/actions/visits";
import type { TextKind } from "@/lib/ai";
import { maxTextLength, type Step } from "@/lib/steps";
import { StepList } from "./step-list";
import { card, field, Message, primary, secondary } from "./ui";

const kinds = {
  advice: { label: "✍️ নিজের ভাষায় পরামর্শ লিখুন", approve: "✅ ঠিক আছে, রোগীকে দেখান", save: saveSteps },
  question: { label: "✍️ নিজের প্রশ্ন লিখুন", approve: "✅ ঠিক আছে, প্রশ্নটা যোগ করুন", save: saveQuestions },
};

/** The doctor writes advice or a question, AI makes it simple, and the patient sees it only after the doctor approves. */
export function OwnText({ visitId, kind }: { visitId: string; kind: TextKind }) {
  const [text, setText] = useState("");
  const [draft, setDraft] = useState<{ steps: Step[]; warning?: string }>();
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function simplify() {
    setError(undefined);
    startTransition(async () => setDraft(await draftText(visitId, kind, text)));
  }

  function approve(steps: Step[]) {
    startTransition(async () => {
      const problem = await kinds[kind].save(visitId, steps);
      setError(problem?.error);
      if (problem) return;
      setDraft(undefined);
      setText("");
    });
  }

  return (
    <div className={`${card} mt-6 p-5 shadow-hard`}>
      {draft ? (
        <div>
          <h3 className="mb-2 text-xl">আপনার লেখার সাথে মিলিয়ে দেখুন</h3>
          <p className="mb-3 break-words border-l-4 border-mint pl-3 text-lg">{text}</p>
          {draft.warning && <p role="status" className="mb-3 rounded-xl border-2 border-ink bg-sun p-3 text-lg font-semibold">⚠️ {draft.warning}</p>}
          <StepList steps={draft.steps} />
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" disabled={pending} onClick={() => approve(draft.steps)} className={primary}>{kinds[kind].approve}</button>
            <button type="button" disabled={pending} onClick={() => setDraft(undefined)} className={secondary}>✏️ লেখা বদলান</button>
          </div>
        </div>
      ) : (
        <>
          <label className="text-lg font-semibold">
            {kinds[kind].label}
            <textarea rows={3} maxLength={maxTextLength} value={text} readOnly={pending} onChange={(event) => setText(event.target.value)} className={field} />
          </label>
          <p className="mt-1">AI এটাকে ছোট, সহজ বাংলা আর ছবিতে সাজাবে। আপনি ঠিক আছে বললে তবেই রোগী দেখবেন। রোগীর নাম লিখবেন না।</p>
          <button type="button" disabled={pending || !text.trim()} onClick={simplify} className={`${secondary} mt-3`}>
            {pending ? "⏳ সাজানো হচ্ছে..." : "✨ সহজ করুন"}
          </button>
        </>
      )}
      <Message state={{ error }} />
    </div>
  );
}
