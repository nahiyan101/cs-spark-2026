import type { ReactNode } from "react";

export const button =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 py-3 text-lg font-semibold disabled:opacity-50";
export const primary = `${button} bg-teal-700 text-white hover:bg-teal-800`;
export const secondary = `${button} border-2 border-teal-700 bg-white text-teal-800 hover:bg-teal-50`;
export const field =
  "mt-1 block min-h-12 w-full rounded-xl border-2 border-slate-400 bg-white px-4 py-2 text-lg";

/** Emoji pictures are decoration for screen readers: the label next to them says the same thing. */
export function Icon({ children, className = "text-4xl" }: { children: ReactNode; className?: string }) {
  return <span aria-hidden="true" className={`leading-none ${className}`}>{children}</span>;
}

export function Section({ title, icon, children }: { title: string; icon?: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="flex items-center gap-3 text-2xl font-bold">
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
