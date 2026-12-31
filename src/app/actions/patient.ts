"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { bloodGroups } from "@/lib/catalog";
import { toggleDose } from "@/lib/doses";
import { saveBloodGroup } from "@/lib/users";

export async function tickDose(medicineId: string, time: string): Promise<void> {
  const user = await requireUser("patient");
  await toggleDose(user.id, medicineId, time);
  revalidatePath("/patient");
}

export async function chooseBloodGroup(bloodGroup: string): Promise<void> {
  const user = await requireUser("patient");
  if (bloodGroups.includes(bloodGroup)) await saveBloodGroup(user.id, bloodGroup);
  revalidatePath("/patient/card");
}
