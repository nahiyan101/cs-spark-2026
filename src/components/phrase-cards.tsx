"use client";

import { useRef, useState } from "react";
import type { Option } from "@/lib/catalog";
import { field, Icon, primary, secondary } from "./ui";

/** Short messages that fill the screen. The phone can also say them, if it has a Bangla voice. */
export function PhraseCards({ phrases, own = false }: { phrases: Option[]; own?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState<Option>();
  const [text, setText] = useState("");
  const [voiceStatus, setVoiceStatus] = useState("");

  function show(phrase: Option) {
    window.speechSynthesis?.getVoices(); // some browsers load their voices only after the first request
    setVoiceStatus("");
    setCurrent(phrase);
    dialog.current?.showModal();
  }

  function speak() {
    const voice = window.speechSynthesis?.getVoices().find((item) => item.lang.startsWith("bn"));
    if (!voice || !current) return setVoiceStatus("এই ফোনে বাংলা কণ্ঠ নেই। লেখাটা দেখান।");
    const speech = new SpeechSynthesisUtterance(current.label);
    speech.voice = voice;
    speech.lang = voice.lang;
    // The patient cannot hear the phone, so the screen says what it is doing.
    speech.onstart = () => setVoiceStatus("🔊 ফোন বলছে...");
    speech.onend = () => setVoiceStatus("✅ বলা শেষ");
    speech.onerror = () => setVoiceStatus("শব্দ হয়নি। লেখাটা দেখান।");
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
  }

  return (
    <>
      <ul className="grid grid-cols-2 gap-4">
        {phrases.map((phrase) => (
          <li key={phrase.id}>
            <button
              type="button"
              onClick={() => show(phrase)}
              className="flex h-full min-h-32 w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-ink bg-paper p-3 text-center text-lg font-bold shadow-hard transition hover:bg-white active:translate-1 active:shadow-none"
            >
              <Icon className="text-5xl">{phrase.icon}</Icon>
              {phrase.label}
            </button>
          </li>
        ))}
      </ul>
      {own && (
        <form className="mt-6" onSubmit={(event) => { event.preventDefault(); show({ id: "own", icon: "✍️", label: text.trim() }); }}>
          <label className="text-lg font-semibold">
            ✍️ নিজে লিখুন
            <textarea rows={2} maxLength={150} value={text} onChange={(event) => setText(event.target.value)} className={field} />
          </label>
          <button disabled={!text.trim()} className={`${primary} mt-3`}>🔍 বড় করে দেখান</button>
        </form>
      )}
      <dialog ref={dialog} aria-labelledby="phrase-title" onClose={() => window.speechSynthesis?.cancel()} className="m-0 h-dvh max-h-none w-screen max-w-none bg-sun p-6 text-center text-ink open:grid open:place-content-center">
        <Icon className="block text-9xl">{current?.icon}</Icon>
        <h2 id="phrase-title" className={`mt-8 break-words leading-snug ${(current?.label.length ?? 0) > 50 ? "text-3xl" : "text-5xl"}`}>{current?.label}</h2>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <button type="button" onClick={speak} className={secondary}>🔊 ফোন বলে দিক</button>
          <button type="button" onClick={() => dialog.current?.close()} className={secondary}>✖️ বন্ধ করুন</button>
        </div>
        <p role="status" className="mt-4 min-h-8 text-xl font-semibold">{voiceStatus}</p>
      </dialog>
    </>
  );
}
