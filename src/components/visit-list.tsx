import Link from "next/link";
import { formatDate } from "@/lib/bn";
import type { Card } from "@/lib/catalog";
import { buildSummary } from "@/lib/summary";
import type { Visit } from "@/lib/visits";
import { Icon } from "./ui";

export function VisitList({ visits, cards, hrefFor, showPatient = false }: {
  visits: Visit[];
  cards: Card[];
  hrefFor: (visit: Visit) => string;
  showPatient?: boolean;
}) {
  if (visits.length === 0) return <p className="text-lg">এখনো কোনো ভিজিট নেই।</p>;
  return (
    <ul className="grid gap-4">
      {visits.map((visit) => {
        const [symptoms] = buildSummary(visit.intake, cards);
        return (
          <li key={visit.id}>
            <Link href={hrefFor(visit)} className="flex items-center gap-4 rounded-2xl border-2 border-ink bg-paper p-4 shadow-hard transition hover:bg-white active:translate-1 active:shadow-none">
              <Icon className="text-3xl">{symptoms.icons}</Icon>
              <span className="flex-1">
                <span className="block text-xl font-bold">{showPatient ? visit.patientName : symptoms.text}</span>
                <span className="block">{showPatient && `${symptoms.text} · `}{formatDate(visit.createdAt)}</span>
              </span>
              <span className={`shrink-0 rounded-full border-2 border-ink px-3 py-1 font-semibold ${visit.status === "done" ? "bg-mint" : "bg-sun"}`}>{visit.status === "done" ? "✅ শেষ" : "🟡 চলছে"}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
