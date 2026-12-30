import Link from "next/link";
import { Icon, primary } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="px-5 py-20 text-center">
      <Icon className="block text-8xl">🔍</Icon>
      <h1 className="mt-6 text-3xl font-bold">এই পাতাটা নেই</h1>
      <Link href="/" className={`${primary} mt-8`}>🏠 শুরুতে যান</Link>
    </main>
  );
}
