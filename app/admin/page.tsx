"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/lib/auth";
import { usePageLang } from "@/app/lib/language";

export default function AdminPage() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const lang = usePageLang("admin");

  useEffect(() => {
    if (ready && (!user || user.role !== "admin")) router.replace("/admin_login");
  }, [ready, user, router]);

  if (!ready || !user || user.role !== "admin") {
    return <p className="mt-24 text-center text-gray-400">{lang.loading}</p>;
  }

  return (
    <main className="mt-24 text-center">
      <h1 className="text-3xl font-semibold text-white">{lang.welcome}</h1>
    </main>
  );
}