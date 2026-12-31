import type { Metadata } from "next";
import Link from "next/link";
import { TodayDoses } from "@/components/today-doses";
import { ReturnDate } from "@/components/return-date";
import { VisitList } from "@/components/visit-list";
import { MedicineCard } from "@/components/medicine-card";
import { Icon, Section } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { listCards } from "@/lib/cards";
import { dayAfter } from "@/lib/day";
import { listCurrentMedicines } from "@/lib/doses";
import { listMedicines, listVisits } from "@/lib/visits";

export const metadata: Metadata = { title: "আমার ভিজিট" };

const tile = "flex items-center gap-4 rounded-2xl border-2 border-ink p-4 font-display text-2xl font-extrabold shadow-hard transition active:translate-1 active:shadow-none";

export default async function PatientPage() {
  const user = await requireUser("patient");
  const [visits, cards, current] = await Promise.all([listVisits(user), listCards(), listCurrentMedicines(user.id)]);
  const lastFinished = visits.find((visit) => visit.status === "done");
  const medicines = lastFinished ? await listMedicines(lastFinished.id) : [];

  const nextVisit = lastFinished?.returnOn && lastFinished.returnOn >= dayAfter(0) ? lastFinished.returnOn : null;

  return (
    <>
      <h1 className="mb-5 text-4xl">👋 {user.name}</h1>
      <Link href="/patient/new" className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border-3 border-ink bg-sun p-6 font-display text-3xl font-extrabold shadow-big transition hover:bg-amber-300 active:translate-1 active:shadow-hard">
        ➕ নতুন সমস্যা জানান
        <Icon className="text-4xl">🤕 🤒 🤧 😵</Icon>
      </Link>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link href="/patient/talk" className={`${tile} bg-paper hover:bg-white`}><Icon>💬</Icon>ডাক্তারকে বলুন</Link>
        <Link href="/patient/card" className={`${tile} bg-red-200 hover:bg-red-100`}><Icon>🆘</Icon>জরুরি কার্ড</Link>
      </div>
      {nextVisit && <div className="mt-6"><ReturnDate day={nextVisit} /></div>}
      {current.length > 0 && <Section title="আজকের ওষুধ খেয়ে চাপ দিন" icon="✅"><TodayDoses medicines={current} /></Section>}
      {medicines.length > 0 && (
        <Section title="আমার ওষুধ" icon="💊">
          <div className="grid gap-4 md:grid-cols-2">
            {medicines.map((medicine) => <MedicineCard key={medicine.id} medicine={medicine} />)}
          </div>
        </Section>
      )}
      <Section title="আমার ভিজিট" icon="📋">
        <VisitList visits={visits} cards={cards} hrefFor={(visit) => `/visits/${visit.id}`} />
      </Section>
    </>
  );
}
