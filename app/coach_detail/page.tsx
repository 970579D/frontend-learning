"use client";

import { useRouter } from "next/navigation";
import QuestionWizard from "@/app/components/requirement/page";
import { COACH_QUESTIONS, CoachDetail, CoachDetailKey, saveCoachDetail } from "@/app/lib/coach_detail";
import { useGuestOnly } from "@/app/lib/guest";
import { usePageLang } from "@/app/lib/language";

export default function CoachDetailPage() {
  const router = useRouter();
  const blocked = useGuestOnly();
  const lang = usePageLang("coach");

  const questions = COACH_QUESTIONS.map((q) => {
    const text = lang.questions[q.key as CoachDetailKey];
    return {
      ...q,
      title: text.title,
      placeholder: text.placeholder ?? q.placeholder,
      unit: text.unit ?? q.unit,
      options: q.options?.map((o) => ({ ...o, label: lang.options[o.value] ?? o.label })),
    };
  });

  function handleFinish(answers: CoachDetail) {
    saveCoachDetail(answers);
    router.push("/coach_register");
  }

  if (blocked) {
    return <p className="mt-24 text-center text-gray-400">{lang.loading}</p>;
  }

  return (
    <QuestionWizard title={lang.detailTitle} questions={questions} onFinish={handleFinish} />
  );
}