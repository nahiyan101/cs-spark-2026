"use client";

import { useActionState } from "react";
import { login } from "@/app/actions/auth";
import { demoPassword, demoUsers } from "@/lib/demo";
import { Icon, Message } from "./ui";

/** One-tap login for judges. The accounts are fictional and public on purpose. */
export function DemoLogin() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <section className="rounded-2xl bg-slate-100 p-5">
      <h2 className="text-2xl font-bold">ডেমো অ্যাকাউন্ট</h2>
      <p className="mt-1 text-slate-700">এক চাপে ঢুকুন। সব তথ্য কাল্পনিক। পাসওয়ার্ড: <code>{demoPassword}</code></p>
      <div className="mt-4 grid gap-3">
        {demoUsers.map((user) => (
          <form key={user.id} action={action}>
            <input type="hidden" name="email" value={user.email} />
            <input type="hidden" name="password" value={demoPassword} />
            <button disabled={pending} className="flex w-full items-center gap-4 rounded-xl border-2 border-slate-300 bg-white p-3 text-left hover:border-teal-700 disabled:opacity-50">
              <Icon>{user.icon}</Icon>
              <span>
                <span className="block text-lg font-bold">{user.label}</span>
                <span className="block text-slate-700">{user.email}</span>
              </span>
            </button>
          </form>
        ))}
      </div>
      <Message state={state} />
    </section>
  );
}
