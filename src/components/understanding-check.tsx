"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { checkMedicine } from "@/app/actions/visits";
import { toBn } from "@/lib/bn";
import { doseTimes, findOption, foodOptions, medicineForms } from "@/lib/catalog";
import type { CheckResult, Medicine } from "@/lib/medicine";
import { MedicineCard } from "./medicine-card";
import { PickGrid, toggle } from "./pick-grid";
import { Icon, primary, secondary } from "./ui";

/** Asks the patient, one medicine at a time, when to take it. */
export function UnderstandingCheck({ medicines, visitId, backTo }: {
  medicines: Medicine[];
  visitId: string;
  backTo: string;
}) {
  const [index, setIndex] = useState(0);
  const [times, setTimes] = useState<string[]>([]);
  const [food, setFood] = useState("");
  const [result, setResult] = useState<CheckResult>();
  const [pending, startTransition] = useTransition();
  const medicine = medicines[index];

  function clear() {
    setTimes([]);
    setFood("");
    setResult(undefined);
  }

  if (!medicine) {
    return (
      <div className="py-10 text-center">
        <Icon className="block text-8xl">👍</Icon>
        <h1 className="mt-6 text-3xl font-bold">সব ওষুধ বুঝেছেন!</h1>
        <Link href={backTo} className={`${primary} mt-8`}>শেষ</Link>
      </div>
    );
  }

  return (
    <div>
      <p className="font-semibold text-slate-600">ওষুধ {toBn(index + 1)} / {toBn(medicines.length)}</p>
      <h1 className="mt-3 flex items-center gap-3 text-3xl font-bold">
        <Icon>{findOption(medicineForms, medicine.form)?.icon}</Icon>
        {medicine.name}
      </h1>

      {result ? (
        <div role="status" className="mt-6">
          <p className={`flex items-center gap-4 rounded-2xl p-5 text-2xl font-bold ${result.correct ? "bg-teal-50 text-teal-900" : "bg-red-50 text-red-900"}`}>
            <Icon className="text-6xl">{result.correct ? "✅" : "❌"}</Icon>
            {result.correct ? "ঠিক বলেছেন!" : "ঠিক হয়নি। নিচেরটা দেখুন, ডাক্তারকে আবার বোঝাতে বলুন।"}
          </p>
          {!result.correct && <div className="mt-5"><h2 className="mb-2 text-xl font-bold">সঠিক নিয়ম</h2><MedicineCard medicine={medicine} /></div>}
          <div className="mt-6 flex flex-wrap justify-between gap-3">
            <Link href={backTo} className={secondary}>↩️ ফিরে যান</Link>
            {result.correct ? (
              <button type="button" className={primary} onClick={() => { clear(); setIndex(index + 1); }}>পরে ➡️</button>
            ) : (
              <button type="button" className={secondary} onClick={clear}>🔁 আবার চেষ্টা</button>
            )}
          </div>
        </div>
      ) : (
        <>
          <h2 className="mb-3 mt-6 text-2xl font-bold">কখন খাবেন বা লাগাবেন?</h2>
          <PickGrid label="কখন" options={doseTimes} selected={times} onPick={(id) => setTimes(toggle(times, id))} />
          <h2 className="mb-3 mt-6 text-2xl font-bold">খাবারের আগে না পরে?</h2>
          <PickGrid label="খাবারের আগে না পরে" options={foodOptions} selected={[food]} onPick={setFood} />
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              className={primary}
              disabled={pending || times.length === 0 || !food}
              onClick={() => startTransition(async () => setResult(await checkMedicine(visitId, medicine.id, { times, food })))}
            >
              ✅ দেখুন ঠিক হলো কিনা
            </button>
          </div>
        </>
      )}
    </div>
  );
}
