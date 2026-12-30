import type { Metadata } from "next";
import { IntakeWizard } from "@/components/intake-wizard";
import { requireUser } from "@/lib/auth";
import { listCards } from "@/lib/cards";

export const metadata: Metadata = { title: "নতুন সমস্যা" };

export default async function NewVisitPage() {
  await requireUser("patient");
  const cards = await listCards();
  return <IntakeWizard cards={cards.filter((card) => card.active)} />;
}
