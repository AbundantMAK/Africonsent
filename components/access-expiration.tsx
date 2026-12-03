
"use client";

import { Clock, LockKeyhole } from "lucide-react";

import {
    getExpirationDate,
    getRemainingDays,
    getExpirationLabel,
    isAccessExpired,
} from "@/lib/access-expiration";

import type {
    ResearchRequest,
} from "@/lib/consent-store";

import {
    useLanguage,
} from "@/components/language-provider";

export default function AccessExpiration({
    request,
}: {
    request: ResearchRequest;
}) {
    const { language } = useLanguage();

    const sw = language === "sw";

    const expiration = getExpirationDate(request);

    const expired =
        request.individualConsent === "Granted" &&
        isAccessExpired(request);

    const remaining = getRemainingDays(request);

    const granted =
        request.individualConsent === "Granted";

    return (
        <div
            className={`mt-5 rounded-xl border p-4 ${expired
                    ? "border-red-200 bg-red-50"
                    : "border-slate-200 bg-slate-50"
                }`}
        >
            <div className="flex items-center gap-3">

                {expired ? (
                    <LockKeyhole
                        size={22}
                        className="shrink-0 text-red-700"
                    />
                ) : (
                    <Clock
                        size={22}
                        className="shrink-0 text-teal-700"
                    />
                )}

                <h4 className="text-sm font-bold text-[#064e3b]">
                    {sw
                        ? "Muda wa Ruhusa"
                        : "Authorization Period"}
                </h4>

            </div>

            {!granted ? (

                <p className="mt-3 text-sm text-slate-600">
                    {sw
                        ? "Hakuna ridhaa inayotumika kwa sasa."
                        : "No active individual consent."}
                </p>

            ) : expired ? (

                <div className="mt-3">

                    <p className="font-semibold text-red-700">
                        {sw
                            ? "Muda wa ruhusa umeisha"
                            : "Authorization expired"}
                    </p>

                    <p className="mt-2 text-xs leading-relaxed text-red-700">
                        {sw
                            ? "Ombi jipya la utafiti linahitajika."
                            : "A new research request and consent are required."}
                    </p>

                </div>

            ) : (

                <div className="mt-4 grid gap-4 sm:grid-cols-2">

                    <div>

                        <p className="text-xs text-slate-500">
                            {sw ? "Inaisha" : "Expires on"}
                        </p>

                        <p className="mt-1 text-sm font-semibold">
                            {getExpirationLabel(request, language)}
                        </p>

                    </div>

                    <div>

                        <p className="text-xs text-slate-500">
                            {sw
                                ? "Muda uliobaki"
                                : "Time remaining"}
                        </p>

                        <p className="mt-1 text-sm font-bold text-teal-700">
                            {remaining} {sw ? "siku" : "days"}
                        </p>

                    </div>

                </div>

            )}

            {expiration && (

                <p className="mt-3 text-xs text-slate-500">
                    {sw
                        ? "Tarehe ya mwisho wa ruhusa:"
                        : "Authorization deadline:"}{" "}
                    {getExpirationLabel(request, language)}
                </p>

            )}

            <p className="mt-3 text-xs leading-relaxed text-slate-500">
                {sw
                    ? "Muda pekee hautoi ruhusa ya kufikia data."
                    : "An unexpired authorization alone does not grant data access."}
            </p>

        </div>
    );
}
