import Link from "next/link";
import { notFound } from "next/navigation";
import { MedicineCard } from "@/components/medicine-card";
import { PrintButton } from "@/components/print-button";
import { ReturnDate } from "@/components/return-date";
import { StepList } from "@/components/step-list";
import { SummaryList } from "@/components/summary-list";
import { card, Icon, primary, secondary, Section } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/bn";
import { listCards } from "@/lib/cards";
import { findOption } from "@/lib/catalog";
import { buildSummary } from "@/lib/summary";
import { getVisit, listMedicines } from "@/lib/visits";

export default async function VisitPage({ params }: PageProps<"/visits/[id]">) {
  const { id } = await params;
  const visit = await getVisit(await requireUser(), id);
  if (!visit) notFound();
  const [cards, medicines] = await Promise.all([listCards(), listMedicines(id)]);
  const open = visit.status === "open";

  return (
    <>
      <h1 className="text-4xl">{open ? "🟡 ভিজিট চলছে" : "✅ ভিজিট শেষ"}</h1>
      <p className="mt-1 text-lg">{formatDate(visit.createdAt)}{visit.doctorName && ` · ${visit.doctorName}`}</p>

      {open && (
        <div className={`${card} mt-6 grid gap-6 p-6 shadow-hard md:grid-cols-2`}>
          <div>
            <h2 className="text-xl">📱➡️🩺 ফোনটা ডাক্তারকে দিন</h2>
            <Link href={`/visits/${id}/doctor`} className={`${primary} mt-3 w-full`}>ডাক্তারের পর্দা খুলুন</Link>
          </div>
          <div>
            <h2 className="text-xl">অথবা এই কোড দেখান</h2>
            <p className="mt-3 w-fit rounded-xl border-2 border-dashed border-ink bg-sun px-5 py-1 font-mono text-4xl font-bold tracking-widest">{visit.code}</p>
          </div>
        </div>
      )}

      {medicines.length > 0 && (
        <Section title="ওষুধ" icon="💊">
          <div className="grid gap-4 md:grid-cols-2">
            {medicines.map((medicine) => <MedicineCard key={medicine.id} medicine={medicine} />)}
          </div>
          <div className="mt-5 flex flex-wrap gap-4 print:hidden">
            <Link href={`/visits/${id}/check`} className={secondary}>🤔 বুঝেছি কিনা দেখি</Link>
            <PrintButton />
          </div>
        </Section>
      )}

      {(visit.advice.length + visit.steps.length > 0 || visit.returnOn) && (
        <Section title="ডাক্তার যা করতে বলেছেন" icon="🩺">
          <div className="grid gap-3">
            {visit.returnOn && <ReturnDate day={visit.returnOn} />}
            <StepList steps={visit.steps} />
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {visit.advice.map((adviceId) => {
                const advice = findOption(cards, adviceId);
                return advice && (
                  <li key={adviceId} className={`${card} p-4 text-center text-lg font-semibold`}>
                    <Icon className="mb-2 block text-5xl">{advice.icon}</Icon>{advice.label}
                  </li>
                );
              })}
            </ul>
          </div>
        </Section>
      )}

      <Section title="যা জানিয়েছি" icon="🗒️">
        <SummaryList lines={buildSummary(visit.intake, cards)} />
      </Section>
    </>
  );
}
