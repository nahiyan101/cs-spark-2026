const digits = "০১২৩৪৫৬৭৮৯";

/** Writes a number with Bangla digits: 12 -> ১২ */
export function toBn(value: number | string): string {
  return String(value).replace(/[0-9]/g, (d) => digits[Number(d)]);
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(date);
}
