"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Login from "@/app/components/login/page";
import Modal from "@/app/components/modal/page";
import { api, isSuccess, LoginRequest } from "@/app/lib/api";
import { useAuth } from "@/app/lib/auth";
import { useGuestOnly } from "@/app/lib/guest";
import { usePageLang } from "@/app/lib/language";

export default function CoachLoginPage() {
  const router = useRouter();
  const { signIn } = useAuth();
  const lang = usePageLang("login");
  const blocked = useGuestOnly();
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(body: LoginRequest) {
    setLoading(true);
    const res = await api.login_coach(body);
    setLoading(false);

    if (isSuccess(res) && res.data) {
      signIn({ username: res.data.username, role: "coach", session: res.data.session });
      router.push("/coach_profile");
    } else {
      setErrorMessage(res.message);
    }
  }

  if (blocked) {
    return <p className="mt-24 text-center text-gray-400">{lang.loading}</p>;
  }

  return (
    <>
      <Login
        title={lang.coachTitle}
        registerHref="/coach_detail"
        onSubmit={handleLogin}
        loading={loading}
      />
      <Modal
        open={!!errorMessage}
        type="error"
        message={errorMessage}
        onClose={() => setErrorMessage("")}
      />
    </>
  );
}