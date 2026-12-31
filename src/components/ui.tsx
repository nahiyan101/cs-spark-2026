import type { ReactNode } from "react";

export const card = "rounded-2xl border-2 border-ink bg-paper";
export const page = "mx-auto max-w-5xl px-5 py-8";

export const button =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-ink px-6 py-2.5 text-lg font-bold text-ink shadow-hard transition active:translate-1 active:shadow-none disabled:opacity-50 disabled:shadow-none";
export const primary = `${button} bg-sun hover:bg-amber-300`;
export const secondary = `${button} bg-paper hover:bg-white`;
export const field =
  "mt-1 block min-h-12 w-full rounded-xl border-2 border-ink bg-white px-4 py-2 text-lg";

/** Emoji pictures are decoration for screen readers: the label next to them says the same thing. */
export function Icon({ children, className = "text-4xl" }: { children: ReactNode; className?: string }) {
  return <span aria-hidden="true" className={`leading-none ${className}`}>{children}</span>;
}

/** A titled part of a page. Numbered parts are steps the doctor follows in order. */
export function Section({ title, icon, step, children }: {
  title: string;
  icon?: string;
  step?: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-9">
      <h2 className="flex items-center gap-3 text-2xl">
        {step && <span className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-mint">{step}</span>}
        {icon && <Icon className="text-3xl">{icon}</Icon>}
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function Message({ state }: { state: { error?: string; success?: string } | undefined }) {
  return (
    <p role="status" className={state?.error ? "font-semibold text-red-700" : "font-semibold text-teal-800"}>
      {state?.error ? `⚠️ ${state.error}` : state?.success ? `✅ ${state.success}` : ""}
    </p>
  );
}
