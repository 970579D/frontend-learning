"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import Modal from "@/app/components/modal/page";
import { useAuth } from "@/app/lib/auth";
import { api, ApiResponse, ExamBooking, ExamSession, isSuccess, SpecialSkillOption } from "@/app/lib/api";

const inputClass =
  "rounded border border-gray-700 bg-gray-800 p-2 text-gray-100 outline-none focus:border-blue-500";
const fmt = (iso: string) => new Date(iso).toLocaleString();
const statusCls = {
  open: "bg-emerald-900/60 text-emerald-300",
  closed: "bg-gray-800 text-gray-300",
  finished: "bg-blue-900/60 text-blue-300",
} as const;

const pad = (n: number) => String(n).padStart(2, "0");

const optionLabel = (iso: string, coaches: string[]) => {
  const d = new Date(iso);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())} (${coaches.join(", ")})`;
};

type Notice = { type: "success" | "error"; message: string } | null;

export default function AdminSpecialExamPage() {
  const router = useRouter();
  const { user, ready } = useAuth();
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
    setNotice({ type: "error", message: res.message });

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

    setNotice({ type: "success", message: res.message });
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
    return <p className="mt-24 text-center text-gray-400">Loading...</p>;
  }

  const times = options.find((o) => o.skill === form.skill)?.times ?? [];

  return (
    <div className="mx-auto mt-10 w-full max-w-4xl px-4 pb-16">
      <h1 className="mb-6 text-2xl font-semibold text-white">Special exam sessions</h1>

      {options.length === 0 ? (
        <p className="mb-8 rounded-2xl border border-gray-800 bg-gray-900 p-6 text-center text-sm text-gray-400">
          No special skill has an interested coach yet. Start finding a coach on Requested skill first.
        </p>
      ) : (
        <form
          onSubmit={createSession}
          className="mb-8 flex flex-col gap-3 rounded-2xl border border-gray-800 bg-gray-900 p-5 sm:flex-row sm:flex-wrap sm:items-end"
        >
          <label className="flex min-w-48 flex-1 flex-col gap-1 text-sm text-gray-400">
            Skill
            <select
              className={inputClass}
              value={form.skill}
              onChange={(e) => setForm({ ...form, skill: e.target.value, exam_time: "" })}
              required
            >
              <option value="">Choose a skill</option>
              {options.map((o) => (
                <option key={o.skill} value={o.skill}>
                  {o.skill}
                </option>
              ))}
            </select>
          </label>

          <label className="flex min-w-64 flex-1 flex-col gap-1 text-sm text-gray-400">
            Date and time
            <select
              className={inputClass}
              value={form.exam_time}
              onChange={(e) => setForm({ ...form, exam_time: e.target.value })}
              disabled={!form.skill}
              required
            >
              <option value="">{form.skill ? "Choose a time" : "Choose a skill first"}</option>
              {times.map((t) => (
                <option key={t.exam_time} value={t.exam_time}>
                  {optionLabel(t.exam_time, t.coaches)}
                </option>
              ))}
            </select>
          </label>

          <label className="flex w-32 flex-col gap-1 text-sm text-gray-400">
            Total score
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
            Pass percent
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
            Create
          </button>
        </form>
      )}

      {sessions.length === 0 ? (
        <p className="rounded-2xl border border-gray-800 bg-gray-900 p-8 text-center text-gray-400">
          No special exam sessions yet
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {sessions.map((s) => {
            const isOpen = openUuids.includes(s.uuid);
            const list = bookings[s.uuid] ?? [];

            return (
              <div key={s.uuid} className="rounded-2xl border border-red-500/60 bg-red-900/40 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-white">{s.skill}</h2>
                    <p className="text-sm text-red-100/80">{fmt(s.exam_time)}</p>
                    <p className="text-xs text-red-200/60">
                      Total score {s.total_score} · pass {s.pass_percent}% ({s.pass_score})
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs ${statusCls[s.status]}`}>{s.status}</span>
                    <select
                      value={s.status}
                      onChange={(e) => changeStatus(s.uuid, e.target.value as ExamSession["status"])}
                      className="rounded border border-gray-700 bg-gray-800 p-1 text-xs text-gray-200"
                    >
                      <option value="open">open</option>
                      <option value="closed">closed</option>
                      <option value="finished">finished</option>
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggle(s.uuid)}
                  className="mt-3 flex items-center gap-1 text-sm text-red-100/80 hover:text-white"
                >
                  <ChevronDown size={14} className={isOpen ? "rotate-180" : ""} />
                  {s.booking_count} booking{s.booking_count === 1 ? "" : "s"}
                </button>

                {isOpen && (
                  <ul className="mt-3 divide-y divide-red-500/20 text-sm">
                    {list.length === 0 && <li className="py-2 text-red-100/60">No bookings</li>}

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
                            {b.verified ? "Attended" : b.checked_in ? "Checked in" : "Not checked in"}
                          </span>
                          {b.assessed && (
                            <span className="rounded-full bg-blue-900/60 px-2 py-0.5 text-xs text-blue-300">
                              Assessed
                            </span>
                          )}
                        </div>

                        {b.checked_in && !b.verified && (
                          <button
                            type="button"
                            onClick={() => verify(b)}
                            className="rounded border border-gray-700 px-3 py-1 text-xs text-gray-200 hover:bg-gray-800"
                          >
                            Verify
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
        message={notice?.message ?? ""}
        onClose={() => setNotice(null)}
      />
    </div>
  );
}