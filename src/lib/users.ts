import { createHash, randomBytes, randomUUID } from "node:crypto";
import { query } from "./db";
import { hashPassword, verifyPassword } from "./password";

export type Role = "patient" | "doctor" | "admin";
export type User = { id: string; name: string; email: string; role: Role };

export const sessionDays = 7;
const maxFailures = 10;
const unusableHash = `none:${"0".repeat(128)}`;

/** Returns false when the email is already used. */
export async function createUser(role: Role, name: string, email: string, password: string): Promise<boolean> {
  const rows = await query(
    `insert into users (id, email, password_hash, name, role) values ($1, $2, $3, $4, $5)
     on conflict (email) do nothing returning id`,
    [randomUUID(), email, await hashPassword(password), name, role],
  );
  return rows.length === 1;
}

export async function getBloodGroup(userId: string): Promise<string | null> {
  const [user] = await query<{ bloodGroup: string | null }>('select blood_group as "bloodGroup" from users where id = $1', [userId]);
  return user?.bloodGroup ?? null;
}

export async function saveBloodGroup(userId: string, bloodGroup: string): Promise<void> {
  await query("update users set blood_group = $2 where id = $1", [userId, bloodGroup]);
}

export function listDoctors(): Promise<User[]> {
  return query<User>("select id, name, email, role from users where role = 'doctor' order by name");
}

type LoginResult = { user: User } | { error: "wrong" | "blocked" };

/** Checks a login. Ten wrong tries from one address on one email block it for 15 minutes. */
export async function checkLogin(email: string, password: string, address: string): Promise<LoginResult> {
  const key = createHash("sha256").update(`${email}|${address}`).digest("hex");
  await query("delete from login_failures where created_at < now() - interval '15 minutes'");
  const [{ count }] = await query<{ count: number }>(
    "select count(*)::int as count from login_failures where key = $1", [key],
  );
  if (count >= maxFailures) return { error: "blocked" };

  const [found] = await query<User & { password_hash: string }>(
    "select id, name, email, role, password_hash from users where email = $1", [email],
  );
  // Check a password even for unknown emails, so response time does not reveal who has an account.
  const correct = await verifyPassword(password, found?.password_hash ?? unusableHash);
  if (!found || !correct) {
    await query("insert into login_failures (key) values ($1)", [key]);
    return { error: "wrong" };
  }
  const { id, name, role } = found;
  return { user: { id, name, email: found.email, role } };
}

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** The browser gets the token; the database keeps only its hash. */
export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString("hex");
  await query("delete from sessions where expires_at < now()");
  await query(
    "insert into sessions (token_hash, user_id, expires_at) values ($1, $2, now() + $3 * interval '1 day')",
    [hashToken(token), userId, sessionDays],
  );
  return token;
}

export async function findSessionUser(token: string): Promise<User | null> {
  const [user] = await query<User>(
    `select u.id, u.name, u.email, u.role from sessions s join users u on u.id = s.user_id
     where s.token_hash = $1 and s.expires_at > now()`,
    [hashToken(token)],
  );
  return user ?? null;
}

export async function deleteSession(token: string): Promise<void> {
  await query("delete from sessions where token_hash = $1", [hashToken(token)]);
}
