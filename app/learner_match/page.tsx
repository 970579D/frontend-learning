"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RefreshCw, UserRound } from "lucide-react";
import Modal from "@/app/components/modal/page";
import PhoneButton from "@/app/components/phone_button/page";
import { useAuth } from "@/app/lib/auth";
import { useRequirementText } from "@/app/lib/requirement";
import { roleTheme } from "@/app/lib/theme";
import { api, imageUrl, isSuccess, LearnerMatch, MatchCoach } from "@/app/lib/api";
import { useLanguage, usePageLang } from "@/app/lib/language";
import { formatDateTime } from "@/app/lib/utils";

type Notice = { type: "success" | "error"; message: string } | null;

function CoachCard({ coach, rank, learner }: { coach: MatchCoach; rank: number; learner: string }) {
  const lang = usePageLang("learner").match;
  const { labelOf } = useRequirementText();
  const photo = imageUrl(coach.image_path);
  const hasDetail = coach.about_coach !== null;

  return (
    <li className="py-5">
      <div className="flex items-start gap-3">
        <span className="w-6 pt-3 text-right text-sm text-gray-500">{rank}.</span>

        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full text-white ${roleTheme.coach.solid}`}
        >
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt="" className="h-full w-full object-cover" />
          ) : (
            <UserRound size={20} />
          )}
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-white">
            {coach.firstname} {coach.lastname}
          </p>
          {coach.about_coach && <p className="mt-1 text-sm text-gray-500">{coach.about_coach}</p>}
        </div>
      </div>

      {hasDetail ? (
        <div className="mt-3 pl-9">
          {coach.course_description && (
            <div>
              <p className="text-xs text-gray-500">{lang.course}</p>
              <p className="text-sm text-gray-300">{coach.course_description}</p>
            </div>
          )}

          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-gray-500">{lang.cost}</dt>
              <dd className="text-gray-300">
                {coach.cost !== null ? lang.costValue(coach.cost.toLocaleString()) : "-"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500">{lang.place}</dt>
              <dd className="text-gray-300">
                {coach.place_to_coach ? labelOf("place_to_learn", coach.place_to_coach) : "-"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500">{lang.mode}</dt>
              <dd className="text-gray-300">
                {coach.coaching_mode ? labelOf("learning_mode", coach.coaching_mode) : "-"}
              </dd>
            </div>
          </dl>
        </div>
      ) : (
        <p className="mt-3 pl-9 text-xs text-gray-600">{lang.noDetail}</p>
      )}

      <div className="mt-4 flex justify-end">
        <PhoneButton load={() => api.request_coach_phone(learner, coach.username)} />
      </div>
    </li>
  );
}

export default function LearnerMatchPage() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const lang = usePageLang("learner");
  const { lang: current } = useLanguage();
  const [items, setItems] = useState<LearnerMatch[]>([]);
  const [notice, setNotice] = useState<Notice>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!ready) return;
    if (!user || user.role !== "learner") {
      router.replace("/learner_login");
      return;
    }

    let cancelled = false;

    api.request_match_learner(user.username).then((res) => {
      if (cancelled) return;
      if (isSuccess(res)) setItems(res.data ?? []);
      else setNotice({ type: "error", message: res.message });
    });

    const onFocus = () => setTick((t) => t + 1);
    window.addEventListener("focus", onFocus);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", onFocus);
    };
  }, [ready, user, router, tick]);

  if (!ready || !user || user.role !== "learner") {
    return <p className="mt-24 text-center text-gray-400">{lang.loading}</p>;
  }

  const username = user.username;

  return (
    <div className="mx-auto mt-10 w-full max-w-3xl px-4 pb-16">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">{lang.match.title}</h1>
          <p className="mt-1 text-sm text-gray-400">{lang.match.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setTick((t) => t + 1)}
          className="flex items-center gap-1 rounded border border-gray-700 px-3 py-1.5 text-sm text-gray-300 hover:bg-gray-800"
        >
          <RefreshCw size={14} />
          {lang.refresh}
        </button>
      </div>

      {items.length === 0 ? (
        <p className="rounded-2xl border border-gray-800 bg-gray-900 p-8 text-center text-gray-400">
          {lang.match.empty}{" "}
          <Link href="/learner_skill" className="text-blue-400 hover:underline">
            {lang.match.chooseSkill}
          </Link>
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {items.map((r) => (
            <section
              key={r.uuid}
              className={`rounded-2xl border p-5 ${
                r.special ? "border-red-900/60 bg-red-950/30" : "border-gray-800 bg-gray-900"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-white">{current === "th" && r.skill_th ? r.skill_th : r.skill}</h2>
                <span className="text-xs text-gray-500">
                  {lang.match.requested(formatDateTime(r.create_date), r.special)}
                </span>
              </div>

              {r.description && <p className="mt-2 text-sm text-gray-400">{lang.match.learningFor(r.description)}</p>}

              {r.coaches.length === 0 ? (
                <p className="py-6 text-center text-sm text-gray-500">
                  {lang.match.noCoach}
                </p>
              ) : (
                <ul className={`mt-2 divide-y ${r.special ? "divide-red-900/40" : "divide-gray-800"}`}>
                  {r.coaches.map((c, i) => (
                    <CoachCard key={c.username} coach={c} rank={i + 1} learner={username} />
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}

      <Modal
        open={!!notice}
        type={notice?.type ?? "error"}
        message={notice?.message ?? ""}
        onClose={() => setNotice(null)}
      />
    </div>
  );
}