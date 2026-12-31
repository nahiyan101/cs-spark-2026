"use client";

import { useState, useTransition } from "react";
import { draftAdvice, saveSteps } from "@/app/actions/visits";
import { adviceLength, type Step } from "@/lib/steps";
import { StepList } from "./step-list";
import { field, Message, primary, secondary } from "./ui";

/** The doctor writes advice, AI makes it simple, and the patient sees it only after the doctor approves. */
export function OwnAdvice({ visitId }: { visitId: string }) {
  const [advice, setAdvice] = useState("");
  const [draft, setDraft] = useState<{ steps: Step[]; warning?: string }>();
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function simplify() {
    setError(undefined);
    startTransition(async () => setDraft(await draftAdvice(visitId, advice)));
  }

  function approve(steps: Step[]) {
    startTransition(async () => {
      const problem = await saveSteps(visitId, steps);
      setError(problem?.error);
      if (problem) return;
      setDraft(undefined);
      setAdvice("");
    });
  }

  return (
    <div className="mt-6 rounded-2xl bg-slate-50 p-4">
      {draft ? (
        <div>
          <h3 className="mb-2 text-xl font-bold">আপনার লেখার সাথে মিলিয়ে দেখুন</h3>
          <p className="mb-3 break-words border-l-4 border-slate-400 pl-3 text-lg">{advice}</p>
          {draft.warning && <p role="status" className="mb-3 rounded-xl bg-amber-50 p-3 text-lg font-semibold">⚠️ {draft.warning}</p>}
          <StepList steps={draft.steps} />
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" disabled={pending} onClick={() => approve(draft.steps)} className={primary}>✅ ঠিক আছে, রোগীকে দেখান</button>
            <button type="button" disabled={pending} onClick={() => setDraft(undefined)} className={secondary}>✏️ লেখা বদলান</button>
          </div>
        </div>
      ) : (
        <>
          <label className="text-lg font-semibold">
            ✍️ নিজের ভাষায় পরামর্শ লিখুন
            <textarea rows={3} maxLength={adviceLength} value={advice} readOnly={pending} onChange={(event) => setAdvice(event.target.value)} className={field} />
          </label>
          <p className="mt-1 text-slate-700">AI এটাকে ছোট, সহজ বাংলা আর ছবিতে সাজাবে। আপনি ঠিক আছে বললে তবেই রোগী দেখবেন। রোগীর নাম লিখবেন না।</p>
          <button type="button" disabled={pending || !advice.trim()} onClick={simplify} className={`${secondary} mt-3`}>
            {pending ? "⏳ সাজানো হচ্ছে..." : "✨ সহজ করুন"}
          </button>
        </>
      )}
      <Message state={{ error }} />
    </div>
  );
}
