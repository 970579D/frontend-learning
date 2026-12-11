"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Award,
  CalendarCheck,
  CalendarClock,
  ChevronDown,
  ClipboardCheck,
  LayoutDashboard,
  Layers,
  Lightbulb,
  LogOut,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserRound,
  Users,
  CalendarPlus,
} from "lucide-react";
import { useAuth, homeOf } from "@/app/lib/auth";
import { useAvatar } from "@/app/lib/avatar";
import { roleTheme } from "@/app/lib/theme";
import Modal from "@/app/components/modal/page";
import { api, imageUrl } from "@/app/lib/api";
import LanguageSwitch from "@/app/language_switch/page";
import { messageText, usePageLang } from "@/app/lib/language";

const itemClass = "flex items-center gap-2 px-4 py-2 text-sm text-gray-200 hover:bg-gray-800";

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, ready, signOut } = useAuth();
  const lang = usePageLang("header");
  const messages = usePageLang("messages");
  const avatar = imageUrl(useAvatar(user?.role, user?.username));
  const theme = roleTheme[user?.role ?? "coach"];
  const [result, setResult] = useState<{ type: "success" | "error"; message: string; code?: string | null } | null>(null);

  async function handleLogout() {
    if (!user) return;

    if (user.session) {
      const logout = {
        coach: api.logout_coach,
        learner: api.logout_learner,
        admin: api.logout_admin,
      }[user.role];
      const res = await logout(user.session);

      if (res.status !== "success") {
        setResult({ type: "error", message: res.message, code: res.code });
        return;
      }

      setResult({ type: "success", message: res.message, code: res.code });
    }

    signOut();
    router.push("/");
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-gray-800 bg-gray-950/90 backdrop-blur">
        <div className="flex h-14 items-center justify-between px-3">
          <div className="flex items-center gap-2">
            {pathname !== "/" && (
              <button
                type="button"
                onClick={() => router.back()}
                aria-label={lang.back}
                title={lang.back}
                className="rounded-full p-2 text-gray-300 transition hover:bg-gray-800 hover:text-white"
              >
                <ArrowLeft size={20} />
              </button>
            )}

            <Link href="/" className="text-lg font-semibold text-white">
              Learning App
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <LanguageSwitch />

            {ready && user && (
              <div className="group relative">
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-full border border-gray-700 bg-gray-900 py-1 pl-1 pr-3 text-sm text-gray-100 hover:border-gray-500"
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center overflow-hidden rounded-full text-white ${theme.solid}`}
                  >
                    {avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={avatar} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <UserRound size={16} />
                    )}
                  </span>
                  {user.username}
                  <ChevronDown
                    size={14}
                    className="text-gray-400 transition group-hover:rotate-180 group-focus-within:rotate-180"
                  />
                </button>

                <div className="invisible absolute right-0 top-full z-50 pt-2 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                  <div className="w-52 overflow-hidden rounded-xl border border-gray-800 bg-gray-900 py-1 shadow-lg shadow-black/50">
                    <Link href={homeOf(user.role)} className={itemClass}>
                      {user.role === "admin" ? <LayoutDashboard size={16} /> : <UserRound size={16} />}
                      {user.role === "admin" ? lang.dashboard : lang.profile}
                    </Link>

                    {user.role === "coach" && (
                      <>
                        <Link href="/coach_exam" className={itemClass}>
                          <CalendarCheck size={16} />
                          {lang.exams}
                        </Link>
                        <Link href="/coach_verification" className={itemClass}>
                          <ShieldCheck size={16} />
                          {lang.verification}
                        </Link>
                        <Link href="/coach_match" className={itemClass}>
                          <Users size={16} />
                          {lang.match}
                        </Link>
                        <Link href="/coach_special_skill" className={itemClass}>
                          <Sparkles size={16} />
                          {lang.specialSkill}
                        </Link>
                      </>
                    )}

                    {user.role === "learner" && (
                      <>
                        <Link href="/learner_skill" className={itemClass}>
                          <Search size={16} />
                          {lang.learnSkill}
                        </Link>
                        <Link href="/learner_match" className={itemClass}>
                          <UserCheck size={16} />
                          {lang.match}
                        </Link>
                      </>
                    )}

                    {user.role === "admin" && (
                      <>
                        <Link href="/admin_category" className={itemClass}>
                          <Layers size={16} />
                          {lang.category}
                        </Link>
                        <Link href="/admin_skill" className={itemClass}>
                          <Award size={16} />
                          {lang.skill}
                        </Link>
                        <Link href="/admin_requested_skill" className={itemClass}>
                          <Lightbulb size={16} />
                          {lang.requestedSkill}
                        </Link>
                        <Link href="/admin_exam" className={itemClass}>
                          <CalendarClock size={16} />
                          {lang.examSession}
                        </Link>
                        <Link href="/admin_special_exam" className={itemClass}>
                          <CalendarPlus size={16} />
                          {lang.specialExam}
                        </Link>
                        <Link href="/admin_assessment" className={itemClass}>
                          <ClipboardCheck size={16} />
                          {lang.assessment}
                        </Link>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-400 hover:bg-gray-800"
                    >
                      <LogOut size={16} />
                      {lang.logout}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <Modal
        open={!!result}
        type={result?.type ?? "error"}
        message={result ? messageText(messages, result.code, result.message) : ""}
        onClose={() => setResult(null)}
      />
    </>
  );
}