import type { Metadata } from "next";
import Link from "next/link";
import { login } from "@/app/actions/auth";
import { DemoLogin } from "@/components/demo-login";
import { SimpleForm } from "@/components/simple-form";
import { card, field } from "@/components/ui";

export const metadata: Metadata = { title: "লগইন" };

export default function LoginPage() {
  return (
    <>
      <h1 className="text-4xl">লগইন</h1>
      <div className="mt-6 grid items-start gap-8 md:grid-cols-2">
        <DemoLogin />
        <section className={`${card} p-6 shadow-hard`}>
          <h2 className="mb-4 text-2xl">নিজের অ্যাকাউন্ট</h2>
          <SimpleForm action={login} submit="লগইন করুন">
            <label className="font-semibold">
              ইমেইল
              <input name="email" type="email" required autoComplete="username" className={field} />
            </label>
            <label className="font-semibold">
              পাসওয়ার্ড
              <input name="password" type="password" required autoComplete="current-password" className={field} />
            </label>
          </SimpleForm>
          <p className="mt-5 text-lg">
            নতুন রোগী? <Link href="/register" className="font-semibold text-teal-800 underline">অ্যাকাউন্ট খুলুন</Link>
          </p>
        </section>
      </div>
    </>
  );
}
