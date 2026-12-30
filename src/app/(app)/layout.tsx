import { logout } from "@/app/actions/auth";
import { Header } from "@/components/header";
import { homeFor, requireUser } from "@/lib/auth";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await requireUser();
  return (
    <>
      <Header home={homeFor[user.role]}>
        <span className="text-slate-700">{user.name}</span>
        <form action={logout}>
          <button className="min-h-11 font-semibold underline">লগআউট</button>
        </form>
      </Header>
      <main className="mx-auto max-w-4xl px-5 py-8">{children}</main>
    </>
  );
}
