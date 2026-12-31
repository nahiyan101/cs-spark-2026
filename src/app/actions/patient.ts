"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { toggleDose } from "@/lib/doses";

export async function tickDose(medicineId: string, time: string): Promise<void> {
  const user = await requireUser("patient");
  await toggleDose(user.id, medicineId, time);
  revalidatePath("/patient");
}
