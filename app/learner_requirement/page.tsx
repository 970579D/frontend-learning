"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import QuestionWizard from "@/app/components/requirement/page";
import { useGuestOnly } from "@/app/lib/guest";
import { usePageLang } from "@/app/lib/language";
import { Requirement, saveRequirement, useRequirementText } from "@/app/lib/requirement";

const MINOR_LEVELS = ["junior_elementary", "senior_elementary", "junior_high", "senior_high"];

export default function LearnerRequirementPage() {
  const router = useRouter();
  const blocked = useGuestOnly();
  const lang = usePageLang("learner");
  const { lang: text, questions } = useRequirementText();
  const [consentOpen, setConsentOpen] = useState(false);
  const [checked, setChecked] = useState(false);
  const pendingNext = useRef<(() => void) | null>(null);

  function handleFinish(answers: Requirement) {
    saveRequirement(answers);
    router.push("/learner_register");
  }

  function confirmStep(key: string, value: string, next: () => void) {
    if (key !== "level" || !MINOR_LEVELS.includes(value)) return false;
    pendingNext.current = next;
    setChecked(false);
    setConsentOpen(true);
    return true;
  }

  function handleConfirm() {
    if (!checked) return;
    setConsentOpen(false);
    pendingNext.current?.();
    pendingNext.current = null;
  }

  function handleCancel() {
    setConsentOpen(false);
    pendingNext.current = null;
  }

  if (blocked) {
    return <p className="mt-24 text-center text-gray-400">{lang.loading}</p>;
  }

  return (
    <>
      <QuestionWizard
        title={text.wizardTitle}
        questions={questions}
        onFinish={handleFinish}
        confirmStep={confirmStep}
      />

      {consentOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={handleCancel}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="consent-title"
            className="w-full max-w-sm rounded-2xl border border-gray-800 bg-gray-900 p-6 shadow-xl shadow-black/50"
            onClick={(e) => e.stopPropagation()}
          >
            <ShieldCheck className="mx-auto text-amber-400" size={56} strokeWidth={1.5} />
            <h2 id="consent-title" className="mt-4 text-center text-xl font-semibold text-white">
              {text.consent.title}
            </h2>
            <p className="mt-2 text-center text-sm text-gray-300">{text.consent.message}</p>

            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-lg border border-gray-700 bg-gray-800 p-3 text-sm text-gray-200">
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => setChecked(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-blue-500"
              />
              {text.consent.check}
            </label>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={handleCancel}
                className="flex-1 rounded border border-gray-700 p-2 text-sm text-gray-300 hover:bg-gray-800"
              >
                {text.consent.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={!checked}
                className="flex-1 rounded bg-blue-600 p-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50"
              >
                {text.consent.confirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}