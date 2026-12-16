"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, ChevronDown } from "lucide-react";
import Modal from "@/app/components/modal/page";
import { useAuth } from "@/app/lib/auth";
import { api, ApiResponse, ExamBooking, ExamSession, isSuccess, SkillData } from "@/app/lib/api";
import { messageText, useLanguage, usePageLang } from "@/app/lib/language";
import { formatDate, formatDateTime, formatDayString, TIME_SLOTS, todayString } from "@/app/lib/utils";

const inputClass =
  "rounded border border-gray-700 bg-gray-800 p-2 text-gray-100 outline-none focus:border-blue-500";
const statusCls = {
  open: "bg-emerald-900/60 text-emerald-300",
  closed: "bg-gray-800 text-gray-300",
  finished: "bg-blue-900/60 text-blue-300",
} as const;

const STATUSES: ExamSession["status"][] = ["open", "closed", "finished"];

const isExpired = (s: ExamSession) => new Date(s.exam_time).getTime() < Date.now();

type Notice = { type: "success" | "error"; message: string; code?: string | null } | null;

export default function AdminExamPage() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const lang = usePageLang("admin");
  const messages = usePageLang("messages");
  const { lang: current } = useLanguage();
  const [sessions, setSessions] = useState<ExamSession[]>([]);
  const [skills, setSkills] = useState<SkillData[]>([]);
  const skillLabel = (name: string) =>
    current === "th" ? skills.find((s) => s.skill_name === name)?.skill_name_th ?? name : name;
  const [form, setForm] = useState({
    skill: "",
    exam_date: "",
    exam_time: "",
    total_score: "100",
    pass_percent: "50",
  });
  const [openUuids, setOpenUuids] = useState<string[]>([]);
  const [bookings, setBookings] = useState<Record<string, ExamBooking[]>>({});
  const [notice, setNotice] = useState<Notice>(null);

  useEffect(() => {
    if (!ready) return;
    if (!user || user.role !== "admin") {
      router.replace("/admin_login");
      return;
    }
    Promise.all([api.exam_sessions(), api.catalog_skills()]).then(([s, k]) => {
      if (isSuccess(s)) setSessions(s.data ?? []);
      if (isSuccess(k)) setSkills(k.data ?? []);
    });
  }, [ready, user, router]);

  const showError = (res: ApiResponse<unknown>) =>
    setNotice({ type: "error", message: res.message, code: res.code });

  async function refreshSessions() {
    const res = await api.exam_sessions();
    if (isSuccess(res)) setSessions(res.data ?? []);
  }

  async function loadBookings(uuid: string) {
    const res = await api.exam_session_bookings(uuid);
    setBookings((prev) => ({ ...prev, [uuid]: isSuccess(res) ? res.data ?? [] : [] }));
  }

  async function createSession(e: FormEvent) {
    e.preventDefault();
    const res = await api.exam_create_session({
      skill: form.skill,
      exam_time: new Date(`${form.exam_date}T${form.exam_time}`).toISOString(),
      total_score: Number(form.total_score),
      pass_percent: Number(form.pass_percent),
    });
    if (!isSuccess(res)) return showError(res);

    setNotice({ type: "success", message: res.message, code: res.code });
    setForm({ ...form, exam_date: "", exam_time: "" });
    await refreshSessions();
  }

  async function toggle(uuid: string) {
    if (openUuids.includes(uuid)) {
      setOpenUuids((list) => list.filter((u) => u !== uuid));
      return;
    }
    setOpenUuids((list) => [...list, uuid]);
    await loadBookings(uuid);
  }

  async function changeStatus(uuid: string, status: ExamSession["status"]) {
    const res = await api.exam_set_status(uuid, status);
    if (!isSuccess(res)) return showError(res);
    await refreshSessions();
  }

  async function verify(b: ExamBooking) {
    const res = await api.exam_verify(b.uuid, true);
    if (!isSuccess(res)) return showError(res);
    await loadBookings(b.session_uuid);
  }

  if (!ready || !user || user.role !== "admin") {
    return <p className="mt-24 text-center text-gray-400">{lang.loading}</p>;
  }

  const activeSessions = sessions
    .filter((s) => !isExpired(s))
    .sort((a, b) => a.exam_time.localeCompare(b.exam_time));
  const expiredSessions = sessions.filter(isExpired);

  const expiredGroups = Object.entries(
    expiredSessions.reduce<Record<string, ExamSession[]>>((acc, s) => {
      const day = formatDate(s.exam_time);
      (acc[day] ??= []).push(s);
      return acc;
    }, {}),
  );

  function renderSession(s: ExamSession, expired: boolean) {
    const isOpen = openUuids.includes(s.uuid);
    const list = bookings[s.uuid] ?? [];

    return (
      <div
        key={s.uuid}
        className="rounded-2xl border border-gray-800 bg-gray-900 p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">{current === "th" && s.skill_th ? s.skill_th : s.skill}</h2>
            <p className="text-sm text-gray-400">{formatDateTime(s.exam_time)}</p>
            <p className="text-xs text-gray-500">
              {lang.exam.scoreInfo(s.total_score, s.pass_percent, s.pass_score)}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {expired && (
              <span className="rounded-full bg-red-900/60 px-3 py-1 text-xs text-red-300">
                {lang.exam.expiredBadge}
              </span>
            )}
            <span className={`rounded-full px-3 py-1 text-xs ${statusCls[s.status]}`}>
              {lang.exam.status[s.status]}
            </span>
            <select
              value={s.status}
              onChange={(e) => changeStatus(s.uuid, e.target.value as ExamSession["status"])}
              className="rounded border border-gray-700 bg-gray-800 p-1 text-xs text-gray-200"
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {lang.exam.status[status]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={() => toggle(s.uuid)}
          className="mt-3 flex items-center gap-1 text-sm text-gray-400 hover:text-gray-200"
        >
          <ChevronDown size={14} className={isOpen ? "rotate-180" : ""} />
          {lang.exam.bookings(s.booking_count)}
          <span className="text-gray-500">
            ({lang.exam.attendedCount(s.attended_count)}, {lang.exam.assessedCount(s.assessed_count)})
          </span>
        </button>

        {isOpen && (
          <ul className="mt-3 divide-y divide-gray-800 text-sm">
            {list.length === 0 && <li className="py-2 text-gray-500">{lang.exam.noBookings}</li>}

            {list.map((b, index) => (
              <li key={b.uuid} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 text-right text-gray-500">{index + 1}.</span>
                  <span className="text-gray-100">{b.username}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      b.verified
                        ? "bg-emerald-900/60 text-emerald-300"
                        : b.checked_in
                          ? "bg-amber-900/50 text-amber-300"
                          : "bg-gray-800 text-gray-400"
                    }`}
                  >
                    {b.verified ? lang.exam.attended : b.checked_in ? lang.exam.checkedIn : lang.exam.notCheckedIn}
                  </span>
                  {b.assessed && (
                    <span className="rounded-full bg-blue-900/60 px-2 py-0.5 text-xs text-blue-300">
                      {lang.exam.assessed}
                    </span>
                  )}
                </div>

                {b.checked_in && !b.verified && (
                  <button
                    type="button"
                    onClick={() => verify(b)}
                    className="rounded border border-gray-700 px-3 py-1 text-xs text-gray-200 hover:bg-gray-800"
                  >
                    {lang.exam.verify}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto mt-10 w-full max-w-4xl px-4 pb-16">
      <h1 className="mb-6 text-2xl font-semibold text-white">{lang.exam.title}</h1>

      <form
        onSubmit={createSession}
        className="mb-8 flex flex-col gap-3 rounded-2xl border border-gray-800 bg-gray-900 p-5 sm:flex-row sm:flex-wrap sm:items-end"
      >
        <label className="flex min-w-48 flex-1 flex-col gap-1 text-sm text-gray-400">
          {lang.skill}
          <select
            className={inputClass}
            value={form.skill}
            onChange={(e) => setForm({ ...form, skill: e.target.value })}
            required
          >
            <option value="">{lang.chooseSkill}</option>
            {skills.map((s) => (
              <option key={s.id} value={s.skill_name}>
                {skillLabel(s.skill_name)} ({s.category_name})
              </option>
            ))}
          </select>
        </label>

        <label className="flex min-w-40 flex-1 flex-col gap-1 text-sm text-gray-400">
          {lang.exam.examDate}
          <div className="relative">
            <div className={`${inputClass} pointer-events-none flex items-center justify-between`}>
              <span className={form.exam_date ? "text-gray-100" : "text-gray-500"}>
                {form.exam_date ? formatDayString(form.exam_date) : "dd/mm/yyyy"}
              </span>
              <CalendarDays size={16} className="text-gray-400" />
            </div>
            <input
              type="date"
              min={todayString()}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              value={form.exam_date}
              onClick={(e) => e.currentTarget.showPicker?.()}
              onChange={(e) => setForm({ ...form, exam_date: e.target.value })}
              required
            />
          </div>
        </label>

        <label className="flex w-32 flex-col gap-1 text-sm text-gray-400">
          {lang.exam.time}
          <select
            className={inputClass}
            value={form.exam_time}
            onChange={(e) => setForm({ ...form, exam_time: e.target.value })}
            required
          >
            <option value="">{lang.exam.selectTime}</option>
            {TIME_SLOTS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>

        <label className="flex w-32 flex-col gap-1 text-sm text-gray-400">
          {lang.totalScore}
          <input
            type="number"
            min={1}
            max={1000}
            className={inputClass}
            value={form.total_score}
            onChange={(e) => setForm({ ...form, total_score: e.target.value })}
            required
          />
        </label>

        <label className="flex w-32 flex-col gap-1 text-sm text-gray-400">
          {lang.passPercent}
          <input
            type="number"
            min={1}
            max={100}
            className={inputClass}
            value={form.pass_percent}
            onChange={(e) => setForm({ ...form, pass_percent: e.target.value })}
            required
          />
        </label>

        <button className="rounded bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-500">
          {lang.create}
        </button>
      </form>

      {sessions.length === 0 ? (
        <p className="rounded-2xl border border-gray-800 bg-gray-900 p-8 text-center text-gray-400">
          {lang.exam.empty}
        </p>
      ) : (
        <>
          <div className="flex flex-col gap-4">{activeSessions.map((s) => renderSession(s, false))}</div>

          {expiredSessions.length > 0 && (
            <>
              <h2 className="mb-1 mt-8 text-sm font-medium text-gray-300">{lang.exam.expired}</h2>

              {expiredGroups.map(([day, list]) => (
                <div key={day} className="mt-3">
                  <p className="mb-2 text-xs text-gray-500">{day}</p>
                  <div className="flex flex-col gap-4">{list.map((s) => renderSession(s, true))}</div>
                </div>
              ))}
            </>
          )}
        </>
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