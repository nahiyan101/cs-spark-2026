import { toBn } from "@/lib/bn";
import { doseTimes, findOption, foodOptions, medicineForms } from "@/lib/catalog";
import { doseText, type Medicine } from "@/lib/medicine";
import { Icon } from "./ui";

/** One medicine as pictures: when, how much, before or after food, how many days. */
export function MedicineCard({ medicine }: { medicine: Medicine }) {
  const form = findOption(medicineForms, medicine.form);
  const food = findOption(foodOptions, medicine.food);
  return (
    <article className="rounded-2xl border-2 border-slate-300 p-4">
      <h3 className="flex items-center gap-3 text-xl font-bold">
        <Icon className="text-3xl">{form?.icon}</Icon>
        {medicine.name}
      </h3>
      <ul className="mt-4 grid grid-cols-3 gap-2 text-center">
        {doseTimes.map((time) => {
          const active = medicine.times.includes(time.id);
          return (
            <li key={time.id} className={`rounded-xl p-3 ${active ? "bg-teal-50 ring-2 ring-teal-700" : "bg-slate-100 text-slate-600"}`}>
              <Icon className={active ? "text-4xl" : "text-4xl opacity-30 grayscale"}>{time.icon}</Icon>
              <span className="mt-2 block font-semibold">{time.label}</span>
              <span className="block">{active ? doseText(medicine.form, medicine.amount) : "না"}</span>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 flex flex-wrap gap-x-8 gap-y-3 text-lg font-semibold">
        <span className="flex items-center gap-2"><Icon className="text-2xl">{food?.icon}</Icon>{food?.label}</span>
        <span className="flex items-center gap-2"><Icon className="text-2xl">📅</Icon>{toBn(medicine.days)} দিন</span>
      </p>
    </article>
  );
}
