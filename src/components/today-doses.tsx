import { tickDose } from "@/app/actions/patient";
import { toBn } from "@/lib/bn";
import { doseTimes, findOption, foodOptions, medicineForms } from "@/lib/catalog";
import type { CurrentMedicine } from "@/lib/doses";
import { doseText } from "@/lib/medicine";
import { timeColors } from "./medicine-card";
import { card, Icon } from "./ui";

/** Today's medicines by time of day. One tap marks a dose as taken. */
export function TodayDoses({ medicines }: { medicines: CurrentMedicine[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {doseTimes.map((time) => {
        const due = medicines.filter((medicine) => medicine.times.includes(time.id));
        return due.length > 0 && (
          <div key={time.id} className={`${card} overflow-hidden shadow-hard`}>
            <h3 className={`flex items-center gap-3 border-b-2 border-ink px-4 py-2 text-xl ${timeColors[time.id]}`}>
              <Icon className="text-3xl">{time.icon}</Icon>{time.label}
            </h3>
            <ul className="grid gap-3 p-3">
              {due.map((medicine) => {
                const taken = medicine.takenToday.includes(time.id);
                return (
                  <li key={medicine.id}>
                    <form action={tickDose.bind(null, medicine.id, time.id)}>
                      <button aria-pressed={taken} className={`flex w-full items-center gap-3 rounded-xl border-2 border-ink p-3 text-left font-semibold transition ${taken ? "bg-mint" : "bg-white hover:bg-page"}`}>
                        <Icon className="text-3xl">{findOption(medicineForms, medicine.form)?.icon}</Icon>
                        <span className="flex-1">
                          <span className="block text-lg">{medicine.name}</span>
                          <span className="block font-normal">{doseText(medicine.form, medicine.amount)}, {findOption(foodOptions, medicine.food)?.label}</span>
                          <span className="block font-normal">{medicine.daysLeft === 1 ? "আজ শেষ দিন" : `আর ${toBn(medicine.daysLeft)} দিন`}</span>
                        </span>
                        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-paper text-xl">{taken ? "✓" : ""}</span>
                      </button>
                    </form>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
