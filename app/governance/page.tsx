
"use client";

import AccessExpiration from "@/components/access-expiration";
import { useLanguage } from "@/components/language-provider";
import LanguageSwitcher from "@/components/language-switcher";
import { useEffect, useState } from "react";
import Link from "next/link";

import {
    ShieldCheck,
    Users,
    LayoutDashboard,
    ClipboardList,
    Clock,
    CheckCircle,
    XCircle,
    LockKeyhole,
    ArrowLeft,
    FileText,
    History,
    RefreshCw,
    Info,
} from "lucide-react";

import {
    getRequests,
    getPermissions,
    getConsentStatus,
    hasCategoryPermission,
    isAccessEligible,
    subscribeToUpdates,
    saveRequests,
    notifyUpdate,
    defaultPermissions,
} from "@/lib/consent-store";

import type {
    ResearchRequest,
    Permission,
    RequestStatus,
} from "@/lib/consent-store";

type GovernanceActivity = {
    id: string;
    requestId: string;
    title: string;
    decision: string;
    reason: string;
    date: string;
};

const ACTIVITY_KEY = "africonsent-governance-activity";

const statusStyles: Record<RequestStatus, string> = {
    Pending: "bg-amber-50 text-amber-700",
    Approved: "bg-emerald-50 text-emerald-700",
    Rejected: "bg-red-50 text-red-700",
};

function getGovernanceActivity(): GovernanceActivity[] {
    const saved = localStorage.getItem(ACTIVITY_KEY);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
        throw new Error("Invalid governance activity data.");
    }

    return parsed;
}

export default function GovernancePage() {
  const { t } = useLanguage();

    const [requests, setRequests] =
        useState<ResearchRequest[]>([]);

    const [permissions, setPermissions] =
        useState<Permission[]>(defaultPermissions);

    const [activity, setActivity] =
        useState<GovernanceActivity[]>([]);

    const [reasons, setReasons] =
        useState<Record<string, string>>({});

    const [filter, setFilter] = useState("All");
    const [message, setMessage] = useState("");
    const [loaded, setLoaded] = useState(false);

    function refreshData() {
        try {
            setRequests(getRequests());
            setPermissions(getPermissions());
            setActivity(getGovernanceActivity());
            setLoaded(true);
        } catch {
            setLoaded(false);
            setMessage("Unable to load demonstration data.");
        }
    }

    useEffect(() => {
        refreshData();

        return subscribeToUpdates(refreshData);
    }, []);

    function makeDecision(
        requestId: string,
        decision: "Approved" | "Rejected"
    ) {
        if (!loaded) return;

        const reason = reasons[requestId]?.trim();

        if (!reason) {
            setMessage("Please provide a decision reason.");
            return;
        }

        try {
            const currentRequests = getRequests();

            const request = currentRequests.find(
                (item) => item.id === requestId
            );

            if (!request || request.status !== "Pending") {
                refreshData();
                setMessage("This request is no longer pending.");
                return;
            }

            const reviewedAt = new Date().toISOString();

            const updatedRequests = currentRequests.map(
                (item) =>
                    item.id === requestId
                        ? {
                            ...item,
                            status: decision,
                            decisionReason: reason,
                            reviewedAt,
                        }
                        : item
            );

            const currentActivity = getGovernanceActivity();

            const updatedActivity: GovernanceActivity[] = [
                {
                    id: crypto.randomUUID(),
                    requestId,
                    title: request.title,
                    decision,
                    reason,
                    date: reviewedAt,
                },
                ...currentActivity,
            ];

            saveRequests(updatedRequests);

            localStorage.setItem(
                ACTIVITY_KEY,
                JSON.stringify(updatedActivity)
            );

            notifyUpdate();
            refreshData();

            setReasons((previous) => ({
                ...previous,
                [requestId]: "",
            }));

            setMessage(
                `Community decision recorded: ${decision.toLowerCase()}.`
            );
        } catch {
            refreshData();

            setMessage(
                "The decision or activity record could not be saved completely. Please review the current request status."
            );
        }
    }

    const pendingCount = requests.filter(
        (request) => request.status === "Pending"
    ).length;

    const approvedCount = requests.filter(
        (request) => request.status === "Approved"
    ).length;

    const rejectedCount = requests.filter(
        (request) => request.status === "Rejected"
    ).length;

    const eligibleCount = loaded
        ? requests.filter((request) =>
            isAccessEligible(request, permissions)
        ).length
        : 0;

    const filteredRequests =
        filter === "All"
            ? requests
            : requests.filter(
                (request) => request.status === filter
            );

    const stats = [
        {
            title: "Pending review",
            value: pendingCount,
            icon: Clock,
            color: "text-amber-700",
            background: "bg-amber-50",
        },
        {
            title: "Community approved",
            value: approvedCount,
            icon: CheckCircle,
            color: "text-emerald-700",
            background: "bg-emerald-50",
        },
        {
            title: "Rejected",
            value: rejectedCount,
            icon: XCircle,
            color: "text-red-700",
            background: "bg-red-50",
        },
        {
            title: "Eligible requests",
            value: eligibleCount,
            icon: ShieldCheck,
            color: "text-teal-700",
            background: "bg-teal-50",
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
                        <span className="hidden text-sm text-slate-500 sm:block">{t("Community Representative")}</span>

                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-[#064e3b]">
                            CG
                        </div>
                    </div>

                </div>
            </header>

            <div className="flex min-h-[calc(100vh-73px)] flex-col md:flex-row">

                {/* Sidebar */}
                <aside className="w-full bg-[#064e3b] p-5 text-white md:w-64 md:shrink-0">

                    <p className="mb-5 text-xs font-semibold tracking-widest text-emerald-200">{t("GOVERNANCE WORKSPACE")}</p>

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
                            <ClipboardList size={19} />{t("Review Requests")}{pendingCount > 0 && (
                                <span className="ml-auto rounded-full bg-emerald-200 px-2 py-0.5 text-xs font-bold text-[#064e3b]">
                                    {pendingCount}
                                </span>
                            )}
                        </a>

                        <a
                            href="#permissions"
                            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-emerald-100 hover:bg-white/10"
                        >
                            <ShieldCheck size={19} />{t("Consent Overview")}</a>

                        <a
                            href="#activity"
                            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-emerald-100 hover:bg-white/10"
                        >
                            <History size={19} />{t("Decision History")}</a>

                        <Link
                            href="/community"
                            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-emerald-100 hover:bg-white/10"
                        >
                            <Users size={19} />{t("Community Portal")}</Link>

                        <Link
                            href="/researcher"
                            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-emerald-100 hover:bg-white/10"
                        >
                            <FileText size={19} />{t("Researcher Portal")}</Link>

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

                        <Users size={25} className="text-emerald-200" />

                        <p className="mt-3 text-sm font-semibold">{t("Community-led decisions")}</p>

                        <p className="mt-2 text-xs leading-relaxed text-emerald-100">
                            Community approval must never override an
                            individual&apos;s refusal to consent.
                        </p>

                    </div>

                </aside>

                {/* Main content */}
                <div className="min-w-0 flex-1 p-5 md:p-10">

                    <div className="mx-auto max-w-6xl">

                        {/* Overview */}
                        <section id="overview" className="scroll-mt-28">

                            <div className="flex flex-wrap items-start justify-between gap-4">

                                <div>
                                    <div className="mb-4 inline-flex rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-800">{t("Demonstration Mode")}</div>

                                    <h1 className="text-3xl font-bold tracking-tight text-[#064e3b] md:text-4xl">{t("Community Governance")}</h1>

                                    <p className="mt-3 text-slate-600">
                                        Review research proposals and oversee
                                        responsible data usage.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={refreshData}
                                    className="inline-flex items-center gap-2 rounded-xl border border-[#dce7e1] bg-white px-4 py-3 text-sm font-semibold text-[#064e3b] hover:bg-emerald-50"
                                >
                                    <RefreshCw size={17} />{t("Refresh Data")}</button>

                            </div>

                            <div className="mt-7 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">

                                <Info
                                    size={22}
                                    className="mt-0.5 shrink-0 text-emerald-700"
                                />

                                <div>
                                    <p className="font-semibold text-emerald-900">
                                        Three independent requirements
                                    </p>

                                    <p className="mt-1 text-sm leading-relaxed text-emerald-800">
                                        Simulated access requires community
                                        approval, an enabled category permission,
                                        and request-specific individual consent.
                                        No real health records are accessed.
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

                                        <div
                                            className={`rounded-lg p-2 ${item.background} ${item.color}`}
                                        >
                                            <item.icon size={21} />
                                        </div>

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

                        {/* Research requests */}
                        <section
                            id="requests"
                            className="mt-8 scroll-mt-28 rounded-2xl border border-[#dce7e1] bg-white p-5 md:p-8"
                        >

                            <div className="flex flex-wrap items-center justify-between gap-4">

                                <div>
                                    <h2 className="text-2xl font-bold text-[#064e3b]">{t("Research Access Requests")}</h2>

                                    <p className="mt-2 text-sm text-slate-500">
                                        Assess the purpose, benefit and conditions
                                        of each submitted request.
                                    </p>
                                </div>

                                <select
                                    aria-label="Filter research requests"
                                    value={filter}
                                    onChange={(event) =>
                                        setFilter(event.target.value)
                                    }
                                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm"
                                >
                                    <option value="All">{t("All")}</option>
                                    <option value="Pending">{t("Pending")}</option>
                                    <option value="Approved">{t("Approved")}</option>
                                    <option value="Rejected">{t("Rejected")}</option>
                                </select>

                            </div>

                            {filteredRequests.length === 0 ? (

                                <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-10 text-center">

                                    <ClipboardList
                                        size={35}
                                        className="mx-auto text-slate-400"
                                    />

                                    <p className="mt-4 font-semibold text-slate-600">{t("No matching requests")}</p>

                                    <p className="mt-2 text-sm text-slate-500">
                                        Requests submitted through the researcher
                                        portal will appear here.
                                    </p>

                                    <Link
                                        href="/researcher"
                                        className="mt-5 inline-flex rounded-lg bg-[#064e3b] px-5 py-3 text-sm font-semibold text-white"
                                    >{t("Open Researcher Portal")}</Link>

                                </div>

                            ) : (

                                <div className="mt-6 space-y-5">

                                    {filteredRequests.map((request) => {
                                        const consent = getConsentStatus(request);

                                        const categoryAllowed =
                                            loaded &&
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
                                                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[request.status]}`}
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

                                                <div className="mt-6 space-y-5">

                                                    <div>
                                                        <h4 className="text-sm font-semibold text-slate-800">{t("Research Purpose")}</h4>

                                                        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
                                                            {request.purpose}
                                                        </p>
                                                    </div>

                                                    <div>
                                                        <h4 className="text-sm font-semibold text-slate-800">{t("Expected Community Benefit")}</h4>

                                                        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
                                                            {request.benefit}
                                                        </p>
                                                    </div>

                                                </div>

                                                {/* Category permission */}
                                                <div
                                                    className={`mt-6 flex items-start gap-3 rounded-xl border p-4 ${categoryAllowed
                                                            ? "border-emerald-200 bg-emerald-50"
                                                            : "border-red-200 bg-red-50"
                                                        }`}
                                                >

                                                    {categoryAllowed ? (
                                                        <ShieldCheck
                                                            size={22}
                                                            className="shrink-0 text-emerald-700"
                                                        />
                                                    ) : (
                                                        <LockKeyhole
                                                            size={22}
                                                            className="shrink-0 text-red-700"
                                                        />
                                                    )}

                                                    <div>
                                                        <p className="text-sm font-semibold">
                                                            {!loaded
                                                                ? "Permission unavailable"
                                                                : categoryAllowed
                                                                    ? t("Category permission enabled")
                                                                    : t("Category permission disabled")}
                                                        </p>

                                                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                                            General category preferences do
                                                            not automatically authorize
                                                            individual research requests.
                                                        </p>
                                                    </div>

                                                </div>

                                                {/* Request-specific consent */}
                                                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">

                                                    <div className="flex flex-wrap items-center justify-between gap-3">

                                                        <p className="text-sm font-semibold">{t("Request-specific individual consent")}</p>

                                                        <span
                                                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${consent === "Granted"
                                                                    ? "bg-emerald-100 text-emerald-800"
                                                                    : consent === "Pending"
                                                                        ? "bg-amber-100 text-amber-800"
                                                                        : "bg-red-100 text-red-800"
                                                                }`}
                                                        >
                                                            {loaded ? consent : t("Unavailable")}
                                                        </span>

                                                    </div>

                                                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                                                        Only the community member can grant,
                                                        refuse or withdraw consent for this
                                                        request within the demonstration.
                                                    </p>

                                                    {request.consentUpdatedAt && (
                                                        <p className="mt-3 text-xs text-slate-500">
                                                            Last updated{" "}
                                                            {new Date(
                                                                request.consentUpdatedAt
                                                            ).toLocaleString()}
                                                        </p>
                                                    )}

                                                </div>

                                                {/* Governance decision controls */}
                                                {request.status === "Pending" ? (

                                                    <div className="mt-6 border-t border-slate-100 pt-6">

                                                        <label className="block text-sm font-semibold text-slate-800">{t("Decision Reason")}<textarea
                                                                rows={3}
                                                                maxLength={2000}
                                                                value={reasons[request.id] || ""}
                                                                onChange={(event) =>
                                                                    setReasons((previous) => ({
                                                                        ...previous,
                                                                        [request.id]: event.target.value,
                                                                    }))
                                                                }
                                                                placeholder="Explain why this proposal should be approved or rejected..."
                                                                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                                                            />

                                                        </label>

                                                        <div className="mt-4 flex flex-wrap gap-3">

                                                            <button
                                                                type="button"
                                                                disabled={
                                                                    !loaded ||
                                                                    !reasons[request.id]?.trim()
                                                                }
                                                                onClick={() =>
                                                                    makeDecision(
                                                                        request.id,
                                                                        "Approved"
                                                                    )
                                                                }
                                                                className="inline-flex items-center gap-2 rounded-xl bg-[#064e3b] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0d6b51] disabled:cursor-not-allowed disabled:opacity-40"
                                                            >
                                                                <CheckCircle size={18} />{t("Approve Proposal")}</button>

                                                            <button
                                                                type="button"
                                                                disabled={
                                                                    !loaded ||
                                                                    !reasons[request.id]?.trim()
                                                                }
                                                                onClick={() =>
                                                                    makeDecision(
                                                                        request.id,
                                                                        "Rejected"
                                                                    )
                                                                }
                                                                className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                                                            >
                                                                <XCircle size={18} />{t("Reject Proposal")}</button>

                                                        </div>

                                                    </div>

                                                ) : (

                                                    <div className="mt-6 rounded-xl bg-slate-50 p-4">

                                                        <p className="text-sm font-semibold">{t("Recorded Governance Decision")}</p>

                                                        <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-600">
                                                            {request.decisionReason ||
                                                                "No reason recorded."}
                                                        </p>

                                                        {request.reviewedAt && (
                                                            <p className="mt-3 text-xs text-slate-500">
                                                                Reviewed{" "}
                                                                {new Date(
                                                                    request.reviewedAt
                                                                ).toLocaleString()}
                                                            </p>
                                                        )}

                                                    </div>

                                                )}

                                                {/* Final access eligibility */}
                                                <div
                                                    className={`mt-5 flex items-start gap-3 rounded-xl p-4 ${eligible
                                                            ? "bg-emerald-50 text-emerald-800"
                                                            : "bg-slate-100 text-slate-700"
                                                        }`}
                                                >

                                                    {eligible ? (
                                                        <ShieldCheck
                                                            size={22}
                                                            className="shrink-0"
                                                        />
                                                    ) : (
                                                        <LockKeyhole
                                                            size={22}
                                                            className="shrink-0"
                                                        />
                                                    )}

                                                    <div>
                                                        <p className="text-sm font-bold">
                                                            {eligible
                                                                ? t("Eligible for simulated access")
                                                                : t("Simulated access blocked")}
                                                        </p>

                                                        <p className="mt-1 text-xs">
                                                            {eligible
                                                                ? "All three consent requirements are satisfied."
                                                                : "Community approval, category permission and request-specific consent are all required."}
                                                        </p>
                                                    </div>

                                                </div>

                                                <p className="mt-4 text-xs text-slate-400">
                                                    Submitted{" "}
                                                    {new Date(
                                                        request.createdAt
                                                    ).toLocaleString()}
                                                </p>

                                            <AccessExpiration request={request} />
</article>

                                        );
                                    })}

                                </div>

                            )}

                        </section>

                        {/* Consent overview */}
                        <section
                            id="permissions"
                            className="mt-8 scroll-mt-28 rounded-2xl border border-[#dce7e1] bg-white p-5 md:p-8"
                        >

                            <h2 className="text-2xl font-bold text-[#064e3b]">{t("Individual Consent Overview")}</h2>

                            <p className="mt-2 text-sm text-slate-500">
                                Read-only category preferences from the
                                community member portal.
                            </p>

                            <div className="mt-6 divide-y divide-slate-100">

                                {permissions.map((permission) => (

                                    <div
                                        key={permission.id}
                                        className="flex flex-wrap items-center justify-between gap-3 py-5"
                                    >

                                        <div>
                                            <p className="font-semibold text-slate-800">
                                                {t(permission.title)}
                                            </p>

                                            <p className="mt-1 text-sm text-slate-500">
                                                {t(permission.description)}
                                            </p>
                                        </div>

                                        <span
                                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${loaded && permission.allowed
                                                    ? "bg-emerald-50 text-emerald-700"
                                                    : "bg-slate-100 text-slate-600"
                                                }`}
                                        >
                                            {!loaded
                                                ? t("Unavailable")
                                                : permission.allowed
                                                    ? t("Enabled")
                                                    : t("Disabled")}
                                        </span>

                                    </div>

                                ))}

                            </div>

                            <div className="mt-4 rounded-xl bg-[#e5f3ed] p-4 text-sm text-[#064e3b]">
                                Governance representatives cannot change
                                individual consent preferences through this
                                interface.
                            </div>

                        </section>

                        {/* Governance history */}
                        <section
                            id="activity"
                            className="mt-8 scroll-mt-28 rounded-2xl border border-[#dce7e1] bg-white p-5 md:p-8"
                        >

                            <div className="flex items-center gap-3">

                                <History size={24} className="text-teal-700" />

                                <h2 className="text-2xl font-bold text-[#064e3b]">{t("Governance Decision History")}</h2>

                            </div>

                            <p className="mt-2 text-sm text-slate-500">
                                Local records of community governance decisions.
                            </p>

                            {activity.length === 0 ? (

                                <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-8 text-center">

                                    <Clock
                                        size={30}
                                        className="mx-auto text-slate-400"
                                    />

                                    <p className="mt-3 text-sm text-slate-500">
                                        No governance decisions recorded yet.
                                    </p>

                                </div>

                            ) : (

                                <div className="mt-6 divide-y divide-slate-100">

                                    {activity.map((item) => (

                                        <div
                                            key={item.id}
                                            className="flex items-start gap-4 py-5"
                                        >

                                            <div
                                                className={`rounded-lg p-2.5 ${item.decision === "Approved"
                                                        ? "bg-emerald-50 text-emerald-700"
                                                        : "bg-red-50 text-red-700"
                                                    }`}
                                            >

                                                {item.decision === "Approved" ? (
                                                    <CheckCircle size={20} />
                                                ) : (
                                                    <XCircle size={20} />
                                                )}

                                            </div>

                                            <div className="min-w-0">

                                                <p className="text-sm font-semibold text-slate-800">
                                                    {item.decision}: {t(item.title)}
                                                </p>

                                                <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-600">
                                                    {item.reason}
                                                </p>

                                                <p className="mt-2 text-xs text-slate-500">
                                                    {new Date(item.date).toLocaleString()}
                                                </p>

                                            </div>

                                        </div>

                                    ))}

                                </div>

                            )}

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
