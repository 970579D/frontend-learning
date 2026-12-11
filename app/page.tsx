"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useAuth, homeOf } from "@/app/lib/auth";
import { SKILLS } from "@/app/lib/introduce";
import { usePageLang } from "@/app/lib/language";

const imagePath = { src: "/images/0.jpg", alt: "Learning App" };

const items = Object.values(SKILLS);

export default function HomePage() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const lang = usePageLang("home");
  const skillText = usePageLang("introduce").skills;

  useEffect(() => {
    if (ready && user) router.replace(homeOf(user.role));
  }, [ready, user, router]);

  if (!ready || user) {
    return <p className="mt-24 text-center text-gray-400">{lang.loading}</p>;
  }

  return (
    <main>
      <section className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-5xl flex-col items-center justify-center gap-8 p-6 text-center">
        <div className="relative mx-auto aspect-[21/9] w-full max-w-3xl overflow-hidden rounded-2xl border border-gray-800">
          <Image
            src={imagePath.src}
            alt={imagePath.alt}
            fill
            priority
            sizes="(min-width: 768px) 768px, 100vw"
            quality={75}
            className="object-cover"
          />
        </div>

        <h1 className="text-4xl font-bold text-white">{lang.welcome}</h1>

        <p className="flex min-h-[80px] max-w-3xl items-center justify-center leading-relaxed text-gray-400">{lang.description}</p>

        <Link
          href="/menu"
          className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-500"
        >
          {lang.getStarted}
          <ArrowRight size={18} />
        </Link>
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-16 pt-8">
        <div className="grid w-full grid-cols-3 gap-3">
          {items.map((item) => {
            const title = skillText[item.key].title;
            return (
              <Link
                key={item.key}
                href={`/introduce?skill=${item.key}`}
                aria-label={`${lang.learnAbout} ${title}`}
                className="group relative block aspect-video overflow-hidden rounded-2xl border border-gray-800"
              >
                <Image
                  src={item.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 320px, 33vw"
                  className="object-cover transition duration-300 group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 text-left text-xs font-medium text-white">
                  {title}
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}