"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import Modal from "@/app/components/modal/page";
import { useAuth } from "@/app/lib/auth";
import { api, ExamBooking, ExamSession, isSuccess } from "@/app/lib/api";
import { messageText, useLanguage, usePageLang } from "@/app/lib/language";
import { formatDateTime } from "@/app/lib/utils";

type Notice = { type: "success" | "error"; message: string; code?: string | null } | null;

async function fetchAll(username: string) {
  const [o, m] = await Promise.all([api.exam_open(username), api.exam_my_bookings(username)]);
  return { o, m };
}

const normalCard =
  "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-800 bg-gray-900 p-4";
const specialCard =
  "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-900/60 bg-red-950/30 p-4";

export default function CoachExamPage() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const lang = usePageLang("coach");
  const messages = usePageLang("messages");
  const { lang: current } = useLanguage();
  const show = (en: string, th: string | null) => (current === "th" && th ? th : en);
  const [open, setOpen] = useState<ExamSession[]>([]);
  const [mine, setMine] = useState<ExamBooking[]>([]);
  const [notice, setNotice] = useState<Notice>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!ready) return;
    if (!user || user.role !== "coach") {
      router.replace("/coach_login");
      return;
    }

    let cancelled = false;

    fetchAll(user.username).then(({ o, m }) => {
      if (cancelled) return;
      if (isSuccess(o)) setOpen(o.data ?? []);
      else setNotice({ type: "error", message: o.message, code: o.code });
      if (isSuccess(m)) setMine(m.data ?? []);
      else setNotice({ type: "error", message: m.message, code: m.code });
    });

    const onFocus = () => setTick((t) => t + 1);
    window.addEventListener("focus", onFocus);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", onFocus);
    };
  }, [ready, user, router, tick]);

  async function book(sessionUuid: string) {
    if (!user) return;
    const res = await api.exam_book(user.username, sessionUuid);
    setNotice({ type: isSuccess(res) ? "success" : "error", message: res.message, code: res.code });
    if (isSuccess(res)) setTick((t) => t + 1);
  }

  async function checkIn(bookingUuid: string) {
    if (!user) return;
    const res = await api.exam_check_in(user.username, bookingUuid);
    setNotice({ type: isSuccess(res) ? "success" : "error", message: res.message, code: res.code });
    if (isSuccess(res)) setTick((t) => t + 1);
  }

  if (!ready || !user || user.role !== "coach") {
    return <p className="mt-24 text-center text-gray-400">{lang.loading}</p>;
  }

  const normalSessions = open.filter((s) => s.session_type !== "special");
  const specialSessions = open.filter((s) => s.session_type === "special");

  function renderOpen(s: ExamSession) {
    return (
      <li key={s.uuid} className={s.session_type === "special" ? specialCard : normalCard}>
        <div>
          <p className="font-semibold text-white">{show(s.skill, s.skill_th)}</p>
          <p className="text-sm text-gray-400">{formatDateTime(s.exam_time)}</p>
          <p className="text-xs text-gray-500">{lang.scoreInfo(s.total_score, s.pass_percent, s.pass_score)}</p>
        </div>

        {s.passed ? (
          <span className="rounded-full bg-emerald-900/60 px-3 py-1 text-xs text-emerald-300">{lang.passed}</span>
        ) : (
          <button
            type="button"
            disabled={s.booked}
            onClick={() => book(s.uuid)}
            className="rounded bg-emerald-600 px-4 py-1.5 text-sm text-white hover:bg-emerald-500 disabled:opacity-40"
          >
            {s.booked ? lang.booked : lang.exam.book}
          </button>
        )}
      </li>
    );
  }

  return (
    <div className="mx-auto mt-10 w-full max-w-3xl px-4 pb-16">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-white">{lang.exam.title}</h1>
        <button
          type="button"
          onClick={() => setTick((t) => t + 1)}
          className="flex items-center gap-1 rounded border border-gray-700 px-3 py-1.5 text-sm text-gray-300 hover:bg-gray-800"
        >
          <RefreshCw size={14} />
          {lang.refresh}
        </button>
      </div>

      <h2 className="mb-3 text-sm text-gray-400">{lang.exam.myBookings}</h2>
      {mine.length === 0 ? (
        <p className="mb-8 rounded-2xl border border-gray-800 bg-gray-900 p-6 text-center text-gray-500">
          {lang.exam.noBookings}
        </p>
      ) : (
        <ul className="mb-8 flex flex-col gap-3">
          {mine.map((b) => (
            <li key={b.uuid} className={b.session_type === "special" ? specialCard : normalCard}>
              <div>
                <p className="font-semibold text-white">{show(b.skill, b.skill_th)}</p>
                <p className="text-sm text-gray-400">{formatDateTime(b.exam_time)}</p>
              </div>

              {b.assessed ? (
                <span className="rounded-full bg-blue-900/60 px-3 py-1 text-xs text-blue-300">
                  {lang.exam.finished}
                </span>
              ) : b.verified ? (
                <span className="rounded-full bg-emerald-900/60 px-3 py-1 text-xs text-emerald-300">
                  {lang.exam.waitingResult}
                </span>
              ) : b.checked_in ? (
                <span className="rounded-full bg-amber-900/50 px-3 py-1 text-xs text-amber-300">
                  {lang.exam.waitingAdmin}
                </span>
              ) : b.session_status === "finished" ? (
                <span className="rounded-full bg-gray-800 px-3 py-1 text-xs text-gray-400">{lang.exam.sessionEnded}</span>
              ) : (
                <button
                  type="button"
                  onClick={() => checkIn(b.uuid)}
                  className="rounded bg-blue-600 px-4 py-1.5 text-sm text-white hover:bg-blue-500"
                >
                  {lang.exam.checkIn}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <h2 className="mb-3 text-sm text-gray-400">{lang.exam.openSessions}</h2>
      {normalSessions.length === 0 ? (
        <p className="mb-8 rounded-2xl border border-gray-800 bg-gray-900 p-6 text-center text-gray-500">
          {lang.exam.noOpen}
        </p>
      ) : (
        <ul className="mb-8 flex flex-col gap-3">{normalSessions.map(renderOpen)}</ul>
      )}

      <h2 className="mb-3 text-sm text-red-300">{lang.exam.specialSessions}</h2>
      {specialSessions.length === 0 ? (
        <p className="rounded-2xl border border-red-900/60 bg-red-950/30 p-6 text-center text-gray-500">
          {lang.exam.noSpecial}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">{specialSessions.map(renderOpen)}</ul>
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