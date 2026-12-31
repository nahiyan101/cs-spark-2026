"use client";

import { useActionState } from "react";
import { login } from "@/app/actions/auth";
import { demoPassword, demoUsers } from "@/lib/demo";
import { card, Icon, Message } from "./ui";

const colors = { patient: "bg-sun", doctor: "bg-mint", admin: "bg-white" };

/** One-tap login for judges. The accounts are fictional and public on purpose. */
export function DemoLogin() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <section className={`${card} p-6 shadow-hard`}>
      <h2 className="text-2xl">ডেমো অ্যাকাউন্ট</h2>
      <p className="mt-1">এক চাপে ঢুকুন। সব তথ্য কাল্পনিক। পাসওয়ার্ড: <code>{demoPassword}</code></p>
      <div className="mt-4 grid gap-4">
        {demoUsers.map((user) => (
          <form key={user.id} action={action}>
            <input type="hidden" name="email" value={user.email} />
            <input type="hidden" name="password" value={demoPassword} />
            <button disabled={pending} className={`flex w-full items-center gap-4 rounded-2xl border-2 border-ink p-3 text-left shadow-hard transition active:translate-1 active:shadow-none disabled:opacity-50 ${colors[user.role]}`}>
              <Icon>{user.icon}</Icon>
              <span>
                <span className="block font-display text-xl font-bold">{user.label}</span>
                <span className="block">{user.email}</span>
              </span>
            </button>
          </form>
        ))}
      </div>
      <Message state={state} />
    </section>
  );
}
