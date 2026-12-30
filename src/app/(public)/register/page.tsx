import type { Metadata } from "next";
import { register } from "@/app/actions/auth";
import { SimpleForm } from "@/components/simple-form";
import { field } from "@/components/ui";

export const metadata: Metadata = { title: "নতুন রোগী" };

export default function RegisterPage() {
  return (
    <div className="max-w-md">
      <h1 className="mb-3 text-3xl font-bold">নতুন রোগী</h1>
      <p className="mb-6 rounded-xl bg-amber-50 p-4">এটি একটি প্রতিযোগিতার ডেমো। আসল নাম বা আসল রোগের তথ্য দেবেন না।</p>
      <SimpleForm action={register} submit="অ্যাকাউন্ট খুলুন">
        <label className="font-semibold">
          নাম
          <input name="name" required maxLength={80} autoComplete="off" className={field} />
        </label>
        <label className="font-semibold">
          ইমেইল
          <input name="email" type="email" required autoComplete="username" className={field} />
        </label>
        <label className="font-semibold">
          পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)
          <input name="password" type="password" required minLength={8} autoComplete="new-password" className={field} />
        </label>
      </SimpleForm>
    </div>
  );
}
