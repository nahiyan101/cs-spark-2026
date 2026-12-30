import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/lib/site";

export function Header({ home, children }: { home: string; children: ReactNode }) {
  return (
    <header className="border-b border-slate-200 print:hidden">
      <nav aria-label="প্রধান মেনু" className="mx-auto flex max-w-4xl flex-wrap items-center gap-x-5 gap-y-1 px-5 py-3 text-lg">
        <Link href={home} className="mr-auto py-2 text-2xl font-bold text-teal-800">{site.name}</Link>
        {children}
      </nav>
    </header>
  );
}
