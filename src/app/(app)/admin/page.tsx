import type { Metadata } from "next";
import { addCard, addDoctor, resetDemo, setCardActive } from "@/app/actions/admin";
import { SimpleForm } from "@/components/simple-form";
import { card, field, Icon, secondary, Section } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { limits } from "@/lib/ai";
import { toBn } from "@/lib/bn";
import { listCards } from "@/lib/cards";
import { cardKinds } from "@/lib/catalog";
import { getTotals } from "@/lib/totals";
import { listDoctors } from "@/lib/users";

export const metadata: Metadata = { title: "অ্যাডমিন" };

export default async function AdminPage() {
  await requireUser("admin");
  const [cards, doctors, totals] = await Promise.all([listCards(), listDoctors(), getTotals()]);
  const tiles = [
    { icon: "📋", value: toBn(totals.visits), label: "মোট ভিজিট" },
    { icon: "🤔", value: `${toBn(totals.understood)} / ${toBn(totals.checked)}`, label: "যাচাই করা ওষুধ রোগী বুঝেছেন" },
    { icon: "✨", value: `${toBn(totals.aiToday)} / ${toBn(limits.everyone)}`, label: "২৪ ঘণ্টায় AI ব্যবহার" },
  ];
  return (
    <>
      <h1 className="text-4xl">⚙️ অ্যাডমিন</h1>
      <p className="mt-2 text-lg">অ্যাডমিন ছবি আর ডাক্তারের অ্যাকাউন্ট সামলান। রোগীর কোনো তথ্য দেখতে পান না, শুধু মোট সংখ্যা দেখেন।</p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-3">
        {tiles.map((tile) => (
          <li key={tile.label} className={`${card} p-4 shadow-hard`}>
            <p className="flex items-center gap-3 font-display text-3xl font-extrabold"><Icon>{tile.icon}</Icon>{tile.value}</p>
            <p className="mt-1 font-semibold">{tile.label}</p>
          </li>
        ))}
      </ul>

      <div className="grid gap-x-8 md:grid-cols-2">
        <Section title="নতুন ছবি" icon="🖼️">
          <div className={`${card} p-5 shadow-hard`}>
          <SimpleForm action={addCard} submit="ছবি যোগ করুন">
            <label className="font-semibold">
              ধরন
              <select name="kind" className={field}>
                {cardKinds.map((kind) => <option key={kind.id} value={kind.id}>{kind.label}</option>)}
              </select>
            </label>
            <label className="font-semibold">ইমোজি<input name="icon" required maxLength={16} autoComplete="off" className={field} /></label>
            <label className="font-semibold">লেখা<input name="label" required maxLength={60} autoComplete="off" className={field} /></label>
          </SimpleForm>
          </div>
        </Section>
        <Section title="নতুন ডাক্তার" icon="🩺">
          <div className={`${card} p-5 shadow-hard`}>
          <SimpleForm action={addDoctor} submit="ডাক্তার যোগ করুন">
            <label className="font-semibold">নাম<input name="name" required maxLength={80} autoComplete="off" className={field} /></label>
            <label className="font-semibold">ইমেইল<input name="email" type="email" required autoComplete="off" className={field} /></label>
            <label className="font-semibold">পাসওয়ার্ড<input name="password" type="password" required minLength={8} autoComplete="new-password" className={field} /></label>
          </SimpleForm>
          <ul className="mt-4 list-disc pl-6">{doctors.map((doctor) => <li key={doctor.id}>{doctor.name} ({doctor.email})</li>)}</ul>
          </div>
        </Section>
      </div>

      {cardKinds.map((kind) => (
        <Section key={kind.id} title={kind.label}>
          <ul className="grid gap-2 sm:grid-cols-2">
            {cards.filter((card) => card.kind === kind.id).map((card) => (
              <li key={card.id} className="flex items-center gap-3 rounded-xl border-2 border-ink bg-paper p-3">
                <Icon className={`text-3xl ${card.active ? "" : "opacity-40"}`}>{card.icon}</Icon>
                <span className="flex-1 font-semibold">{card.label}{!card.active && " (লুকানো)"}</span>
                <form action={setCardActive.bind(null, card.id, !card.active)}>
                  <button aria-label={`${card.label}: ${card.active ? "লুকান" : "দেখান"}`} className="min-h-11 px-2 font-semibold text-teal-800 underline">{card.active ? "লুকান" : "দেখান"}</button>
                </form>
              </li>
            ))}
          </ul>
        </Section>
      ))}

      <Section title="ডেমো আবার সাজান" icon="🔄">
        <p className="mb-3 text-lg">ডেমো রোগীর সব ভিজিট মুছে শুরুর অবস্থায় ফেরে, আর শুরুর ছবিগুলো আবার দেখা যায়।</p>
        <form action={resetDemo}><button className={secondary}>শুরুর অবস্থায় ফেরান</button></form>
      </Section>
    </>
  );
}
