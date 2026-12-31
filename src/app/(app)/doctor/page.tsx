import type { Metadata } from "next";
import { openByCode } from "@/app/actions/visits";
import { SimpleForm } from "@/components/simple-form";
import { card, field, Section } from "@/components/ui";
import { VisitList } from "@/components/visit-list";
import { requireUser } from "@/lib/auth";
import { listCards } from "@/lib/cards";
import { demoVisitCode } from "@/lib/demo";
import { listVisits } from "@/lib/visits";

export const metadata: Metadata = { title: "ডাক্তার" };

export default async function DoctorPage() {
  const user = await requireUser("doctor");
  const [visits, cards] = await Promise.all([listVisits(user), listCards()]);
  return (
    <>
      <h1 className="text-4xl">🩺 রোগীর কোড দিন</h1>
      <div className={`${card} mt-5 max-w-md p-6 shadow-hard`}>
        <SimpleForm action={openByCode} submit="ভিজিট খুলুন">
          <label className="font-semibold">
            রোগীর ফোনে দেখানো ৬ অক্ষরের কোড
            <input name="code" required maxLength={6} autoComplete="off" className={`${field} font-mono text-2xl uppercase tracking-widest`} />
          </label>
          <p className="font-semibold">ডেমোর জন্য: <code>{demoVisitCode}</code></p>
        </SimpleForm>
      </div>
      <Section title="আমার রোগী" icon="📋">
        <VisitList visits={visits} cards={cards} showPatient hrefFor={(visit) => (visit.status === "open" ? `/visits/${visit.id}/doctor` : `/visits/${visit.id}`)} />
      </Section>
    </>
  );
}
