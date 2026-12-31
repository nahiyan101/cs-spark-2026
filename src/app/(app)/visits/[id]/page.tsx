import Link from "next/link";
import { notFound } from "next/navigation";
import { MedicineCard } from "@/components/medicine-card";
import { StepList } from "@/components/step-list";
import { SummaryList } from "@/components/summary-list";
import { Icon, primary, secondary, Section } from "@/components/ui";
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
      <h1 className="text-3xl font-bold">{open ? "🟡 ভিজিট চলছে" : "✅ ভিজিট শেষ"}</h1>
      <p className="mt-1 text-lg text-slate-700">{formatDate(visit.createdAt)}{visit.doctorName && ` · ${visit.doctorName}`}</p>

      {open && (
        <div className="mt-6 grid gap-4 rounded-2xl bg-teal-50 p-5 md:grid-cols-2">
          <div>
            <h2 className="text-xl font-bold">📱➡️🩺 ফোনটা ডাক্তারকে দিন</h2>
            <Link href={`/visits/${id}/doctor`} className={`${primary} mt-3 w-full`}>ডাক্তারের পর্দা খুলুন</Link>
          </div>
          <div>
            <h2 className="text-xl font-bold">অথবা এই কোড দেখান</h2>
            <p className="mt-3 font-mono text-4xl font-bold tracking-widest">{visit.code}</p>
          </div>
        </div>
      )}

      {medicines.length > 0 && (
        <Section title="ওষুধ" icon="💊">
          <div className="grid gap-4 md:grid-cols-2">
            {medicines.map((medicine) => <MedicineCard key={medicine.id} medicine={medicine} />)}
          </div>
          <Link href={`/visits/${id}/check`} className={`${secondary} mt-4 print:hidden`}>🤔 বুঝেছি কিনা দেখি</Link>
        </Section>
      )}

      {visit.advice.length + visit.steps.length > 0 && (
        <Section title="ডাক্তার যা করতে বলেছেন" icon="🩺">
          <div className="grid gap-3">
            <StepList steps={visit.steps} />
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {visit.advice.map((adviceId) => {
                const card = findOption(cards, adviceId);
                return card && (
                  <li key={adviceId} className="rounded-2xl border-2 border-slate-300 p-4 text-center text-lg font-semibold">
                    <Icon className="mb-2 block text-5xl">{card.icon}</Icon>{card.label}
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
