
"use client";

import { Globe } from "lucide-react";

import {
    useLanguage,
} from "@/components/language-provider";

export default function LanguageSwitcher() {
    const {
        language,
        setLanguage,
    } = useLanguage();

    return (
        <div
            role="group"
            aria-label={
                language === "en"
                    ? "Select language"
                    : "Chagua lugha"
            }
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#dce7e1] bg-white p-1"
        >
            <Globe
                size={17}
                className="mx-1 hidden text-[#064e3b] sm:block"
                aria-hidden="true"
            />

            <button
                type="button"
                aria-label="English"
                aria-pressed={language === "en"}
                onClick={() => setLanguage("en")}
                className={`rounded-lg px-3 py-2 text-xs font-bold transition ${language === "en"
                        ? "bg-[#064e3b] text-white"
                        : "text-slate-500 hover:bg-emerald-50"
                    }`}
            >
                EN
            </button>

            <button
                type="button"
                aria-label="Kiswahili"
                aria-pressed={language === "sw"}
                onClick={() => setLanguage("sw")}
                className={`rounded-lg px-3 py-2 text-xs font-bold transition ${language === "sw"
                        ? "bg-[#064e3b] text-white"
                        : "text-slate-500 hover:bg-emerald-50"
                    }`}
            >
                SW
            </button>
        </div>
    );
}
