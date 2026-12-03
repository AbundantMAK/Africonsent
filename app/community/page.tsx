
"use client";

import AccessExpiration from "@/components/access-expiration";
import { useLanguage } from "@/components/language-provider";
import LanguageSwitcher from "@/components/language-switcher";
import { useEffect, useState } from "react";
import Link from "next/link";

import {
    ShieldCheck,
    Users,
    History,
    LockKeyhole,
    LayoutDashboard,
    ArrowLeft,
    CheckCircle,
    Clock,
    Database,
    Bell,
    FileText,
    XCircle,
    RefreshCw,
} from "lucide-react";

import {
    getRequests,
    getPermissions,
    getActivity,
    savePermissions,
    recordActivity,
    getConsentStatus,
    hasCategoryPermission,
    isAccessEligible,
    updateIndividualConsent,
    subscribeToUpdates,
    defaultPermissions,
} from "@/lib/consent-store";

import type {
    ResearchRequest,
    Permission,
    ConsentActivity,
    ConsentStatus,
} from "@/lib/consent-store";

export default function CommunityPage() {
  const { t } = useLanguage();

    const [permissions, setPermissions] =
        useState<Permission[]>(defaultPermissions);

    const [requests, setRequests] =
        useState<ResearchRequest[]>([]);

    const [activity, setActivity] =
        useState<ConsentActivity[]>([]);

    const [loaded, setLoaded] = useState(false);
    const [message, setMessage] = useState("");

    function refreshData() {
        try {
            setPermissions(getPermissions());
            setRequests(getRequests());
            setActivity(getActivity());
            setLoaded(true);
        } catch {
            setLoaded(false);
            setMessage(
                "Unable to load demonstration data."
            );
        }
    }

    useEffect(() => {
        refreshData();

        return subscribeToUpdates(refreshData);
    }, []);

    function togglePermission(id: number) {
        if (!loaded) return;

        try {
            const current = getPermissions();

            const permission = current.find(
                (item) => item.id === id
            );

            if (!permission) return;

            const nextValue = !permission.allowed;

            const updated = current.map((item) =>
                item.id === id
                    ? { ...item, allowed: nextValue }
                    : item
            );

            savePermissions(updated);

            recordActivity(
                `${nextValue ? "Enabled" : "Disabled"} category permission: ${permission.title}`
            );

            refreshData();

            setMessage(
                "Category permission updated."
            );
        } catch {
            refreshData();
            setMessage(
                "Unable to save the permission change completely."
            );
        }
    }

    function handleConsent(
        id: string,
        decision: ConsentStatus
    ) {
        if (!loaded) return;

        try {
            updateIndividualConsent(id, decision);

            refreshData();

            setMessage(
                `Your consent decision has been recorded: ${decision.toLowerCase()}.`
            );
        } catch (error) {
            refreshData();

            setMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to save your decision."
            );
        }
    }

    const activePermissions = permissions.filter(
        (item) => item.allowed
    ).length;

    const awaitingDecision = requests.filter(
        (request) =>
            request.status === "Approved" &&
            getConsentStatus(request) === "Pending"
    ).length;

    const authorizedRequests = loaded
        ? requests.filter((request) =>
            isAccessEligible(request, permissions)
        ).length
        : 0;

    const stats = [
        {
            title: "Active permissions",
            value: activePermissions,
            icon: Database,
        },
        {
            title: "Research requests",
            value: requests.length,
            icon: FileText,
        },
        {
            title: "Awaiting your decision",
            value: awaitingDecision,
            icon: Bell,
        },
        {
            title: "Eligible requests",
            value: authorizedRequests,
            icon: CheckCircle,
        },
    ];

    return (
        <main className="min-h-screen bg-[#f7faf8]">

            {/* Header */}
            <header className="sticky top-0 z-40 border-b border-[#dce7e1] bg-white">
                <div className="flex items-center justify-between px-5 py-4 md:px-8">

                    <Link href="/" className="flex items-center gap-3">
                        <div className="rounded-xl bg-[#064e3b] p-2.5 text-white">
                            <ShieldCheck size={24} />
                        </div>

                        <span className="text-xl font-bold text-[#064e3b]">
                            AfriConsent
                        </span>
                    </Link>

                    <div className="flex items-center gap-3">
<LanguageSwitcher />

                        <span className="hidden text-sm text-slate-500 sm:block">{t("Community Member")}</span>

                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-[#064e3b]">
                            AM
                        </div>

                    </div>
                </div>
            </header>

            <div className="flex min-h-[calc(100vh-73px)] flex-col md:flex-row">

                {/* Sidebar */}
                <aside className="w-full bg-[#064e3b] p-5 text-white md:w-64 md:shrink-0">

                    <p className="mb-5 text-xs font-semibold tracking-widest text-emerald-200">{t("COMMUNITY WORKSPACE")}</p>

                    <nav className="flex flex-wrap gap-2 md:flex-col">

                        <a
                            href="#overview"
                            className="flex items-center gap-3 rounded-lg bg-white/15 px-4 py-3 text-sm font-medium"
                        >
                            <LayoutDashboard size={19} />{t("Overview")}</a>

                        <a
                            href="#requests"
                            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-emerald-100 hover:bg-white/10"
                        >
                            <Bell size={19} />{t("Access Requests")}{awaitingDecision > 0 && (
                                <span className="ml-auto rounded-full bg-emerald-200 px-2 py-0.5 text-xs font-bold text-[#064e3b]">
                                    {awaitingDecision}
                                </span>
                            )}
                        </a>

                        <a
                            href="#consent"
                            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-emerald-100 hover:bg-white/10"
                        >
                            <ShieldCheck size={19} />{t("My Consent")}</a>

                        <a
                            href="#activity"
                            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-emerald-100 hover:bg-white/10"
                        >
                            <History size={19} />{t("Activity History")}</a>

                        <Link
                            href="/researcher"
                            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-emerald-100 hover:bg-white/10"
                        >
                            <FileText size={19} />{t("Researcher Portal")}</Link>

                        <Link
                            href="/governance"
                            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-emerald-100 hover:bg-white/10"
                        >
                            <Users size={19} />{t("Governance Portal")}</Link>

            <Link
              href="/audit"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-emerald-100 hover:bg-white/10"
            >
              <ShieldCheck size={19} />{t("Accountability Portal")}</Link>

                        <Link
                            href="/"
                            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-emerald-100 hover:bg-white/10"
                        >
                            <ArrowLeft size={19} />{t("Back to Home")}</Link>

                    </nav>

                    <div className="mt-12 hidden rounded-xl border border-white/15 bg-white/10 p-4 md:block">

                        <LockKeyhole size={23} className="text-emerald-200" />

                        <p className="mt-3 text-sm font-semibold">{t("Your data. Your decision.")}</p>

                        <p className="mt-2 text-xs leading-relaxed text-emerald-100">
                            Community approval cannot override your
                            individual consent decisions.
                        </p>

                    </div>

                </aside>

                {/* Main content */}
                <div className="min-w-0 flex-1 p-5 md:p-10">

                    <div className="mx-auto max-w-6xl">

                        <section id="overview" className="scroll-mt-28">

                            <div className="flex flex-wrap items-start justify-between gap-4">

                                <div>

                                    <div className="mb-4 inline-flex rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-800">{t("Demonstration Mode")}</div>

                                    <h1 className="text-3xl font-bold tracking-tight text-[#064e3b] md:text-4xl">{t("Welcome, Amina.")}</h1>

                                    <p className="mt-3 text-slate-600">
                                        Manage your permissions and review
                                        how your information may be used.
                                    </p>

                                </div>

                                <button
                                    onClick={refreshData}
                                    className="inline-flex items-center gap-2 rounded-xl border border-[#dce7e1] bg-white px-4 py-3 text-sm font-semibold text-[#064e3b] hover:bg-emerald-50"
                                >
                                    <RefreshCw size={17} />{t("Refresh Data")}</button>

                            </div>

                            <div className="mt-7 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">

                                <LockKeyhole
                                    size={22}
                                    className="mt-1 shrink-0 text-emerald-700"
                                />

                                <div>
                                    <p className="font-semibold text-emerald-900">{t("Your privacy matters.")}</p>

                                    <p className="mt-1 text-sm leading-relaxed text-emerald-800">
                                        This prototype uses fictional information.
                                        No real medical records are collected
                                        or shared. All roles are simulated.
                                    </p>
                                </div>

                            </div>

                        </section>

                        {/* Statistics */}
                        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

                            {stats.map((item) => (
                                <article
                                    key={item.title}
                                    className="rounded-2xl border border-[#dce7e1] bg-white p-5"
                                >

                                    <div className="flex items-center justify-between gap-2">

                                        <p className="text-sm font-medium text-slate-500">
                                            {t(item.title)}
                                        </p>

                                        <item.icon
                                            size={23}
                                            className="shrink-0 text-teal-700"
                                        />

                                    </div>

                                    <p className="mt-4 text-4xl font-bold text-[#064e3b]">
                                        {item.value}
                                    </p>

                                </article>
                            ))}

                        </div>

                        {message && (
                            <div
                                role="status"
                                className="mt-6 rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900"
                            >
                                {t(message)}
                            </div>
                        )}

                        {/* Incoming requests */}
                        <section
                            id="requests"
                            className="mt-8 scroll-mt-28 rounded-2xl border border-[#dce7e1] bg-white p-5 md:p-8"
                        >

                            <div className="flex items-center gap-3">

                                <Bell size={25} className="text-teal-700" />

                                <h2 className="text-2xl font-bold text-[#064e3b]">{t("Incoming Data Access Requests")}</h2>

                            </div>

                            <p className="mt-2 text-sm text-slate-500">
                                Review each research proposal before
                                granting individual consent.
                            </p>

                            {requests.length === 0 ? (

                                <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-10 text-center">

                                    <FileText
                                        size={34}
                                        className="mx-auto text-slate-400"
                                    />

                                    <p className="mt-4 font-semibold text-slate-600">{t("No incoming requests")}</p>

                                    <p className="mt-2 text-sm text-slate-500">
                                        Research requests will appear here
                                        when they are submitted.
                                    </p>

                                </div>

                            ) : (

                                <div className="mt-6 space-y-5">

                                    {requests.map((request) => {
                                        const consent =
                                            getConsentStatus(request);

                                        const categoryAllowed =
                                            hasCategoryPermission(
                                                request,
                                                permissions
                                            );

                                        const eligible =
                                            loaded &&
                                            isAccessEligible(
                                                request,
                                                permissions
                                            );

                                        return (

                                            <article
                                                key={request.id}
                                                className="rounded-2xl border border-slate-200 p-5 md:p-6"
                                            >

                                                <div className="flex flex-wrap items-start justify-between gap-3">

                                                    <div>

                                                        <h3 className="text-lg font-bold text-slate-800">
                                                            {request.title}
                                                        </h3>

                                                        <p className="mt-1 text-sm text-slate-500">
                                                            {request.organization}
                                                        </p>

                                                    </div>

                                                    <span
                                                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${request.status === "Approved"
                                                                ? "bg-emerald-50 text-emerald-700"
                                                                : request.status === "Rejected"
                                                                    ? "bg-red-50 text-red-700"
                                                                    : "bg-amber-50 text-amber-700"
                                                            }`}
                                                    >
                                                        Governance: {t(request.status)}
                                                    </span>

                                                </div>

                                                <div className="mt-5 grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">

                                                    <div>
                                                        <p className="text-xs text-slate-500">{t("Data category")}</p>

                                                        <p className="mt-1 text-sm font-semibold">
                                                            {t(request.category)}
                                                        </p>
                                                    </div>

                                                    <div>
                                                        <p className="text-xs text-slate-500">{t("Requested duration")}</p>

                                                        <p className="mt-1 text-sm font-semibold">
                                                            {t(request.duration)}
                                                        </p>
                                                    </div>

                                                </div>

                                                <div className="mt-5 space-y-5">

                                                    <div>

                                                        <h4 className="text-sm font-semibold">{t("Research Purpose")}</h4>

                                                        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
                                                            {request.purpose}
                                                        </p>

                                                    </div>

                                                    <div>

                                                        <h4 className="text-sm font-semibold">{t("Expected Community Benefit")}</h4>

                                                        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
                                                            {request.benefit}
                                                        </p>

                                                    </div>

                                                    {request.decisionReason && (
                                                        <div>

                                                            <h4 className="text-sm font-semibold">{t("Governance Decision Reason")}</h4>

                                                            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
                                                                {request.decisionReason}
                                                            </p>

                                                        </div>
                                                    )}

                                                </div>

                                                <div className="mt-6 border-t border-slate-100 pt-5">

                                                    <div className="flex flex-wrap items-center justify-between gap-3">

                                                        <h4 className="font-semibold">{t("Your Individual Consent")}</h4>

                                                        <span
                                                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${consent === "Granted"
                                                                    ? "bg-emerald-50 text-emerald-700"
                                                                    : consent === "Pending"
                                                                        ? "bg-amber-50 text-amber-700"
                                                                        : "bg-red-50 text-red-700"
                                                                }`}
                                                        >
                                                            {t(consent)}
                                                        </span>

                                                    </div>

                                                    {request.status === "Pending" && (
                                                        <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                                                            Awaiting community governance
                                                            review before consent can
                                                            be granted.
                                                        </p>
                                                    )}

                                                    {request.status === "Rejected" && (
                                                        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                                                            This proposal has been rejected
                                                            by community governance.
                                                        </p>
                                                    )}

                                                    {!categoryAllowed &&
                                                        request.status === "Approved" && (

                                                            <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                                                                Your general permission for
                                                                this data category is disabled.
                                                                Review My Consent before
                                                                granting this request.
                                                            </p>

                                                        )}

                                                    <div className="mt-5 flex flex-wrap gap-3">

                                                        <button
                                                            type="button"
                                                            disabled={
                                                                !loaded ||
                                                                request.status !== "Approved" ||
                                                                !categoryAllowed ||
                                                                consent === "Granted"
                                                            }
                                                            onClick={() =>
                                                                handleConsent(
                                                                    request.id,
                                                                    "Granted"
                                                                )
                                                            }
                                                            className="inline-flex items-center gap-2 rounded-xl bg-[#064e3b] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0d6b51] disabled:cursor-not-allowed disabled:opacity-40"
                                                        >
                                                            <CheckCircle size={18} />{t("Grant Consent")}</button>

                                                        <button
                                                            type="button"
                                                            disabled={
                                                                !loaded ||
                                                                consent === "Refused" ||
                                                                consent === "Withdrawn" ||
                                                                request.status === "Rejected"
                                                            }
                                                            onClick={() =>
                                                                handleConsent(
                                                                    request.id,
                                                                    consent === "Granted"
                                                                        ? "Withdrawn"
                                                                        : "Refused"
                                                                )
                                                            }
                                                            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                                                        >
                                                            <XCircle size={18} />

                                                            {consent === "Granted"
                                                                ? t("Withdraw Consent")
                                                                : t("Refuse Consent")}

                                                        </button>

                                                    </div>

                                                </div>

                                                <div
                                                    className={`mt-5 flex items-start gap-3 rounded-xl p-4 ${eligible
                                                            ? "bg-emerald-50 text-emerald-800"
                                                            : "bg-slate-100 text-slate-700"
                                                        }`}
                                                >

                                                    {eligible ? (
                                                        <ShieldCheck size={22} />
                                                    ) : (
                                                        <LockKeyhole size={22} />
                                                    )}

                                                    <div>

                                                        <p className="text-sm font-bold">
                                                            {eligible
                                                                ? t("Eligible for simulated access")
                                                                : t("Simulated access blocked")}
                                                        </p>

                                                        <p className="mt-1 text-xs">
                                                            Community approval, category
                                                            permission and request-specific
                                                            consent are all required.
                                                        </p>

                                                    </div>

                                                </div>

                                            <AccessExpiration request={request} />
</article>

                                        );
                                    })}

                                </div>

                            )}

                        </section>

                        {/* General consent preferences */}
                        <section
                            id="consent"
                            className="mt-8 scroll-mt-28 rounded-2xl border border-[#dce7e1] bg-white p-5 md:p-8"
                        >

                            <h2 className="text-2xl font-bold text-[#064e3b]">{t("My Consent Preferences")}</h2>

                            <p className="mt-2 text-sm text-slate-500">
                                General category preferences do not
                                automatically authorize individual requests.
                            </p>

                            <div className="mt-6 divide-y divide-slate-100">

                                {permissions.map((permission) => (

                                    <div
                                        key={permission.id}
                                        className="flex items-center justify-between gap-5 py-6"
                                    >

                                        <div className="min-w-0">

                                            <h3 className="font-semibold text-slate-800">
                                                {t(permission.title)}
                                            </h3>

                                            <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-500">
                                                {t(permission.description)}
                                            </p>

                                            <span
                                                className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${permission.allowed
                                                        ? "bg-emerald-50 text-emerald-700"
                                                        : "bg-slate-100 text-slate-600"
                                                    }`}
                                            >
                                                {permission.allowed
                                                    ? t("Allowed")
                                                    : t("Not allowed")}
                                            </span>

                                        </div>

                                        <button
                                            type="button"
                                            role="switch"
                                            aria-checked={permission.allowed}
                                            aria-label={permission.title}
                                            disabled={!loaded}
                                            onClick={() =>
                                                togglePermission(permission.id)
                                            }
                                            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${permission.allowed
                                                    ? "bg-[#0d9488]"
                                                    : "bg-slate-300"
                                                }`}
                                        >

                                            <span
                                                className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${permission.allowed
                                                        ? "left-6"
                                                        : "left-1"
                                                    }`}
                                            />

                                        </button>

                                    </div>

                                ))}

                            </div>

                            <div className="mt-4 rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
                                Disabling a category blocks simulated
                                access for related requests. Withdrawing
                                consent does not erase previously shared
                                information or trained AI models.
                            </div>

                        </section>

                        {/* Activity history */}
                        <section
                            id="activity"
                            className="mt-8 scroll-mt-28 rounded-2xl border border-[#dce7e1] bg-white p-5 md:p-8"
                        >

                            <div className="flex items-center gap-3">

                                <History size={24} className="text-teal-700" />

                                <h2 className="text-2xl font-bold text-[#064e3b]">{t("Activity History")}</h2>

                            </div>

                            <p className="mt-2 text-sm text-slate-500">
                                {activity.length} recorded consent changes.
                            </p>

                            {activity.length === 0 ? (

                                <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-8 text-center">

                                    <Clock
                                        size={30}
                                        className="mx-auto text-slate-400"
                                    />

                                    <p className="mt-3 text-sm text-slate-500">
                                        No consent changes recorded yet.
                                    </p>

                                </div>

                            ) : (

                                <div className="mt-6 divide-y divide-slate-100">

                                    {activity.map((item) => (

                                        <div
                                            key={item.id}
                                            className="flex items-start gap-4 py-4"
                                        >

                                            <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-700">
                                                <ShieldCheck size={19} />
                                            </div>

                                            <div>

                                                <p className="text-sm font-semibold text-slate-800">
                                                    {t(item.title)}
                                                </p>

                                                <p className="mt-1 text-xs text-slate-500">
                                                    {item.date}
                                                </p>

                                            </div>

                                        </div>

                                    ))}

                                </div>

                            )}

                        </section>

                        <section className="mt-8 flex items-start gap-4 rounded-2xl bg-[#e5f3ed] p-6">

                            <Users
                                size={28}
                                className="shrink-0 text-[#064e3b]"
                            />

                            <div>

                                <h3 className="font-bold text-[#064e3b]">
                                    Community-led governance
                                </h3>

                                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                    Your individual choices remain independent
                                    of community governance decisions.
                                </p>

                            </div>

                        </section>

                        <footer className="py-8 text-center text-xs text-slate-500">
                            AfriConsent © 2026 — Independent public-interest
                            technology prototype.
                        </footer>

                    </div>

                </div>

            </div>

        </main>
    );
}
