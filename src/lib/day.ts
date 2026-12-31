/** The date in Bangladesh, such as 2026-12-31. The server itself may run in another time zone. */
export const dayInDhaka = (date: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(date);
