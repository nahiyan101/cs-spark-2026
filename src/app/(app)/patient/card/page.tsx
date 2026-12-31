import type { Metadata } from "next";
import Link from "next/link";
import { chooseBloodGroup } from "@/app/actions/patient";
import { PhraseCards } from "@/components/phrase-cards";
import { Icon, secondary, Section } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { listCards } from "@/lib/cards";
import { bloodGroups, doseTimes, emergencyPhrases, findOption, medicineForms } from "@/lib/catalog";
import { listCurrentMedicines } from "@/lib/doses";
import { getBloodGroup } from "@/lib/users";
import { listVisits } from "@/lib/visits";

export const metadata: Metadata = { title: "জরুরি কার্ড" };

/** What a stranger, ambulance crew or emergency doctor must know about a deaf patient at once. */
export default async function EmergencyCardPage() {
  const user = await requireUser("patient");
  const [visits, cards, medicines, bloodGroup] = await Promise.all([
    listVisits(user), listCards(), listCurrentMedicines(user.id), getBloodGroup(user.id),
  ]);
  // Allergies count from every visit. Other warnings, such as pregnancy, only from the newest one.
  const alertIds = new Set(visits.flatMap(({ intake }, index) => intake.alertIds.filter((id) => index === 0 || id.endsWith("allergy"))));
  const alerts = cards.filter((item) => item.kind === "alert" && alertIds.has(item.id));

  return (
    <div className="mx-auto max-w-xl">
      <div className="overflow-hidden rounded-3xl border-3 border-ink bg-paper shadow-big">
        <div className="border-b-3 border-ink bg-sun p-6 text-center">
          <Icon className="block text-8xl">🧏</Icon>
          <h1 className="mt-4 text-4xl leading-snug sm:text-5xl">আমি কানে শুনি না</h1>
          <p className="mt-1 text-2xl font-semibold">লিখে বা ছবি দেখিয়ে বলুন</p>
        </div>
        <dl className="divide-y-2 divide-ink/15 text-xl font-bold">
          <div className="p-5"><dt className="text-base font-semibold">নাম</dt><dd>{user.name}</dd></div>
          <div className="p-5"><dt className="text-base font-semibold">🩸 রক্তের গ্রুপ</dt><dd>{bloodGroup ?? "জানানো নেই"}</dd></div>
          <div className={`p-5 ${alerts.length > 0 ? "bg-red-100" : ""}`}>
            <dt className="text-base font-semibold">⚠️ সতর্কতা</dt>
            {alerts.map((alert) => <dd key={alert.id} className="mt-2 flex items-center gap-3 text-2xl"><Icon>{alert.icon}</Icon>{alert.label}</dd>)}
            {alerts.length === 0 && <dd>কিছু জানানো নেই</dd>}
          </div>
          <div className="p-5">
            <dt className="text-base font-semibold">💊 এখন যে ওষুধ চলছে</dt>
            {medicines.map((medicine) => (
              <dd key={medicine.id} className="mt-2 flex items-center gap-3">
                <Icon className="text-3xl">{findOption(medicineForms, medicine.form)?.icon}</Icon>
                {medicine.name}
                <Icon className="ml-auto text-2xl">{doseTimes.filter((time) => medicine.times.includes(time.id)).map((time) => time.icon).join(" ")}</Icon>
              </dd>
            ))}
            {medicines.length === 0 && <dd>কোনো ওষুধ চলছে না</dd>}
          </div>
        </dl>
        <p className="border-t-2 border-ink/15 px-5 py-3">এই তথ্য রোগী নিজে আর তাঁর ডাক্তার অ্যাপে দিয়েছেন।</p>
      </div>
      <Section title="চাপ দিয়ে বড় করে দেখান" icon="👆"><PhraseCards phrases={emergencyPhrases} /></Section>
      <Section title="রক্তের গ্রুপ বেছে নিন" icon="🩸">
        <div className="grid grid-cols-4 gap-3">
          {bloodGroups.map((group) => (
            <form key={group} action={chooseBloodGroup.bind(null, group)}>
              <button aria-pressed={group === bloodGroup} className={`min-h-14 w-full rounded-xl border-2 border-ink text-xl font-bold ${group === bloodGroup ? "bg-mint" : "bg-paper hover:bg-white"}`}>{group}</button>
            </form>
          ))}
        </div>
      </Section>
      <Link href="/patient" className={`${secondary} mt-8`}>↩️ ফিরে যান</Link>
    </div>
  );
}
