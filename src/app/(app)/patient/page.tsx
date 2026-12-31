import type { Metadata } from "next";
import Link from "next/link";
import { VisitList } from "@/components/visit-list";
import { MedicineCard } from "@/components/medicine-card";
import { Icon, Section } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { listCards } from "@/lib/cards";
import { listMedicines, listVisits } from "@/lib/visits";

export const metadata: Metadata = { title: "আমার ভিজিট" };

export default async function PatientPage() {
  const user = await requireUser("patient");
  const [visits, cards] = await Promise.all([listVisits(user), listCards()]);
  const lastFinished = visits.find((visit) => visit.status === "done");
  const medicines = lastFinished ? await listMedicines(lastFinished.id) : [];

  return (
    <>
      <h1 className="mb-5 text-4xl">👋 {user.name}</h1>
      <Link href="/patient/new" className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border-3 border-ink bg-sun p-6 font-display text-3xl font-extrabold shadow-big transition hover:bg-amber-300 active:translate-1 active:shadow-hard">
        ➕ নতুন সমস্যা জানান
        <Icon className="text-4xl">🤕 🤒 🤧 😵</Icon>
      </Link>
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
