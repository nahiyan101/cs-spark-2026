import type { Option } from "@/lib/catalog";
import { BodyMap } from "./body-map";
import { Icon } from "./ui";

/** Big picture buttons that stay pressed when chosen. The parent decides what a tap does. */
export function PickGrid({ options, selected, onPick, label }: {
  options: Option[];
  selected: string[];
  onPick: (id: string) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
      {options.map((option) => {
        const active = selected.includes(option.id);
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => onPick(option.id)}
            className={`relative flex min-h-36 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-ink p-3 text-center text-lg font-semibold transition ${
              active ? "translate-1 bg-sun" : "bg-paper shadow-hard hover:bg-white"
            }`}
          >
            {active && (
              <span aria-hidden="true" className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-ink text-base text-white">✓</span>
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
