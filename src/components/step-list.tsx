import type { Step } from "@/lib/steps";
import { Icon } from "./ui";

export function StepList({ steps }: { steps: Step[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {steps.map((step, index) => (
        <li key={index} className="flex items-center gap-4 rounded-2xl border-2 border-slate-300 bg-white p-4 text-xl font-semibold">
          <Icon className="shrink-0 text-5xl">{step.icon}</Icon>
          <span className="min-w-0 break-words">{step.text}</span>
        </li>
      ))}
    </ul>
  );
}
