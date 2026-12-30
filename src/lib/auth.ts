import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createSession, deleteSession, findSessionUser, sessionDays, type Role, type User } from "./users";

const cookieName = "session";

export const homeFor: Record<Role, string> = {
  patient: "/patient",
  doctor: "/doctor",
  admin: "/admin",
};

/** The logged-in user, or null. Looked up once per request. */
export const getUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(cookieName)?.value;
  return token ? findSessionUser(token) : null;
});

/** Use at the top of every private page and action. Sends everyone else away. */
export async function requireUser(role?: Role): Promise<User> {
  const user = await getUser();
  if (!user) redirect("/login");
  if (role && user.role !== role) redirect(homeFor[user.role]);
  return user;
}

export async function startSession(userId: string): Promise<void> {
  const token = await createSession(userId);
  (await cookies()).set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: sessionDays * 24 * 60 * 60,
  });
}

export async function endSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(cookieName)?.value;
  if (token) await deleteSession(token);
  store.delete(cookieName);
}
