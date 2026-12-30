import type { Metadata } from "next";
import Link from "next/link";
import { login } from "@/app/actions/auth";
import { DemoLogin } from "@/components/demo-login";
import { SimpleForm } from "@/components/simple-form";
import { field } from "@/components/ui";

export const metadata: Metadata = { title: "লগইন" };

export default function LoginPage() {
  return (
    <div className="grid gap-10 md:grid-cols-2">
      <section>
        <h1 className="mb-6 text-3xl font-bold">লগইন</h1>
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
      <DemoLogin />
    </div>
  );
}
