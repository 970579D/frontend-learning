"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Verification from "@/app/components/verification/page";
import Modal from "@/app/components/modal/page";
import { useAuth } from "@/app/lib/auth";
import { api, AssessmentData, isSuccess } from "@/app/lib/api";
import { messageText, usePageLang } from "@/app/lib/language";

type Notice = { type: "success" | "error"; message: string; code?: string | null } | null;

export default function CoachVerificationPage() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const messages = usePageLang("messages");
  const [items, setItems] = useState<AssessmentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<Notice>(null);

  useEffect(() => {
    if (!ready) return;
    if (!user || user.role !== "coach") {
      router.replace("/coach_login");
      return;
    }
    api.get_coach_assessment(user.username).then((res) => {
      if (isSuccess(res)) setItems(res.data ?? []);
      else setNotice({ type: "error", message: res.message, code: res.code });
      setLoading(false);
    });
  }, [ready, user, router]);

  async function handleSaveCost(skill: string, cost: number) {
    if (!user) return false;
    const res = await api.cost_coach(user.username, skill, cost);
    if (isSuccess(res)) {
      setItems((list) => list.map((a) => (a.assessment_skill === skill ? { ...a, cost } : a)));
      setNotice({ type: "success", message: res.message, code: res.code });
      return true;
    }
    setNotice({ type: "error", message: res.message, code: res.code });
    return false;
  }

  return (
    <>
      <Verification items={items} loading={loading} onSaveCost={handleSaveCost} />
      <Modal
        open={!!notice}
        type={notice?.type ?? "success"}
        message={notice ? messageText(messages, notice.code, notice.message) : ""}
        onClose={() => setNotice(null)}
      />
    </>
  );
}