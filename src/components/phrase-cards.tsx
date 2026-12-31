"use client";

import { useRef, useState } from "react";
import { emergencyPhrases, type Option } from "@/lib/catalog";
import { Icon } from "./ui";

/** Short requests that fill the screen, so a stranger can read them from a distance. */
export function PhraseCards() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState<Option>();
  return (
    <>
      <ul className="grid grid-cols-2 gap-4">
        {emergencyPhrases.map((phrase) => (
          <li key={phrase.id}>
            <button
              type="button"
              onClick={() => { setCurrent(phrase); dialog.current?.showModal(); }}
              className="flex h-full min-h-32 w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-ink bg-paper p-3 text-center text-lg font-bold shadow-hard transition hover:bg-white active:translate-1 active:shadow-none"
            >
              <Icon className="text-5xl">{phrase.icon}</Icon>
              {phrase.label}
            </button>
          </li>
        ))}
      </ul>
      <dialog ref={dialog} aria-labelledby="phrase-title" className="m-0 h-dvh max-h-none w-screen max-w-none bg-sun p-6 text-center text-ink open:grid open:place-content-center">
        <Icon className="block text-9xl">{current?.icon}</Icon>
        <h2 id="phrase-title" className="mt-8 text-5xl leading-snug">{current?.label}</h2>
        <button type="button" onClick={() => dialog.current?.close()} className="mt-10 min-h-12 px-6 text-xl font-semibold underline">বন্ধ করুন</button>
      </dialog>
    </>
  );
}
