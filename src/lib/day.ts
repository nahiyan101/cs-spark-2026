const dayLength = 86_400_000;

/** The date in Bangladesh, such as 2026-12-31. The server itself may run in another time zone. */
export const dayInDhaka = (date: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(date);

/** The date this many days from today. */
export const dayAfter = (days: number) => dayInDhaka(new Date(Date.now() + days * dayLength));

export const daysBetween = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / dayLength;
