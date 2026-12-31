import { formatDate, toBn } from "@/lib/bn";
import { dayAfter, daysBetween } from "@/lib/day";
import { Icon } from "./ui";

/** The next visit, with the days left. */
export function ReturnDate({ day }: { day: string }) {
  const left = daysBetween(dayAfter(0), day);
  return (
    <p className="flex items-center gap-4 rounded-2xl border-2 border-ink bg-mint p-4 text-xl font-bold shadow-hard">
      <Icon className="text-5xl">📅</Icon>
      <span>
        আবার ডাক্তারের কাছে যাবেন
        <span className="block font-semibold">{formatDate(new Date(day))}{left > 0 ? ` · আর ${toBn(left)} দিন` : left === 0 ? " · আজ" : ""}</span>
      </span>
    </p>
  );
}
