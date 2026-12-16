"use client";

import { useState } from "react";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import type { AssessmentData, AttemptData } from "@/app/lib/api";
import { useLanguage, usePageLang } from "@/app/lib/language";
import { formatDateTime } from "@/app/lib/utils";

const badge = {
  pass: { cls: "bg-emerald-900/60 text-emerald-300 ring-1 ring-emerald-500/50", Icon: CheckCircle2 },
  fail: { cls: "bg-red-900/50 text-red-300 ring-1 ring-red-500/40", Icon: XCircle },
  pending: { cls: "bg-gray-800 text-gray-300", Icon: Clock },
} as const;

type VerificationProps = {
  items: AssessmentData[];
  loading: boolean;
  onSaveCost: (skill: string, cost: number) => Promise<void>;
};

const costInputClass =
  "w-32 rounded border border-gray-700 bg-gray-800 p-2 text-sm text-gray-100 placeholder-gray-500 outline-none focus:border-blue-500";

export default function Verification({ items, loading, onSaveCost }: VerificationProps) {
  const lang = usePageLang("coach");
  const { lang: current } = useLanguage();
  const show = (en: string, th: string | null) => (current === "th" && th ? th : en);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);

  async function saveCost(a: AssessmentData) {
    const value = drafts[a.uuid] ?? (a.cost !== null ? String(a.cost) : "");
    if (value === "") return;
    setSaving(a.uuid);
    await onSaveCost(a.assessment_skill, Number(value));
    setSaving(null);
  }

  if (loading) {
    return <p className="mt-24 text-center text-gray-400">{lang.loading}</p>;
  }

  return (
    <div className="mx-auto mt-12 w-full max-w-3xl px-4">
      <h1 className="mb-6 text-2xl font-semibold text-white">{lang.verification.title}</h1>

      {items.length === 0 ? (
        <p className="rounded-2xl border border-gray-800 bg-gray-900 p-8 text-center text-gray-400">
          {lang.verification.empty}
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {items.map((a) => {
            const status = badge[a.status] ? a.status : "pending";
            const b = badge[status];
            const best = a.attemps.reduce<AttemptData | null>(
              (m, t) => (!m || t.score / t.total_score > m.score / m.total_score ? t : m),
              null,
            );

            return (
              <div
                key={a.uuid}
                className={`rounded-2xl border p-5 ${
                  a.special ? "border-red-900/60 bg-red-950/30" : "border-gray-800 bg-gray-900"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-white">{show(a.assessment_skill, a.assessment_skill_th)}</h2>
                    <p className="text-sm text-gray-400">{show(a.assessment_skill_category, a.assessment_skill_category_th)}</p>
                  </div>
                  <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs ${b.cls}`}>
                    <b.Icon size={14} />
                    {lang.verification.status[status]}
                  </span>
                </div>

                <p className="mt-3 text-xs text-gray-500">
                  {lang.verification.attempts(a.total_attempt)}
                  {best && ` · ${lang.verification.best(best.score, best.total_score)}`}
                </p>

                {a.status === "pass" && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      saveCost(a);
                    }}
                    className={`mt-4 border-t pt-4 ${a.special ? "border-red-500/20" : "border-gray-800"}`}
                  >
                    <label className="text-sm text-gray-400">{lang.verification.cost}</label>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        inputMode="numeric"
                        className={costInputClass}
                        placeholder={lang.verification.costPlaceholder}
                        value={drafts[a.uuid] ?? (a.cost !== null ? String(a.cost) : "")}
                        onChange={(e) => setDrafts({ ...drafts, [a.uuid]: e.target.value.replace(/\D/g, "") })}
                        required
                      />
                      <span className="text-sm text-gray-400">{lang.verification.costUnit}</span>
                      <button
                        type="submit"
                        disabled={saving === a.uuid}
                        className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-500 disabled:opacity-50"
                      >
                        {lang.verification.save}
                      </button>
                    </div>
                    {a.cost === null && <p className="mt-1 text-xs text-gray-500">{lang.verification.costNotSet}</p>}
                  </form>
                )}

                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer text-gray-400 hover:text-gray-200">
                    {lang.verification.history}
                  </summary>

                  {a.attemps.length === 0 ? (
                    <p className="mt-3 text-gray-500">{lang.verification.noAttempts}</p>
                  ) : (
                    <ul className="mt-3 divide-y divide-gray-800">
                      {a.attemps.map((t) => (
                        <li key={t.id} className="flex items-center justify-between py-2">
                          <span className="text-gray-300">
                            {t.round_attempt} · {t.score}/{t.total_score}
                            <span className="ml-2 text-xs text-gray-500">{formatDateTime(t.create_date)}</span>
                          </span>
                          <span className={t.status === "pass" ? "text-emerald-400" : "text-red-400"}>
                            {t.status === "pass" ? lang.verification.pass : lang.verification.fail}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </details>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}