"use client";

import { Icon, primary } from "@/components/ui";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="px-5 py-20 text-center">
      <Icon className="block text-8xl">⚠️</Icon>
      <h1 className="mt-6 text-3xl font-bold">একটা সমস্যা হয়েছে</h1>
      <button type="button" onClick={reset} className={`${primary} mt-8`}>🔁 আবার চেষ্টা করুন</button>
    </main>
  );
}
