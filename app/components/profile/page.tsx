"use client";

import { ChangeEvent, FormEvent, useRef, useState } from "react";
import { BadgeCheck, Camera, Pencil, Trash2, UserRound } from "lucide-react";
import Modal from "@/app/components/modal/page";
import { imageUrl, ProfileData } from "@/app/lib/api";
import type { Role } from "@/app/lib/auth";
import { fileToAvatar, useAvatar } from "@/app/lib/avatar";
import { useLanguage, usePageLang } from "@/app/lib/language";
import { roleTheme } from "@/app/lib/theme";
import { formatDateTime } from "@/app/lib/utils";

type NameForm = { firstname: string; lastname: string };
type Field = "firstname" | "lastname";

type ProfileProps = {
  role: Role;
  profile: ProfileData | null;
  loading: boolean;
  onImageChange: (blob: Blob | null) => void | Promise<void>;
  onNameChange: (data: NameForm) => Promise<boolean>;
};

const MAX_SIZE = 5 * 1024 * 1024;
const NAME_INVALID = /[^A-Za-z\u0E01-\u0E3A\u0E40-\u0E4E]/g;
const NAME_VALID = /^[A-Za-z\u0E01-\u0E3A\u0E40-\u0E4E]+$/;
const inputClass =
  "w-44 rounded border border-gray-700 bg-gray-800 p-1.5 text-right text-sm text-gray-100 outline-none focus:border-blue-500";

export default function Profile({ role, profile, loading, onImageChange, onNameChange }: ProfileProps) {
  const lang = usePageLang("profile");
  const { lang: current } = useLanguage();
  const show = (en: string, th: string | null) => (current === "th" && th ? th : en);
  const nameHint = usePageLang("register").nameHint;
  const fileRef = useRef<HTMLInputElement>(null);
  const avatar = imageUrl(useAvatar(role, profile?.username));
  const theme = roleTheme[role];
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Field | null>(null);
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !profile) return;

    if (!file.type.startsWith("image/")) return setError(lang.chooseImage);
    if (file.size > MAX_SIZE) return setError(lang.imageTooLarge);

    try {
      await onImageChange(await fileToAvatar(file));
    } catch {
      setError(lang.imageSaveFailed);
    }
  }

  function startEdit(field: Field) {
    if (!profile) return;
    setValue(profile[field]);
    setEditing(field);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!profile || !editing) return;

    const next = value.trim();
    if (!next) {
      setError(lang.required);
      return;
    }

    if (!NAME_VALID.test(next)) {
      setError(nameHint);
      return;
    }

    const data: NameForm = {
      firstname: editing === "firstname" ? next : profile.firstname,
      lastname: editing === "lastname" ? next : profile.lastname,
    };

    setSaving(true);
    const ok = await onNameChange(data);
    setSaving(false);
    if (ok) setEditing(null);
  }

  if (loading) {
    return <p className="mt-24 text-center text-gray-400">{lang.loading}</p>;
  }
  if (!profile) {
    return <p className="mt-24 text-center text-gray-400">{lang.noData}</p>;
  }

  const rows: { label: string; value: string; field?: Field }[] = [
    { label: lang.username, value: profile.username },
    { label: lang.firstname, value: profile.firstname, field: "firstname" },
    { label: lang.lastname, value: profile.lastname, field: "lastname" },
    { label: lang.phone, value: profile.phone || "-" },
    { label: lang.created, value: formatDateTime(profile.create_date) },
    { label: lang.lastUpdate, value: formatDateTime(profile.update_date) },
  ];

  return (
    <div className="mx-auto mt-12 w-full max-w-lg rounded-2xl border border-gray-800 bg-gray-900 p-8 shadow-lg shadow-black/40">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="relative">
          <div
            className={`flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br text-white ${theme.gradient}`}
          >
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatar} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              <UserRound size={48} strokeWidth={1.5} />
            )}
          </div>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            aria-label={lang.uploadPhoto}
            title={lang.uploadPhoto}
            className={`absolute bottom-0 right-0 rounded-full border-2 border-gray-900 p-2 text-white hover:brightness-110 ${theme.solid}`}
          >
            <Camera size={16} />
          </button>

          <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </div>

        {avatar && (
          <button
            type="button"
            onClick={() => onImageChange(null)}
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-400"
          >
            <Trash2 size={12} />
            {lang.removePhoto}
          </button>
        )}

        <h1 className="text-2xl font-semibold text-white">
          {profile.firstname} {profile.lastname}
        </h1>
        <p className="text-sm text-gray-400">{lang[`${role}Title`]}</p>
      </div>

      <dl className="mt-8 divide-y divide-gray-800">
        {rows.map(({ label, value: text, field }) => (
          <div key={label} className="flex min-h-12 items-center justify-between gap-3 py-2 text-sm">
            <dt className="flex items-center gap-1 text-gray-400">
              {label}
              {field && editing !== field && (
                <button
                  type="button"
                  onClick={() => startEdit(field)}
                  aria-label={`${lang.edit} ${label}`}
                  title={`${lang.edit} ${label}`}
                  className="rounded-full p-1 text-gray-500 hover:bg-gray-800 hover:text-white"
                >
                  <Pencil size={13} />
                </button>
              )}
            </dt>

            <dd className="text-right text-gray-100">
              {field && editing === field ? (
                <form onSubmit={handleSave} className="flex items-center justify-end gap-2">
                  <input
                    className={inputClass}
                    pattern="[A-Za-z\u0E01-\u0E3A\u0E40-\u0E4E]+"
                    title={nameHint}
                    value={value}
                    maxLength={50}
                    onChange={(e) => setValue(e.target.value.replace(NAME_INVALID, ""))}
                    autoFocus
                    required
                  />
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded bg-blue-600 px-3 py-1.5 text-xs text-white hover:bg-blue-500 disabled:opacity-50"
                  >
                    {saving ? "..." : lang.save}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setEditing(null)}
                    className="rounded border border-gray-700 px-3 py-1.5 text-xs text-gray-300 hover:bg-gray-800 disabled:opacity-50"
                  >
                    {lang.cancel}
                  </button>
                </form>
              ) : (
                text
              )}
            </dd>
          </div>
        ))}
      </dl>

      {profile.skills && (
        <div className="mt-6">
          <h2 className="mb-2 text-sm text-gray-400">{lang.skills}</h2>
          {profile.skills.length === 0 ? (
            <p className="text-sm text-gray-500">{lang.noSkills}</p>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((s) => {
                  const passed = s.status === "active";
                  return (
                    <span
                      key={s.skill_name}
                      title={passed ? lang.examPassed : lang.examNotPassed}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs ${s.special
                        ? "bg-red-900/60 text-red-300 ring-1 ring-red-500/50"
                        : passed
                          ? "bg-emerald-900/60 text-emerald-300 ring-1 ring-emerald-500/50"
                          : "bg-gray-800 text-gray-300"
                        }`}
                    >
                      {passed && <BadgeCheck size={12} />}
                      {show(s.skill_name, s.skill_name_th)}
                    </span>
                  );
                })}
              </div>
              <p className="mt-3 flex items-center gap-4 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" /> {lang.passed}
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-gray-500" /> {lang.notPassed}
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-red-400" /> {lang.special}
                </span>
              </p>
            </>
          )}
        </div>
      )}

      <Modal open={!!error} type="error" message={error} onClose={() => setError("")} />
    </div>
  );
}