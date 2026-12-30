"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { endSession, homeFor, startSession } from "@/lib/auth";
import { checkLogin, createUser } from "@/lib/users";
import { cleanText, isEmail } from "@/lib/validation";

export type FormState = { error?: string; success?: string } | undefined;

const readEmail = (form: FormData) => cleanText(form.get("email"), 200).toLowerCase();
const readPassword = (form: FormData) => String(form.get("password") ?? "").slice(0, 200);

export async function login(_state: FormState, form: FormData): Promise<FormState> {
  const address = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const result = await checkLogin(readEmail(form), readPassword(form), address);
  if ("error" in result) {
    return {
      error:
        result.error === "blocked"
          ? "অনেকবার ভুল হয়েছে। ১৫ মিনিট পরে আবার চেষ্টা করুন।"
          : "ইমেইল বা পাসওয়ার্ড ঠিক নেই।",
    };
  }
  await startSession(result.user.id);
  redirect(homeFor[result.user.role]);
}

export async function register(_state: FormState, form: FormData): Promise<FormState> {
  const name = cleanText(form.get("name"), 80);
  const email = readEmail(form);
  const password = readPassword(form);
  if (!name || !isEmail(email)) return { error: "নাম আর সঠিক ইমেইল লিখুন।" };
  if (password.length < 8) return { error: "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের দিন।" };
  if (!(await createUser("patient", name, email, password))) {
    return { error: "এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা আছে।" };
  }
  const result = await checkLogin(email, password, "register");
  if ("user" in result) await startSession(result.user.id);
  redirect("/patient");
}

export async function logout(): Promise<void> {
  await endSession();
  redirect("/");
}
