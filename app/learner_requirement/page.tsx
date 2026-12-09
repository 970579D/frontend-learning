"use client";

import { useRouter } from "next/navigation";
import QuestionWizard from "@/app/components/requirement/page";
import { useGuestOnly } from "@/app/lib/guest";
import { usePageLang } from "@/app/lib/language";
import { Requirement, saveRequirement, useRequirementText } from "@/app/lib/requirement";

export default function LearnerRequirementPage() {
  const router = useRouter();
  const blocked = useGuestOnly();
  const lang = usePageLang("learner");
  const { lang: text, questions } = useRequirementText();

  function handleFinish(answers: Requirement) {
    saveRequirement(answers);
    router.push("/learner_register");
  }

  if (blocked) {
    return <p className="mt-24 text-center text-gray-400">{lang.loading}</p>;
  }

  return (
    <QuestionWizard title={text.wizardTitle} questions={questions} onFinish={handleFinish} />
  );
}