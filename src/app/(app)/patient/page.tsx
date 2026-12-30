import type { Metadata } from "next";
import Link from "next/link";
import { VisitList } from "@/components/visit-list";
import { MedicineCard } from "@/components/medicine-card";
import { primary, Section } from "@/components/ui";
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
      <h1 className="mb-5 text-3xl font-bold">👋 {user.name}</h1>
      <Link href="/patient/new" className={`${primary} w-full py-6 text-2xl`}>➕ নতুন সমস্যা জানান</Link>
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
