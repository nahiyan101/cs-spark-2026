"use client";

import { secondary } from "./ui";

/** For patients who want a paper copy for home or the pharmacy. */
export function PrintButton() {
  return <button type="button" onClick={() => window.print()} className={`${secondary} print:hidden`}>🖨️ প্রিন্ট করুন</button>;
}
