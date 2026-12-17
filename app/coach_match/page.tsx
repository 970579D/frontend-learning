"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, Star, UserRound } from "lucide-react";
import Modal from "@/app/components/modal/page";
import PhoneButton from "@/app/components/phone_button/page";
import { useAuth } from "@/app/lib/auth";
import { RequirementKey, useRequirementText } from "@/app/lib/requirement";
import { roleTheme } from "@/app/lib/theme";
import { api, imageUrl, isSuccess, MatchRequest } from "@/app/lib/api";
import { messageText, useLanguage, usePageLang } from "@/app/lib/language";
import { formatDateTime } from "@/app/lib/utils";

type Notice = { type: "success" | "error"; message: string; code?: string | null } | null;

type LearnerView = Pick<MatchRequest, "viewed" | "phone" | "review_score" | "review_description">;

const SCORES = [1, 2, 3, 4, 5];
const MAX_REVIEW = 1000;

const FIELDS: RequirementKey[] = [
  "level",
  "learning_for",
  "day",
  "time",
  "priority",
  "learning_mode",
  "place_to_learn",
  "province",
];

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
  request,
  onClose,
  onSubmit,
}: {
  request: MatchRequest;
  onClose: () => void;
  onSubmit: (score: number, description: string) => Promise<boolean>;
}) {
  const lang = usePageLang("coach").match;
  const [score, setScore] = useState(request.review_score ?? 0);
  const [description, setDescription] = useState(request.review_description ?? "");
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
          {lang.reviewTitle(`${request.learner.firstname} ${request.learner.lastname}`)}
        </h2>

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

export default function CoachMatchPage() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const lang = usePageLang("coach");
  const messages = usePageLang("messages");
  const { lang: current } = useLanguage();
  const show = (en: string, th: string | null) => (current === "th" && th ? th : en);
  const { labelOf } = useRequirementText();
  const [items, setItems] = useState<MatchRequest[]>([]);
  const [notice, setNotice] = useState<Notice>(null);
  const [tick, setTick] = useState(0);
  const [views, setViews] = useState<Record<string, Partial<LearnerView>>>({});
  const [reviewing, setReviewing] = useState<MatchRequest | null>(null);

  useEffect(() => {
    if (!ready) return;
    if (!user || user.role !== "coach") {
      router.replace("/coach_login");
      return;
    }

    let cancelled = false;

    api.request_match(user.username).then((res) => {
      if (cancelled) return;
      if (isSuccess(res)) {
        setItems(res.data ?? []);
        setViews({});
      } else setNotice({ type: "error", message: res.message, code: res.code });
    });

    const onFocus = () => setTick((t) => t + 1);
    window.addEventListener("focus", onFocus);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", onFocus);
    };
  }, [ready, user, router, tick]);

  if (!ready || !user || user.role !== "coach") {
    return <p className="mt-24 text-center text-gray-400">{lang.loading}</p>;
  }

  const username = user.username;
  const withView = (r: MatchRequest): MatchRequest => ({ ...r, ...views[r.learner.username] });

  function handleViewed(learnerUsername: string, phone: string | null) {
    setViews((v) => ({ ...v, [learnerUsername]: { ...v[learnerUsername], viewed: true, phone } }));
  }

  async function handleReview(learnerUsername: string, score: number, description: string) {
    const res = await api.review_learner(username, learnerUsername, score, description);
    if (isSuccess(res)) {
      setViews((v) => ({
        ...v,
        [learnerUsername]: {
          ...v[learnerUsername],
          review_score: res.data?.learner_score ?? score,
          review_description: res.data?.description ?? null,
        },
      }));
      setNotice({ type: "success", message: res.message, code: res.code });
      return true;
    }
    setNotice({ type: "error", message: res.message, code: res.code });
    return false;
  }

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
          {lang.match.empty}
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {items.map((item) => {
            const r = withView(item);
            const photo = imageUrl(r.learner.image_path);

            return (
              <li key={r.uuid} className="rounded-2xl border border-gray-800 bg-gray-900 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full text-white ${roleTheme.learner.solid}`}
                    >
                      {photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={photo} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <UserRound size={20} />
                      )}
                    </span>
                    <div>
                      <p className="font-semibold text-white">
                        {r.learner.firstname} {r.learner.lastname}
                      </p>
                      <p className="text-xs text-gray-500">{lang.match.requested(formatDateTime(r.create_date))}</p>
                    </div>
                  </div>

                  <span className="rounded-full bg-blue-900/50 px-3 py-1 text-xs text-blue-300">{show(r.skill, r.skill_th)}</span>
                </div>

                {r.description && <p className="mt-3 text-sm text-gray-300">{r.description}</p>}

                {r.requirement ? (
                  <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
                    {FIELDS.map((key) => (
                      <div key={key}>
                        <dt className="text-xs text-gray-500">{lang.match.fields[key]}</dt>
                        <dd className="text-gray-100">{labelOf(key, r.requirement![key])}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="mt-4 text-xs text-gray-600">{lang.match.noRequirement}</p>
                )}

                {r.review_score !== null && (
                  <div className="mt-4 text-sm">
                    <p className="flex items-center gap-2 text-xs text-gray-500">
                      {lang.match.yourReview}
                      <Stars score={r.review_score} size={12} />
                    </p>
                    {r.review_description && <p className="mt-1 text-gray-300">{r.review_description}</p>}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-start justify-end gap-2">
                  {r.viewed && (
                    <button
                      type="button"
                      onClick={() => setReviewing(r)}
                      className="inline-flex items-center gap-1.5 rounded border border-amber-500/60 px-4 py-1.5 text-sm text-amber-300 hover:bg-amber-500/10"
                    >
                      <Star size={14} />
                      {r.review_score !== null ? lang.match.editReview : lang.match.review}
                    </button>
                  )}
                  <PhoneButton
                    key={`${r.uuid}-${r.viewed}`}
                    load={() => api.request_learner_phone(username, r.uuid)}
                    initialShown={r.viewed}
                    initialPhone={r.phone}
                    onShown={(phone) => handleViewed(r.learner.username, phone)}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {reviewing && (
        <ReviewModal
          request={reviewing}
          onClose={() => setReviewing(null)}
          onSubmit={(score, description) => handleReview(reviewing.learner.username, score, description)}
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