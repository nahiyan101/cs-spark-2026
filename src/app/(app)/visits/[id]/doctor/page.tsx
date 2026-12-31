import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { clearSteps, finishVisit, removeMedicine, toggleAdvice, toggleReturn } from "@/app/actions/visits";
import { MedicineCard } from "@/components/medicine-card";
import { MedicineForm } from "@/components/medicine-form";
import { OwnText } from "@/components/own-text";
import { QuestionCards } from "@/components/question-cards";
import { StepList } from "@/components/step-list";
import { SummaryList } from "@/components/summary-list";
import { Icon, primary, secondary, Section } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { toBn } from "@/lib/bn";
import { listCards } from "@/lib/cards";
import { returnDays } from "@/lib/catalog";
import { dayAfter } from "@/lib/day";
import { listCurrentMedicines } from "@/lib/doses";
import { buildSummary } from "@/lib/summary";
import { getVisit, listMedicines } from "@/lib/visits";

const checkStatus = (understood: boolean | null) =>
  understood === null ? "⏳ এখনো যাচাই হয়নি" : understood ? "✅ রোগী বুঝেছেন" : "❌ রোগী বোঝেননি, আবার বোঝান";

export default async function DoctorVisitPage({ params }: PageProps<"/visits/[id]/doctor">) {
  const { id } = await params;
  const visit = await getVisit(await requireUser(), id);
  if (!visit) notFound();
  if (visit.status === "done") redirect(`/visits/${id}`);
  const [cards, medicines, current] = await Promise.all([listCards(), listMedicines(id), listCurrentMedicines(visit.patientId)]);
  const active = cards.filter((card) => card.active);

  return (
    <>
      <p className="w-fit rounded-full border-2 border-ink bg-mint px-4 py-1 font-semibold">🩺 ডাক্তারের পর্দা</p>
      <h1 className="mt-2 text-4xl">{visit.patientName}</h1>
      <p className="mt-3 rounded-2xl border-2 border-ink bg-sun p-4 text-lg font-semibold">🧏 রোগী কানে শোনেন না। সামনে তাকিয়ে কথা বলুন, আর নিচের ছবিগুলো দেখান।</p>

      <Section title="রোগী যা জানিয়েছেন">
        <SummaryList lines={buildSummary(visit.intake, cards)} />
      </Section>

      {current.length > 0 && (
        <Section title="আগের ওষুধ, এখনো চলছে" icon="💊">
          <ul className="divide-y-2 divide-ink/15 rounded-2xl border-2 border-ink bg-paper shadow-hard">
            {current.map((medicine) => (
              <li key={medicine.id} className="flex flex-wrap items-center justify-between gap-2 p-4 text-lg">
                <span className="font-bold">{medicine.name}</span>
                <span className={`rounded-full border-2 border-ink px-3 py-1 font-semibold ${medicine.takenBefore < medicine.dueBefore ? "bg-red-100" : "bg-mint"}`}>
                  {medicine.dueBefore === 0 ? "আজ শুরু" : `${toBn(medicine.dueBefore)} বারের মধ্যে ${toBn(medicine.takenBefore)} বার খেয়েছেন`}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2">রোগী নিজে টিক দিয়েছেন, গতকাল পর্যন্ত।</p>
        </Section>
      )}

      <Section title="ছবি দেখিয়ে প্রশ্ন করুন" step="১">
        <QuestionCards visitId={id} answers={visit.answers} questions={[...active.filter((card) => card.kind === "question"), ...visit.questions]} />
        <OwnText visitId={id} kind="question" />
      </Section>

      <Section title="ওষুধ লিখুন" step="২">
        <MedicineForm visitId={id} />
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {medicines.map((medicine) => (
            <div key={medicine.id}>
              <MedicineCard medicine={medicine} />
              <div className="mt-3 flex items-center justify-between">
                <span className="font-semibold">{checkStatus(medicine.understood)}</span>
                <form action={removeMedicine.bind(null, id, medicine.id)}>
                  <button aria-label={`${medicine.name} মুছুন`} className="min-h-11 px-2 font-semibold text-red-700 underline">মুছুন</button>
                </form>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="কী করতে হবে" step="৩">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {active.filter((card) => card.kind === "advice").map((card) => {
            const chosen = visit.advice.includes(card.id);
            return (
              <form key={card.id} action={toggleAdvice.bind(null, id, card.id)}>
                <button aria-pressed={chosen} className={`flex min-h-16 w-full items-center gap-3 rounded-2xl border-2 border-ink p-3 text-left text-lg font-semibold transition ${chosen ? "translate-1 bg-mint" : "bg-paper shadow-hard hover:bg-white"}`}>
                  <Icon className="text-3xl">{card.icon}</Icon>{card.label}
                </button>
              </form>
            );
          })}
        </div>
        <h3 className="mb-3 mt-6 text-xl">📅 আবার কবে আসবেন?</h3>
        <div className="flex flex-wrap gap-3">
          {returnDays.map((days) => {
            const chosen = visit.returnOn === dayAfter(days);
            return (
              <form key={days} action={toggleReturn.bind(null, id, days)}>
                <button aria-pressed={chosen} className={`min-h-12 rounded-full border-2 border-ink px-5 text-lg font-semibold ${chosen ? "bg-mint" : "bg-paper hover:bg-white"}`}>{toBn(days)} দিন পর</button>
              </form>
            );
          })}
        </div>
        <OwnText visitId={id} kind="advice" />
        {visit.steps.length > 0 && (
          <div className="mt-4">
            <h3 className="mb-2 text-xl">রোগী এই পরামর্শ দেখছেন</h3>
            <StepList steps={visit.steps} />
            <form action={clearSteps.bind(null, id)}>
              <button className="min-h-11 px-2 font-semibold text-red-700 underline">এই পরামর্শগুলো মুছুন</button>
            </form>
          </div>
        )}
      </Section>

      <Section title="রোগী বুঝেছেন কিনা দেখুন" step="৪">
        <div className="flex flex-wrap gap-3">
          {medicines.length > 0 && <Link href={`/visits/${id}/check`} className={secondary}>রোগীকে দিয়ে যাচাই করান</Link>}
          <form action={finishVisit.bind(null, id)}>
            <button className={primary}>✅ ভিজিট শেষ করুন</button>
          </form>
        </div>
      </Section>
    </>
  );
}
