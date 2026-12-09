"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import type { RegisterRequest } from "@/app/lib/api";
import { usePageLang } from "@/app/lib/language";

type RegisterProps = {
  title: string;
  loginHref: string;
  onSubmit: (data: RegisterRequest) => void | Promise<void>;
  loading?: boolean;
};

const USERNAME_INVALID = /[^A-Za-z0-9_.-]/g;
const NAME_INVALID = /[^A-Za-z\u0E01-\u0E3A\u0E40-\u0E4E]/g;
const PHONE_INVALID = /\D/g;

const inputClass =
  "rounded border border-gray-700 bg-gray-800 p-2 text-gray-100 placeholder-gray-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500";

export default function Register({ title, loginHref, onSubmit, loading }: RegisterProps) {
  const lang = usePageLang("register");
  const [form, setForm] = useState<RegisterRequest>({
    username: "",
    password: "",
    firstname: "",
    lastname: "",
    phone: "",
  });

  const update = (key: keyof RegisterRequest) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: e.target.value });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSubmit(form);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto mt-16 flex w-full max-w-sm flex-col gap-4 rounded-xl border border-gray-800 bg-gray-900 p-6 shadow-lg shadow-black/40"
    >
      <h1 className="text-2xl font-semibold text-white">{title}</h1>

      <input
        className={inputClass}
        placeholder={lang.firstname}
        pattern="[A-Za-z\u0E01-\u0E3A\u0E40-\u0E4E]+"
        title={lang.nameHint}
        maxLength={50}
        value={form.firstname}
        onChange={(e) => setForm({ ...form, firstname: e.target.value.replace(NAME_INVALID, "") })}
        required
      />
      <input
        className={inputClass}
        placeholder={lang.lastname}
        pattern="[A-Za-z\u0E01-\u0E3A\u0E40-\u0E4E]+"
        title={lang.nameHint}
        maxLength={50}
        value={form.lastname}
        onChange={(e) => setForm({ ...form, lastname: e.target.value.replace(NAME_INVALID, "") })}
        required
      />
      <input
        className={inputClass}
        type="tel"
        inputMode="numeric"
        placeholder={lang.phone}
        pattern="[0-9]{10}"
        title={lang.phoneHint}
        maxLength={10}
        value={form.phone}
        onChange={(e) => setForm({ ...form, phone: e.target.value.replace(PHONE_INVALID, "").slice(0, 10) })}
        required
      />
      <input
        className={inputClass}
        placeholder={lang.username}
        pattern="[A-Za-z0-9_.\-]+"
        title={lang.usernameHint}
        maxLength={50}
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        value={form.username}
        onChange={(e) => setForm({ ...form, username: e.target.value.replace(USERNAME_INVALID, "") })}
        required
      />
      <input className={inputClass} type="password" placeholder={lang.password} value={form.password} onChange={update("password")} required />

      <button
        type="submit"
        disabled={loading}
        className="rounded bg-blue-600 p-2 font-medium text-white hover:bg-blue-500 disabled:opacity-50"
      >
        {loading ? lang.creating : lang.register}
      </button>

      <p className="text-center text-sm text-gray-400">
        {lang.haveAccount}{" "}
        <Link href={loginHref} className="text-blue-400 hover:underline">
          {lang.backToLogin}
        </Link>
      </p>
    </form>
  );
}