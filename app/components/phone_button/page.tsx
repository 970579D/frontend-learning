"use client";

import { useState } from "react";
import { Phone } from "lucide-react";
import { ApiResponse, isSuccess, PhoneData } from "@/app/lib/api";
import { usePageLang } from "@/app/lib/language";

type PhoneButtonProps = {
  load: () => Promise<ApiResponse<PhoneData>>;
  initialPhone?: string | null;
  initialShown?: boolean;
  onShown?: (phone: string | null) => void;
};

export default function PhoneButton({ load, initialPhone = null, initialShown = false, onShown }: PhoneButtonProps) {
  const lang = usePageLang("phone");
  const [phone, setPhone] = useState<string | null>(initialPhone);
  const [shown, setShown] = useState(initialShown);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleClick() {
    setError("");
    setLoading(true);
    const res = await load();
    setLoading(false);

    if (isSuccess(res)) {
      setPhone(res.data?.phone ?? null);
      setShown(true);
      onShown?.(res.data?.phone ?? null);
    } else {
      setError(res.message);
    }
  }

  if (shown) {
    return phone ? (
      <a
        href={`tel:${phone}`}
        className="inline-flex items-center gap-1.5 rounded bg-emerald-900/60 px-4 py-1.5 text-sm text-emerald-300 hover:bg-emerald-900"
      >
        <Phone size={14} />
        {phone}
      </a>
    ) : (
      <span className="text-sm text-gray-500">{lang.none}</span>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={loading}
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 rounded bg-emerald-600 px-4 py-1.5 text-sm text-white hover:bg-emerald-500 disabled:opacity-50"
      >
        <Phone size={14} />
        {loading ? lang.loading : lang.view}
      </button>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}