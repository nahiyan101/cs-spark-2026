import type { Option } from "@/lib/catalog";
import { BodyMap } from "./body-map";
import { Icon } from "./ui";

/** Big picture buttons. The parent decides what a tap does. */
export function PickGrid({ options, selected, onPick, label }: {
  options: Option[];
  selected: string[];
  onPick: (id: string) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {options.map((option) => {
        const active = selected.includes(option.id);
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => onPick(option.id)}
            className={`relative flex min-h-32 flex-col items-center justify-center gap-3 rounded-2xl border-4 p-3 text-center text-lg font-semibold ${
              active ? "border-teal-700 bg-teal-50" : "border-slate-200 bg-white hover:border-slate-400"
            }`}
          >
            {active && (
              <span aria-hidden="true" className="absolute right-2 top-2 rounded-full bg-teal-700 px-2 text-base text-white">✓</span>
            )}
            {option.icon ? <Icon className="text-5xl">{option.icon}</Icon> : <BodyMap selected={[option.id]} className="h-24" />}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/** Adds the id if it is missing, removes it if it is there. */
export const toggle = (ids: string[], id: string) =>
  ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
