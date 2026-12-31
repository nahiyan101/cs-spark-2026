import Link from "next/link";
import { Header, navPill } from "@/components/header";
import { page } from "@/components/ui";

export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Header home="/">
        <Link href="/docs" className={navPill}>Docs</Link>
        <Link href="/login" className={navPill}>লগইন</Link>
      </Header>
      <main className={page}>{children}</main>
      <footer className="mx-auto max-w-5xl px-5 pb-8">
        <p className="border-t-2 border-ink pt-4">SEU CS Spark 2026-এর জন্য বানানো ডেমো। সব রোগী, ডাক্তার আর ওষুধ কাল্পনিক।</p>
      </footer>
    </>
  );
}
