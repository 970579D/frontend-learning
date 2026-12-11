"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarCheck, RefreshCw } from "lucide-react";
import InterestModal from "@/app/components/interest/page";
import Modal from "@/app/components/modal/page";
import { useAuth } from "@/app/lib/auth";
import { roleTheme } from "@/app/lib/theme";
import { messageText, useLanguage, usePageLang } from "@/app/lib/language";
import { formatDate, formatDateTime, formatDayString } from "@/app/lib/utils";
import { api, CoachSpecial, isSuccess } from "@/app/lib/api";

type Notice = { type: "success" | "error"; message: string; code?: string | null } | null;

export default function CoachSpecialSkillPage() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const lang = usePageLang("coach");
  const messages = usePageLang("messages");
  const { lang: current } = useLanguage();
  const show = (en: string, th: string | null) => (current === "th" && th ? th : en);
  const [items, setItems] = useState<CoachSpecial[]>([]);
  const [target, setTarget] = useState<CoachSpecial | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [tick, setTick] = useState(0);
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (!ready) return;
    if (!user || user.role !== "coach") {
      router.replace("/coach_login");
      return;
    }

    let cancelled = false;

    api.special_coach(user.username).then((res) => {
      if (cancelled) return;
      if (isSuccess(res)) setItems(res.data ?? []);
      else setNotice({ type: "error", message: res.message, code: res.code });
    });

    const onFocus = () => setTick((t) => t + 1);
    window.addEventListener("focus", onFocus);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", onFocus);
    };
  }, [ready, user, router, tick]);

  useEffect(() => {
    const update = () => setNow(Date.now());
    const first = setTimeout(update, 0);
    const timer = setInterval(update, 60_000);

    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, []);

  async function saveInterest(data: { date: string; time: string }) {
    if (!user || !target) return;

    setSaving(true);
    const res = await api.special_interest({
      username: user.username,
      request_uuid: target.uuid,
      ...data,
    });
    setSaving(false);

    if (isSuccess(res)) setTarget(null);
    setNotice({ type: isSuccess(res) ? "success" : "error", message: res.message, code: res.code });
    if (isSuccess(res)) setTick((t) => t + 1);
  }

  async function book(sessionUuid: string) {
    if (!user) return;
    const res = await api.exam_book(user.username, sessionUuid);
    setNotice({ type: isSuccess(res) ? "success" : "error", message: res.message, code: res.code });
    if (isSuccess(res)) setTick((t) => t + 1);
  }

  if (!ready || !user || user.role !== "coach") {
    return <p className="mt-24 text-center text-gray-400">{lang.loading}</p>;
  }

  return (
    <div className="mx-auto mt-10 w-full max-w-3xl px-4 pb-16">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">{lang.special.title}</h1>
          <p className="mt-1 text-sm text-gray-400">{lang.special.subtitle}</p>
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
        <p className="rounded-2xl border border-red-900/60 bg-red-950/30 p-8 text-center text-gray-400">
          {lang.special.empty}
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {items.map((r) => {
            const exams = r.exams.filter((x) => new Date(x.exam_time).getTime() > now);

            return (
              <li key={r.uuid} className="rounded-2xl border border-red-900/60 bg-red-950/30 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-white">{show(r.skill_name, r.skill_name_th)}</h2>
                    <p className="text-sm text-gray-400">{lang.category}: {show(r.category, r.category_th)}</p>
                  </div>
                  <span className="rounded-full bg-blue-900/50 px-3 py-1 text-xs text-blue-300">
                    {lang.special.finding}
                  </span>
                </div>

                {r.description && <p className="mt-3 text-sm text-gray-300">{r.description}</p>}

                <p className="mt-3 text-xs text-gray-500">
                  {lang.special.requested(formatDate(r.create_date), r.interest_count)}
                </p>

                <div className="mt-4 border-t border-red-500/20 pt-4">
                  <p className="text-xs text-gray-500">{lang.special.scheduled}</p>

                  {exams.length === 0 ? (
                    <p className="mt-2 text-sm text-gray-600">{lang.special.noScheduled}</p>
                  ) : (
                    <ul className="mt-2 flex flex-col gap-2">
                      {exams.map((x) => (
                        <li
                          key={x.uuid}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-gray-800/50 p-3"
                        >
                          <div>
                            <p className="text-sm text-gray-100">{formatDateTime(x.exam_time)}</p>
                            <p className="text-xs text-gray-500">
                              {lang.scoreInfo(x.total_score, x.pass_percent, x.pass_score)}
                            </p>
                          </div>

                          {x.passed ? (
                            <span className="rounded-full bg-emerald-900/60 px-3 py-1 text-xs text-emerald-300">
                              {lang.passed}
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={x.booked}
                              onClick={() => book(x.uuid)}
                              className="rounded bg-emerald-600 px-4 py-1.5 text-sm text-white hover:bg-emerald-500 disabled:opacity-40"
                            >
                              {x.booked ? lang.booked : lang.special.joinExam}
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-4 flex justify-end">
                  {r.interested ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-900/60 px-4 py-1.5 text-sm text-emerald-300">
                      <CalendarCheck size={14} />
                      {lang.special.interested(formatDayString(r.interest_date), r.interest_time ?? "")}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setTarget(r)}
                      className={`inline-flex items-center gap-1.5 rounded px-4 py-1.5 text-sm font-medium text-white transition hover:brightness-110 ${roleTheme.coach.solid}`}
                    >
                      <CalendarCheck size={14} />
                      {lang.special.interestButton}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {target && (
        <InterestModal
          key={target.uuid}
          skill={show(target.skill_name, target.skill_name_th)}
          loading={saving}
          onSubmit={saveInterest}
          onCancel={() => setTarget(null)}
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