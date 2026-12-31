import { query } from "./db";

export type Totals = { visits: number; checked: number; understood: number; aiToday: number };

/** Counts for the admin. They say nothing about any single patient. */
export async function getTotals(): Promise<Totals> {
  const [totals] = await query<Totals>(
    `select
       (select count(*)::int from visits) as visits,
       (select count(*)::int from medicines where understood is not null) as checked,
       (select count(*)::int from medicines where understood) as understood,
       (select count(*)::int from ai_uses where created_at > now() - interval '1 day') as "aiToday"`,
  );
  return totals;
}
