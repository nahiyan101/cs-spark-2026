import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/lib/site";

export const navPill =
  "inline-flex min-h-11 items-center rounded-full border-2 border-ink bg-paper px-4 font-semibold shadow-hard transition hover:bg-white active:translate-1 active:shadow-none";

/** Two speech bubbles: yellow for the patient, green for the doctor. Same drawing as icon.svg. */
function Logo() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="size-10 stroke-ink stroke-3" strokeLinejoin="round">
      <path className="fill-sun" d="M6 3h25a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H16l-8 7v-7H6a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z" />
      <path className="fill-mint" d="M23 19h19a4 4 0 0 1 4 4v13a4 4 0 0 1-4 4h-2v6l-8-6h-9a4 4 0 0 1-4-4V23a4 4 0 0 1 4-4z" />
      <path className="fill-none" strokeLinecap="round" d="M27 27v.1M38 27v.1M27 32q5.500 4 11 0" />
    </svg>
  );
}

export function Header({ home, children }: { home: string; children: ReactNode }) {
  return (
    <header className="print:hidden">
      <nav aria-label="প্রধান মেনু" className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-5 pt-4 text-lg">
        <Link href={home} className="mr-auto flex items-center gap-3 py-1 font-display text-3xl font-extrabold">
          <Logo />
          {site.name}
        </Link>
        {children}
      </nav>
    </header>
  );
}
