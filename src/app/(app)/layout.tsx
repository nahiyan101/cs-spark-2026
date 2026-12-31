import { logout } from "@/app/actions/auth";
import { Header, navPill } from "@/components/header";
import { page } from "@/components/ui";
import { homeFor, requireUser } from "@/lib/auth";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await requireUser();
  return (
    <>
      <Header home={homeFor[user.role]}>
        <span className="hidden font-semibold sm:inline">{user.name}</span>
        <form action={logout}>
          <button className={navPill}>লগআউট</button>
        </form>
      </Header>
      <main className={page}>{children}</main>
    </>
  );
}
