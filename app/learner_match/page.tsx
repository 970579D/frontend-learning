"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RefreshCw, Star, UserRound } from "lucide-react";
import Modal from "@/app/components/modal/page";
import PhoneButton from "@/app/components/phone_button/page";
import { useAuth } from "@/app/lib/auth";
import { useRequirementText } from "@/app/lib/requirement";
import { roleTheme } from "@/app/lib/theme";
import { api, imageUrl, isSuccess, LearnerMatch, MatchCoach } from "@/app/lib/api";
import { messageText, useLanguage, usePageLang } from "@/app/lib/language";
import { formatDateTime } from "@/app/lib/utils";

type Notice = { type: "success" | "error"; message: string; code?: string | null } | null;

type CoachView = Pick<MatchCoach, "viewed" | "phone">;
type CoachReview = Pick<MatchCoach, "review_score" | "review_description">;
type Reviewing = { coach: MatchCoach; skill: string } | null;

const SCORES = [1, 2, 3, 4, 5];
const MAX_REVIEW = 1000;

function Stars({ score, size = 14 }: { score: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {SCORES.map((s) => (
        <Star key={s} size={size} className={s <= score ? "fill-amber-400 text-amber-400" : "text-gray-600"} />
      ))}
    </span>
  );
}

function ReviewModal({
  coach,
  skillName,
  onClose,
  onSubmit,
}: {
  coach: MatchCoach;
  skillName: string;
  onClose: () => void;
  onSubmit: (score: number, description: string) => Promise<boolean>;
}) {
  const lang = usePageLang("learner").match;
  const [score, setScore] = useState(coach.review_score ?? 0);
  const [description, setDescription] = useState(coach.review_description ?? "");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (score === 0) return;
    setSaving(true);
    const ok = await onSubmit(score, description);
    setSaving(false);
    if (ok) onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl border border-gray-800 bg-gray-900 p-6 shadow-xl shadow-black/50"
      >
        <h2 className="text-lg font-semibold text-white">
          {lang.reviewTitle(`${coach.firstname} ${coach.lastname}`)}
        </h2>
        <p className="mt-1 text-sm text-gray-400">{skillName}</p>

        <p className="mt-4 text-sm text-gray-400">{lang.reviewScore}</p>
        <div role="radiogroup" aria-label={lang.reviewScore} className="mt-1 flex gap-1">
          {SCORES.map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={score === s}
              aria-label={String(s)}
              onClick={() => setScore(s)}
              className="rounded p-1 hover:bg-gray-800"
            >
              <Star size={28} className={s <= score ? "fill-amber-400 text-amber-400" : "text-gray-600"} />
            </button>
          ))}
        </div>

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={MAX_REVIEW}
          rows={4}
          placeholder={lang.reviewPlaceholder}
          className="mt-4 w-full resize-none rounded-lg border border-gray-700 bg-gray-800 p-3 text-sm text-gray-100 placeholder-gray-500 outline-none focus:border-blue-500"
        />
        <p className="text-right text-xs text-gray-500">
          {description.length}/{MAX_REVIEW}
        </p>

        <div className="mt-4 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded border border-gray-700 p-2 text-sm text-gray-300 hover:bg-gray-800"
          >
            {lang.reviewCancel}
          </button>
          <button
            type="submit"
            disabled={score === 0 || saving}
            className="flex-1 rounded bg-blue-600 p-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50"
          >
            {saving ? "..." : lang.reviewSubmit}
          </button>
        </div>
      </form>
    </div>
  );
}

type CostRange = "all" | "100to300" | "300to500" | "500to800" | "over800";

const COST_RANGES: Record<Exclude<CostRange, "all">, [number, number]> = {
  "100to300": [100, 300],
  "300to500": [300, 500],
  "500to800": [500, 800],
  over800: [800, Infinity],
};

function inRange(cost: number | null, range: CostRange): boolean {
  if (range === "all") return true;
  if (cost === null) return false;
  const [min, max] = COST_RANGES[range];
  return cost >= min && cost <= max;
}

function CoachCard({
  coach,
  rank,
  learner,
  skill,
  onViewed,
  onReview,
}: {
  coach: MatchCoach;
  rank: number;
  learner: string;
  skill: string;
  onViewed: (phone: string | null) => void;
  onReview: () => void;
}) {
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

      {coach.review_score !== null && (
        <div className="mt-3 pl-9 text-sm">
          <p className="flex items-center gap-2 text-xs text-gray-500">
            {lang.yourReview}
            <Stars score={coach.review_score} size={12} />
          </p>
          {coach.review_description && <p className="mt-1 text-gray-300">{coach.review_description}</p>}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-start justify-end gap-2">
        {coach.viewed && (
          <button
            type="button"
            onClick={onReview}
            className="inline-flex items-center gap-1.5 rounded border border-amber-500/60 px-4 py-1.5 text-sm text-amber-300 hover:bg-amber-500/10"
          >
            <Star size={14} />
            {coach.review_score !== null ? lang.editReview : lang.review}
          </button>
        )}
        <PhoneButton
          key={`${coach.username}-${coach.viewed}`}
          load={() => api.request_coach_phone(learner, coach.username, skill)}
          initialShown={coach.viewed}
          initialPhone={coach.phone}
          onShown={onViewed}
        />
      </div>
    </li>
  );
}

export default function LearnerMatchPage() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const lang = usePageLang("learner");
  const messages = usePageLang("messages");
  const { lang: current } = useLanguage();
  const [items, setItems] = useState<LearnerMatch[]>([]);
  const [notice, setNotice] = useState<Notice>(null);
  const [tick, setTick] = useState(0);
  const [costRange, setCostRange] = useState<CostRange>("all");
  const [views, setViews] = useState<Record<string, CoachView>>({});
  const [reviews, setReviews] = useState<Record<string, CoachReview>>({});
  const [reviewing, setReviewing] = useState<Reviewing>(null);

  useEffect(() => {
    if (!ready) return;
    if (!user || user.role !== "learner") {
      router.replace("/learner_login");
      return;
    }

    let cancelled = false;

    api.request_match_learner(user.username).then((res) => {
      if (cancelled) return;
      if (isSuccess(res)) {
        setItems([...(res.data ?? [])].sort((a, b) => Number(a.special) - Number(b.special)));
        setViews({});
        setReviews({});
      } else setNotice({ type: "error", message: res.message, code: res.code });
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
  const reviewKey = (coach: string, skill: string) => `${coach}|${skill}`;
  const withView = (c: MatchCoach, skill: string): MatchCoach => ({
    ...c,
    ...views[c.username],
    ...reviews[reviewKey(c.username, skill)],
  });

  function handleViewed(coachUsername: string, phone: string | null) {
    setViews((v) => ({ ...v, [coachUsername]: { viewed: true, phone } }));
  }

  async function handleReview(coachUsername: string, skill: string, score: number, description: string) {
    const res = await api.review_coach(username, coachUsername, skill, score, description);
    if (isSuccess(res)) {
      setReviews((v) => ({
        ...v,
        [reviewKey(coachUsername, skill)]: {
          review_score: res.data?.coach_score ?? score,
          review_description: res.data?.description ?? null,
        },
      }));
      setNotice({ type: "success", message: res.message, code: res.code });
      return true;
    }
    setNotice({ type: "error", message: res.message, code: res.code });
    return false;
  }
  const hasNormal = items.some((r) => !r.special);
  const costOptions = [
    { value: "all", label: lang.match.costAll },
    { value: "100to300", label: lang.match.cost100to300 },
    { value: "300to500", label: lang.match.cost300to500 },
    { value: "500to800", label: lang.match.cost500to800 },
    { value: "over800", label: lang.match.costOver800 },
  ];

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

      {hasNormal && (
        <div className="mb-4">
          <select
            value={costRange}
            onChange={(e) => setCostRange(e.target.value as CostRange)}
            aria-label={lang.match.costFilter}
            className="rounded border border-gray-700 bg-gray-800 px-2 py-1 text-xs text-gray-200 outline-none focus:border-blue-500"
          >
            {costOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {items.length === 0 ? (
        <p className="rounded-2xl border border-gray-800 bg-gray-900 p-8 text-center text-gray-400">
          {lang.match.empty}{" "}
          <Link href="/learner_skill" className="text-blue-400 hover:underline">
            {lang.match.chooseSkill}
          </Link>
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {items.map((r) => {
            const all = r.coaches.map((c) => withView(c, r.skill));
            const coaches =
              r.special || costRange === "all"
                ? all
                : all
                    .filter((c) => inRange(c.cost, costRange))
                    .sort((a, b) => (a.cost ?? 0) - (b.cost ?? 0));
            return (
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

                {coaches.length === 0 ? (
                  <p className="py-6 text-center text-sm text-gray-500">
                    {r.coaches.length === 0 ? lang.match.noCoach : lang.match.costNoMatch}
                  </p>
                ) : (
                  <ul className={`mt-2 divide-y ${r.special ? "divide-red-900/40" : "divide-gray-800"}`}>
                    {coaches.map((c, i) => (
                      <CoachCard
                        key={c.username}
                        coach={c}
                        rank={i + 1}
                        learner={username}
                        skill={r.skill}
                        onViewed={(phone) => handleViewed(c.username, phone)}
                        onReview={() => setReviewing({ coach: c, skill: r.skill })}
                      />
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}

      {reviewing && (
        <ReviewModal
          coach={reviewing.coach}
          skillName={
            current === "th"
              ? items.find((m) => m.skill === reviewing.skill)?.skill_th ?? reviewing.skill
              : reviewing.skill
          }
          onClose={() => setReviewing(null)}
          onSubmit={(score, description) =>
            handleReview(reviewing.coach.username, reviewing.skill, score, description)
          }
        />
      )}

      <Modal
        open={!!notice}
        type={notice?.type ?? "error"}
        message={notice ? messageText(messages, notice.code, notice.message) : ""}
        onClose={() => setNotice(null)}
      />
    </div>
  );
}