import { notFound, redirect } from "next/navigation";
import { UnderstandingCheck } from "@/components/understanding-check";
import { requireUser } from "@/lib/auth";
import { getVisit, listMedicines } from "@/lib/visits";

export default async function CheckPage({ params }: PageProps<"/visits/[id]/check">) {
  const { id } = await params;
  const visit = await getVisit(await requireUser(), id);
  if (!visit) notFound();
  const medicines = await listMedicines(id);
  if (medicines.length === 0) redirect(`/visits/${id}`);
  const backTo = visit.status === "open" ? `/visits/${id}/doctor` : `/visits/${id}`;
  return <UnderstandingCheck medicines={medicines} visitId={id} backTo={backTo} />;
}
