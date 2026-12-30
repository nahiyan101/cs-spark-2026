import Link from "next/link";
import { Icon, primary, secondary } from "@/components/ui";
import { site } from "@/lib/site";

const steps = [
  { icon: "🏠", title: "আগে", text: "বাসায় বসে ছবিতে চাপ দিয়ে জানান কোথায় সমস্যা, কতদিন, কত ব্যথা।" },
  { icon: "🩺", title: "ডাক্তারের সামনে", text: "ডাক্তার বাংলায় সারাংশ পড়েন আর ছবি দেখিয়ে প্রশ্ন করেন।" },
  { icon: "💊", title: "পরে", text: "কোন ওষুধ কখন খাবেন, ছবিতে দেখে নিন।" },
];

export default function HomePage() {
  return (
    <>
      <h1 className="text-4xl font-bold text-teal-800">{site.name}</h1>
      <p className="mt-3 text-xl text-slate-700">{site.description}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/login" className={primary}>শুরু করুন ➡️</Link>
        <Link href="/register" className={secondary}>নতুন রোগী</Link>
      </div>

      <ol className="mt-10 grid gap-5 sm:grid-cols-3">
        {steps.map((step) => (
          <li key={step.title} className="rounded-2xl border border-slate-300 p-6">
            <Icon className="text-5xl">{step.icon}</Icon>
            <h2 className="mt-4 text-2xl font-semibold">{step.title}</h2>
            <p className="mt-2 text-lg text-slate-700">{step.text}</p>
          </li>
        ))}
      </ol>

      <p className="mt-10 rounded-xl bg-amber-50 p-4 text-slate-800">
        এই অ্যাপ রোগ নির্ণয় করে না, ওষুধের পরামর্শও দেয় না। শুধু রোগী আর ডাক্তারের কথা একে অন্যের কাছে পৌঁছে দেয়।
      </p>
    </>
  );
}
