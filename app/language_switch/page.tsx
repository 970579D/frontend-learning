"use client";

import { LANGS, useLanguage } from "@/app/lib/language";

export default function LanguageSwitch() {
  const { lang, setLang } = useLanguage();

  return (
    <div role="group" aria-label="Language" className="flex overflow-hidden rounded-full border border-gray-700 text-xs">
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          aria-pressed={lang === l.code}
          onClick={() => setLang(l.code)}
          className={`px-3 py-1.5 transition ${
            lang === l.code ? "bg-blue-600 text-white" : "text-gray-400 hover:bg-gray-800 hover:text-white"
          }`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}