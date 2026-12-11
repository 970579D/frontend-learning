"use client";

import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { SKILLS, SkillKey } from "@/app/lib/introduce";
import { usePageLang } from "@/app/lib/language";

function IntroduceContent() {
  const lang = usePageLang("introduce");
  const key = useSearchParams().get("skill") ?? "";
  const item = Object.prototype.hasOwnProperty.call(SKILLS, key) ? SKILLS[key as SkillKey] : undefined;

  if (!item) {
    return (
      <main className="mx-auto mt-24 max-w-md px-6 text-center">
        <p className="text-gray-400">{lang.notFound}</p>
        <Link href="/" className="mt-4 inline-block text-blue-400 hover:underline">
          {lang.backHome}
        </Link>
      </main>
    );
  }

  const text = lang.skills[item.key];

  return (
    <main className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-5xl flex-col items-center justify-center gap-6 p-6 text-center">
      <div className="relative aspect-video w-full max-w-lg overflow-hidden rounded-2xl border border-gray-800">
        <Image
          src={item.image}
          alt=""
          fill
          priority
          sizes="(min-width: 512px) 512px, 100vw"
          className="object-cover"
        />
      </div>

      <h1 className="text-3xl font-bold text-white">{text.title}</h1>

      <p className="flex min-h-[9.75rem] max-w-3xl items-center justify-center leading-relaxed text-gray-400">{text.description}</p>

      <Link
        href="/menu"
        className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-500"
      >
        {lang.getStarted}
        <ArrowRight size={18} />
      </Link>
    </main>
  );
}

export default function IntroducePage() {
  const lang = usePageLang("introduce");

  return (
    <Suspense fallback={<p className="mt-24 text-center text-gray-400">{lang.loading}</p>}>
      <IntroduceContent />
    </Suspense>
  );
}