"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/lib/auth";
import { api, isSuccess, type ExamStat, type RequestStat } from "@/app/lib/api";
import { useLanguage, usePageLang } from "@/app/lib/language";
import { roleTheme } from "@/app/lib/theme";

const DONUT_RADIUS = 40;
const DONUT_LENGTH = 2 * Math.PI * DONUT_RADIUS;

export default function AdminPage() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const lang = usePageLang("admin");
  const { lang: current } = useLanguage();
  const show = (en: string, th: string | null) => (current === "th" && th ? th : en);

  const [requestStats, setRequestStats] = useState<RequestStat[]>([]);
  const [examStats, setExamStats] = useState<ExamStat[]>([]);

  useEffect(() => {
    if (ready && (!user || user.role !== "admin")) router.replace("/admin_login");
  }, [ready, user, router]);

  useEffect(() => {
    if (!ready || !user || user.role !== "admin") return;
    Promise.all([api.request_stats(), api.exam_stats()]).then(([r, e]) => {
      if (isSuccess(r)) setRequestStats(r.data ?? []);
      if (isSuccess(e)) setExamStats(e.data ?? []);
    });
  }, [ready, user]);

  if (!ready || !user || user.role !== "admin") {
    return <p className="mt-24 text-center text-gray-400">{lang.loading}</p>;
  }

  const maxRequest = Math.max(1, ...requestStats.map((s) => s.total));

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-6 text-3xl font-semibold text-white">{lang.welcome}</h1>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-gray-800 bg-gray-900 p-5">
          <h2 className="text-lg font-semibold text-white">{lang.dashboard.requestTitle}</h2>
          <p className="mb-4 text-xs text-gray-500">{lang.dashboard.top}</p>
          {requestStats.length === 0 ? (
            <p className="text-sm text-gray-500">{lang.dashboard.empty}</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {requestStats.map((s) => (
                <li key={s.skill}>
                  <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                    <span className="truncate text-gray-200">{show(s.skill, s.skill_th)}</span>
                    <span className="shrink-0 text-gray-400">{lang.dashboard.requests(s.total)}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-gray-800">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${roleTheme.learner.gradient}`}
                      style={{ width: `${(s.total / maxRequest) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-gray-800 bg-gray-900 p-5">
          <h2 className="text-lg font-semibold text-white">{lang.dashboard.examTitle}</h2>
          <p className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
            <span>{lang.dashboard.top}</span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> {lang.passed}
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-gray-600" /> {lang.notPassed}
            </span>
          </p>
          {examStats.length === 0 ? (
            <p className="text-sm text-gray-500">{lang.dashboard.empty}</p>
          ) : (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3">
              {examStats.map((s) => (
                <li key={s.skill} className="flex flex-col items-center text-center">
                  <div className="relative h-24 w-24">
                    <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                      <circle cx="50" cy="50" r={DONUT_RADIUS} fill="none" strokeWidth="12" className="stroke-gray-600" />
                      {s.passed > 0 && (
                        <circle
                          cx="50"
                          cy="50"
                          r={DONUT_RADIUS}
                          fill="none"
                          strokeWidth="12"
                          className="stroke-emerald-500"
                          strokeDasharray={`${(s.pass_percent / 100) * DONUT_LENGTH} ${DONUT_LENGTH}`}
                        />
                      )}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-lg font-semibold text-white">{s.pass_percent}%</span>
                      <span className="text-[10px] text-gray-400">{lang.passed}</span>
                    </div>
                  </div>
                  <p className="mt-2 w-full truncate text-sm text-gray-200">{show(s.skill, s.skill_th)}</p>
                  <p className="text-xs text-gray-400">{lang.dashboard.attempts(s.total)}</p>
                  <p className="text-xs text-gray-500">
                    {lang.dashboard.passCount(s.passed, s.pass_percent)}
                  </p>
                  <p className="text-xs text-gray-500">
                    {lang.dashboard.failCount(s.failed, Math.round((100 - s.pass_percent) * 10) / 10)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}