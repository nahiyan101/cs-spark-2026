import { randomUUID } from "node:crypto";
import type { Card, CardKind } from "./catalog";
import { query } from "./db";

export function listCards(): Promise<Card[]> {
  return query<Card>("select id, kind, label, icon, active from cards order by position");
}

export async function addCard(kind: CardKind, label: string, icon: string): Promise<void> {
  await query("insert into cards (id, kind, label, icon) values ($1, $2, $3, $4)", [
    `${kind}-${randomUUID()}`, kind, label, icon,
  ]);
}

/** Cards are hidden, never deleted, so old visits keep their labels. */
export async function setCardActive(id: string, active: boolean): Promise<void> {
  await query("update cards set active = $2 where id = $1", [id, active]);
}
