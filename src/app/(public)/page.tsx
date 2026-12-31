import Link from "next/link";
import type { ReactNode } from "react";
import { BodyMap } from "@/components/body-map";
import { DoseTimes } from "@/components/medicine-card";
import { card, Icon, primary, secondary } from "@/components/ui";
import { site } from "@/lib/site";

const talk: { from: "patient" | "doctor"; picture: ReactNode; text: string }[] = [
  { from: "patient", picture: <BodyMap selected={["belly"]} className="h-24" />, text: "পেটে ব্যথা, ২-৩ দিন ধরে" },
  { from: "doctor", picture: "🍛❓", text: "ঠিকমতো খেতে পারছেন?" },
  { from: "patient", picture: "❌", text: "না" },
  { from: "doctor", picture: "🍛➡️💊", text: "খাওয়ার পরে ওষুধ খাবেন" },
];

const answers = [["✅", "হ্যাঁ"], ["❌", "না"], ["❓", "জানি না"]];

const steps = [
  {
    title: "আগে",
    text: "বাসায় বসে ছবিতে চাপ দিয়ে জানান কোথায় সমস্যা, কতদিন, কত ব্যথা।",
    picture: <div className="flex items-center gap-5"><BodyMap selected={["head"]} className="h-32" /><Icon className="text-6xl">😣</Icon></div>,
  },
  {
    title: "ডাক্তারের সামনে",
    text: "ডাক্তার বাংলায় সারাংশ পড়েন আর ছবি দেখিয়ে প্রশ্ন করেন।",
    picture: (
      <ul className="flex gap-2">
        {answers.map(([icon, label]) => (
          <li key={label} className={`${card} grid w-20 justify-items-center gap-2 px-1 py-3 text-center font-semibold`}><Icon>{icon}</Icon>{label}</li>
        ))}
      </ul>
    ),
  },
  {
    title: "পরে",
    text: "কোন ওষুধ কখন খাবেন, ছবিতে দেখে নিন।",
    picture: <DoseTimes times={["morning", "night"]} dose="১টি" />,
  },
];

export default function HomePage() {
  return (
    <>
      <div className="grid items-center gap-10 pt-4 md:grid-cols-2">
        <div>
          <h1 className="text-5xl leading-tight sm:text-6xl sm:leading-tight"><span className="block">ছবিতে বলুন,</span> ছবিতে বুঝুন।</h1>
          <p className="mt-4 text-xl">{site.description}</p>
          <div className="mt-7 flex flex-wrap gap-4">
            <Link href="/login" className={`${primary} px-8 text-xl`}>শুরু করুন ➡️</Link>
            <Link href="/register" className={secondary}>নতুন রোগী</Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border-3 border-ink bg-paper shadow-big">
          <p className="grid grid-cols-2 border-b-3 border-ink font-display text-xl font-bold">
            <span className="border-r-3 border-ink bg-sun px-5 py-2">🧏 রোগী</span>
            <span className="bg-mint px-5 py-2 text-right">ডাক্তার 🩺</span>
          </p>
          <ol className="flex flex-col gap-3 p-5">
            {talk.map(({ from, picture, text }, index) => (
              <li
                key={text}
                style={{ animationDelay: `${index * 0.35}s` }}
                className={`pop flex max-w-[85%] items-center gap-4 rounded-2xl border-2 border-ink px-4 py-3 text-lg font-semibold ${
                  from === "patient" ? "self-start rounded-bl-none bg-sun" : "self-end rounded-br-none bg-mint"
                }`}
              >
                <Icon className="shrink-0 text-4xl">{picture}</Icon>
                {text}
              </li>
            ))}
          </ol>
        </div>
      </div>

      <h2 className="mt-16 text-3xl">ভিজিটের আগে থেকে পরে পর্যন্ত</h2>
      <ol className="mt-5 grid gap-6 md:grid-cols-3">
        {steps.map((step) => (
          <li key={step.title} className={`${card} overflow-hidden shadow-hard`}>
            <div className="grid h-44 place-items-center border-b-2 border-ink bg-white p-4">{step.picture}</div>
            <div className="p-5">
              <h3 className="text-2xl">{step.title}</h3>
              <p className="mt-1 text-lg">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <p className="flex items-center gap-4 rounded-2xl border-2 border-ink bg-mint p-5 text-lg font-semibold">
          <Icon className="text-5xl">🤔</Icon>
          রোগী ওষুধের নিয়ম বুঝেছেন কিনা, অ্যাপ সেটাও যাচাই করে। না বুঝলে ডাক্তার জানতে পারেন।
        </p>
        <p className={`${card} flex items-center gap-4 p-5 text-lg`}>
          <Icon className="text-5xl">✋</Icon>
          এই অ্যাপ রোগ নির্ণয় করে না, ওষুধের পরামর্শও দেয় না। শুধু দুজনের কথা একে অন্যের কাছে পৌঁছে দেয়।
        </p>
      </div>
    </>
  );
}
