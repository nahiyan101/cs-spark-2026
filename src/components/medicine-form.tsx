"use client";

import { useActionState } from "react";
import { addMedicine } from "@/app/actions/visits";
import { toBn } from "@/lib/bn";
import { amounts, doseTimes, foodOptions, medicineForms } from "@/lib/catalog";
import { field, Icon, Message, primary } from "./ui";

export function MedicineForm({ visitId }: { visitId: string }) {
  const [state, action, pending] = useActionState(addMedicine.bind(null, visitId), undefined);
  return (
    <form action={action} className="grid gap-4 rounded-2xl bg-slate-100 p-4 sm:grid-cols-2">
      <label className="font-semibold sm:col-span-2">
        ওষুধের নাম
        <input name="name" required maxLength={80} autoComplete="off" className={field} />
      </label>
      <label className="font-semibold">
        ধরন
        <select name="form" className={field}>
          {medicineForms.map((form) => <option key={form.id} value={form.id}>{form.icon} {form.label}</option>)}
        </select>
      </label>
      <label className="font-semibold">
        প্রতিবার কতটুকু
        <select name="amount" defaultValue="1" className={field}>
          {amounts.map((amount) => <option key={amount} value={amount}>{amount === 0.5 ? "অর্ধেক" : toBn(amount)}</option>)}
        </select>
      </label>
      <fieldset className="sm:col-span-2">
        <legend className="font-semibold">কখন</legend>
        <div className="mt-1 grid grid-cols-3 gap-2">
          {doseTimes.map((time) => (
            <label key={time.id} className="flex min-h-14 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl sm:flex-row border-2 border-slate-400 bg-white p-2 text-lg font-semibold has-checked:border-teal-700 has-checked:bg-teal-50">
              <input type="checkbox" name="times" value={time.id} className="size-5 accent-teal-700" />
              <Icon className="text-2xl">{time.icon}</Icon>
              {time.label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="font-semibold">
        খাবারের সাথে
        <select name="food" defaultValue="after" className={field}>
          {foodOptions.map((food) => <option key={food.id} value={food.id}>{food.label}</option>)}
        </select>
      </label>
      <label className="font-semibold">
        কতদিন
        <input name="days" type="number" min={1} max={90} required defaultValue={5} className={field} />
      </label>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button className={primary} disabled={pending}>➕ ওষুধ যোগ করুন</button>
        <Message state={state} />
      </div>
    </form>
  );
}
