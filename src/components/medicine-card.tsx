import { toBn } from "@/lib/bn";
import { doseTimes, findOption, foodOptions, medicineForms } from "@/lib/catalog";
import { doseText, type Medicine } from "@/lib/medicine";
import { card, Icon } from "./ui";

// Each time of day has its own colour: sunrise, bright sky, dark night.
export const timeColors: Record<string, string> = {
  morning: "bg-orange-200",
  noon: "bg-sky-200",
  night: "bg-ink text-white",
};

export function DoseTimes({ times, dose }: { times: string[]; dose: string }) {
  return (
    <ul className="grid w-full grid-cols-3 gap-2 text-center">
      {doseTimes.map((time) => {
        const active = times.includes(time.id);
        return (
          <li key={time.id} className={`rounded-xl border-2 p-2 ${active ? `border-ink ${timeColors[time.id]}` : "border-dashed border-slate-400 text-slate-600"}`}>
            <Icon className={`block pt-2 text-4xl ${active ? "" : "opacity-30 grayscale"}`}>{time.icon}</Icon>
            <span className="mt-2 block font-bold">{time.label}</span>
            <span className="block">{active ? dose : "না"}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** One medicine as pictures: when, how much, before or after food, how many days. */
export function MedicineCard({ medicine }: { medicine: Medicine }) {
  const form = findOption(medicineForms, medicine.form);
  const food = findOption(foodOptions, medicine.food);
  return (
    <article className={`${card} p-4 shadow-hard`}>
      <h3 className="mb-4 flex items-center gap-3 text-xl">
        <Icon className="text-3xl">{form?.icon}</Icon>
        {medicine.name}
      </h3>
      <DoseTimes times={medicine.times} dose={doseText(medicine.form, medicine.amount)} />
      <p className="mt-4 flex flex-wrap gap-x-8 gap-y-3 text-lg font-semibold">
        <span className="flex items-center gap-2"><Icon className="text-2xl">{food?.icon}</Icon>{food?.label}</span>
        <span className="flex items-center gap-2"><Icon className="text-2xl">📅</Icon>{toBn(medicine.days)} দিন</span>
      </p>
    </article>
  );
}
