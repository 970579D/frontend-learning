"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import Modal from "@/app/components/modal/page";
import { useAuth } from "@/app/lib/auth";
import { api, ApiResponse, ExamBooking, ExamSession, isSuccess, SpecialSkillOption } from "@/app/lib/api";
import { messageText, useLanguage, usePageLang } from "@/app/lib/language";
import { formatDateTime } from "@/app/lib/utils";

const inputClass =
  "rounded border border-gray-700 bg-gray-800 p-2 text-gray-100 outline-none focus:border-blue-500";
const statusCls = {
  open: "bg-emerald-900/60 text-emerald-300",
  closed: "bg-gray-800 text-gray-300",
  finished: "bg-blue-900/60 text-blue-300",
} as const;

const STATUSES: ExamSession["status"][] = ["open", "closed", "finished"];

const isExpired = (s: ExamSession) => new Date(s.exam_time).getTime() < Date.now();

const optionLabel = (iso: string, coaches: string[]) => `${formatDateTime(iso)} (${coaches.join(", ")})`;

type Notice = { type: "success" | "error"; message: string; code?: string | null } | null;

export default function AdminSpecialExamPage() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const lang = usePageLang("admin");
  const messages = usePageLang("messages");
  const { lang: current } = useLanguage();
  const show = (en: string, th: string | null) => (current === "th" && th ? th : en);
  const [sessions, setSessions] = useState<ExamSession[]>([]);
  const [options, setOptions] = useState<SpecialSkillOption[]>([]);
  const [form, setForm] = useState({ skill: "", exam_time: "", total_score: "100", pass_percent: "50" });
  const [openUuids, setOpenUuids] = useState<string[]>([]);
  const [bookings, setBookings] = useState<Record<string, ExamBooking[]>>({});
  const [notice, setNotice] = useState<Notice>(null);

  useEffect(() => {
    if (!ready) return;
    if (!user || user.role !== "admin") {
      router.replace("/admin_login");
      return;
    }
    Promise.all([api.exam_sessions("special"), api.exam_special_options()]).then(([s, o]) => {
      if (isSuccess(s)) setSessions(s.data ?? []);
      if (isSuccess(o)) setOptions(o.data ?? []);
    });
  }, [ready, user, router]);

  const showError = (res: ApiResponse<unknown>) =>
    setNotice({ type: "error", message: res.message, code: res.code });

  async function refreshSessions() {
    const res = await api.exam_sessions("special");
    if (isSuccess(res)) setSessions(res.data ?? []);
  }

  async function loadBookings(uuid: string) {
    const res = await api.exam_session_bookings(uuid);
    setBookings((prev) => ({ ...prev, [uuid]: isSuccess(res) ? res.data ?? [] : [] }));
  }

  async function createSession(e: FormEvent) {
    e.preventDefault();
    const res = await api.exam_special_create({
      skill: form.skill,
      exam_time: form.exam_time,
      total_score: Number(form.total_score),
      pass_percent: Number(form.pass_percent),
    });
    if (!isSuccess(res)) return showError(res);

    setNotice({ type: "success", message: res.message, code: res.code });
    setForm({ ...form, exam_time: "" });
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

  const times = options.find((o) => o.skill === form.skill)?.times ?? [];

  return (
    <div className="mx-auto mt-10 w-full max-w-4xl px-4 pb-16">
      <h1 className="mb-6 text-2xl font-semibold text-white">{lang.exam.specialTitle}</h1>

      {options.length === 0 ? (
        <p className="mb-8 rounded-2xl border border-gray-800 bg-gray-900 p-6 text-center text-sm text-gray-400">
          {lang.exam.noOptions}
        </p>
      ) : (
        <form
          onSubmit={createSession}
          className="mb-8 flex flex-col gap-3 rounded-2xl border border-red-900/60 bg-red-950/30 p-5 sm:flex-row sm:flex-wrap sm:items-end"
        >
          <label className="flex min-w-48 flex-1 flex-col gap-1 text-sm text-gray-400">
            {lang.skill}
            <select
              className={inputClass}
              value={form.skill}
              onChange={(e) => setForm({ ...form, skill: e.target.value, exam_time: "" })}
              required
            >
              <option value="">{lang.chooseSkill}</option>
              {options.map((o) => (
                <option key={o.skill} value={o.skill}>
                  {show(o.skill, o.skill_th)}
                </option>
              ))}
            </select>
          </label>

          <label className="flex min-w-64 flex-1 flex-col gap-1 text-sm text-gray-400">
            {lang.exam.dateTime}
            <select
              className={inputClass}
              value={form.exam_time}
              onChange={(e) => setForm({ ...form, exam_time: e.target.value })}
              disabled={!form.skill}
              required
            >
              <option value="">{form.skill ? lang.exam.chooseTime : lang.exam.chooseSkillFirst}</option>
              {times.map((t) => (
                <option key={t.exam_time} value={t.exam_time}>
                  {optionLabel(t.exam_time, t.coaches)}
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
      )}

      {sessions.length === 0 ? (
        <p className="rounded-2xl border border-gray-800 bg-gray-900 p-8 text-center text-gray-400">
          {lang.exam.specialEmpty}
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {sessions.map((s) => {
            const isOpen = openUuids.includes(s.uuid);
            const list = bookings[s.uuid] ?? [];

            return (
              <div key={s.uuid} className="rounded-2xl border border-red-900/60 bg-red-950/30 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-white">{show(s.skill, s.skill_th)}</h2>
                    <p className="text-sm text-red-100/80">{formatDateTime(s.exam_time)}</p>
                    <p className="text-xs text-red-200/60">
                      {lang.exam.scoreInfo(s.total_score, s.pass_percent, s.pass_score)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {isExpired(s) && (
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
                  className="mt-3 flex items-center gap-1 text-sm text-red-100/80 hover:text-white"
                >
                  <ChevronDown size={14} className={isOpen ? "rotate-180" : ""} />
                  {lang.exam.bookings(s.booking_count)}
                  <span className="text-red-200/60">
                    ({lang.exam.attendedCount(s.attended_count)}, {lang.exam.assessedCount(s.assessed_count)})
                  </span>
                </button>

                {isOpen && (
                  <ul className="mt-3 divide-y divide-red-500/20 text-sm">
                    {list.length === 0 && <li className="py-2 text-red-100/60">{lang.exam.noBookings}</li>}

                    {list.map((b, index) => (
                      <li key={b.uuid} className="flex flex-wrap items-center justify-between gap-3 py-3">
                        <div className="flex items-center gap-2">
                          <span className="w-6 text-right text-red-100/60">{index + 1}.</span>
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
          })}
        </div>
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