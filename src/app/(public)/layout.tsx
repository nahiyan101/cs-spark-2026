import Link from "next/link";
import { Header } from "@/components/header";

export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Header home="/">
        <Link href="/docs" className="py-2 font-semibold hover:underline">Docs</Link>
        <Link href="/login" className="py-2 font-semibold hover:underline">লগইন</Link>
      </Header>
      <main className="mx-auto max-w-4xl px-5 py-10">{children}</main>
    </>
  );
}
