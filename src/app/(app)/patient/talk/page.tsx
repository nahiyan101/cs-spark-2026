import type { Metadata } from "next";
import Link from "next/link";
import { PhraseCards } from "@/components/phrase-cards";
import { secondary } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { patientPhrases } from "@/lib/catalog";

export const metadata: Metadata = { title: "ডাক্তারকে বলুন" };

/** The patient's side of the conversation: ready questions and requests, or their own words. */
export default async function TalkPage() {
  await requireUser("patient");
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-4xl">💬 ডাক্তারকে বলুন</h1>
      <p className="mb-6 mt-2 text-lg font-semibold">একটা ছবিতে চাপ দিন, তারপর ফোনটা দেখান।</p>
      <PhraseCards phrases={patientPhrases} own />
      <Link href="/patient" className={`${secondary} mt-8`}>↩️ ফিরে যান</Link>
    </div>
  );
}
