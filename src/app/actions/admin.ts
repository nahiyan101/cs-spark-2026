"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import * as cards from "@/lib/cards";
import { cardKinds } from "@/lib/catalog";
import { transaction } from "@/lib/db";
import { resetDemoData } from "@/lib/schema";
import { createUser } from "@/lib/users";
import { cleanText, isEmail } from "@/lib/validation";
import type { FormState } from "./auth";

export async function addCard(_state: FormState, form: FormData): Promise<FormState> {
  await requireUser("admin");
  const kind = cardKinds.find((item) => item.id === form.get("kind"));
  const label = cleanText(form.get("label"), 60);
  const icon = cleanText(form.get("icon"), 16);
  // An icon must be a picture. Plain letters or digits would not help a patient.
  if (!kind || !label || !/\p{Extended_Pictographic}/u.test(icon)) {
    return { error: "লেখা আর একটা ইমোজি দিন।" };
  }
  await cards.addCard(kind.id, label, icon);
  revalidatePath("/admin");
  return { success: `"${label}" যোগ হয়েছে।` };
}

export async function setCardActive(id: string, active: boolean): Promise<void> {
  await requireUser("admin");
  await cards.setCardActive(id, active === true);
  revalidatePath("/admin");
}

export async function addDoctor(_state: FormState, form: FormData): Promise<FormState> {
  await requireUser("admin");
  const name = cleanText(form.get("name"), 80);
  const email = cleanText(form.get("email"), 200).toLowerCase();
  const password = String(form.get("password") ?? "").slice(0, 200);
  if (!name || !isEmail(email) || password.length < 8) {
    return { error: "নাম, সঠিক ইমেইল আর কমপক্ষে ৮ অক্ষরের পাসওয়ার্ড দিন।" };
  }
  if (!(await createUser("doctor", name, email, password))) return { error: "এই ইমেইল আগেই ব্যবহার হয়েছে।" };
  revalidatePath("/admin");
  return { success: `${name}-এর অ্যাকাউন্ট তৈরি হয়েছে।` };
}

export async function resetDemo(): Promise<void> {
  await requireUser("admin");
  await transaction(resetDemoData);
  revalidatePath("/", "layout");
}
