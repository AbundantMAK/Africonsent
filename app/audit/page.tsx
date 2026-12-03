
"use client";

import AccessExpiration from "@/components/access-expiration";
import { useLanguage } from "@/components/language-provider";
import LanguageSwitcher from "@/components/language-switcher";
import { useEffect, useState } from "react";
import Link from "next/link";

import {
    ShieldCheck,
    LayoutDashboard,
    History,
    FileText,
    Users,
    LockKeyhole,
    ArrowLeft,
    Download,
    Search,
    RefreshCw,
    Clock,
    CheckCircle,
    Database,
    Info,
} from "lucide-react";

import {
    getRequests,
    getPermissions,
    getActivity,
    getConsentStatus,
    hasCategoryPermission,
    isAccessEligible,
    subscribeToUpdates,
} from "@/lib/consent-store";

import type {
    ResearchRequest,
    Permission,
} from "@/lib/consent-store";

type EventCategory =
    | "Research"
    | "Governance"
    | "Individual Consent";

type AuditEvent = {
    id: string;
    category: EventCategory;
    actor: string;
    title: string;
    description: string;
    date: string;
};

type GovernanceActivity = {
    id: string;
    requestId: string;
    title: string;
    decision: string;
    reason: string;
    date: string;
};

const GOVERNANCE_KEY =
    "africonsent-governance-activity";

const categoryStyles: Record<EventCategory, string> = {
    Research: "bg-blue-50 text-blue-700",
    Governance: "bg-purple-50 text-purple-700",
    "Individual Consent": "bg-emerald-50 text-emerald-700",
};

function getGovernanceActivity(): GovernanceActivity[] {
    const saved = localStorage.getItem(GOVERNANCE_KEY);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
        throw new Error("Invalid governance activity data.");
    }

    return parsed;
}

function formatDate(value: string) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value || "Date unavailable";
    }

    return date.toLocaleString();
}

function timestamp(value: string) {
    const result = new Date(value).getTime();

    return Number.isNaN(result) ? 0 : result;
}

function csvCell(value: string) {
    let safeValue = String(value ?? "");

    // Reduce spreadsheet formula injection risks.
    if (/^[\s\uFEFF]*[=+\-@]/.test(safeValue)) {
        safeValue = "'" + safeValue;
    }

    return `"${safeValue.replace(/"/g, '""')}"`;
}

export default function AuditPage() {
  const { t } = useLanguage();

    const [requests, setRequests] =
        useState<ResearchRequest[]>([]);

    const [permissions, setPermissions] =
        useState<Permission[]>([]);

    const [events, setEvents] =
        useState<AuditEvent[]>([]);

    const [filter, setFilter] = useState("All");
    const [search, setSearch] = useState("");
    const [loaded, setLoaded] = useState(false);
    const [message, setMessage] = useState("");

    function refreshData() {
        try {
            const currentRequests = getRequests();
            const currentPermissions = getPermissions();
            const consentActivity = getActivity();
            const governanceActivity =
                getGovernanceActivity();

            const researchEvents: AuditEvent[] =
                currentRequests.map((request) => ({
                    id: `research-${request.id}`,
                    category: "Research",
                    actor: request.organization,
                    title: "Research request submitted",
                    description: `${request.title} — ${request.category}`,
                    date: request.createdAt,
                }));

            const governanceEvents: AuditEvent[] =
                governanceActivity.map((item) => ({
                    id: `governance-${item.id}`,
                    category: "Governance",
                    actor: "Demo community representative",
                    title: `Research proposal ${item.decision.toLowerCase()}`,
                    description: `${item.title}. Reason: ${item.reason}`,
                    date: item.date,
                }));

            const consentEvents: AuditEvent[] =
                consentActivity.map((item) => ({
                    id: `consent-${item.id}`,
                    category: "Individual Consent",
                    actor: "Amina — demo community member",
                    title: item.title,
                    description:
                        "Individual consent or category permission updated.",
                    date: item.date,
                }));

            const combinedEvents = [
                ...researchEvents,
                ...governanceEvents,
                ...consentEvents,
            ].sort(
                (a, b) => timestamp(b.date) - timestamp(a.date)
            );

            setRequests(currentRequests);
            setPermissions(currentPermissions);
            setEvents(combinedEvents);
            setLoaded(true);
            setMessage("");
        } catch {
            setLoaded(false);

            setMessage(
                "Unable to load the complete demonstration activity history."
            );
        }
    }

    useEffect(() => {
        refreshData();

        return subscribeToUpdates(refreshData);
    }, []);

    const approvedCount = requests.filter(
        (request) => request.status === "Approved"
    ).length;

    const eligibleCount = loaded
        ? requests.filter((request) =>
            isAccessEligible(request, permissions)
        ).length
        : 0;

    const blockedCount = loaded
        ? requests.length - eligibleCount
        : 0;

    const filteredEvents = events.filter((event) => {
        const matchesCategory =
            filter === "All" || event.category === filter;

        const query = search.trim().toLowerCase();

        const matchesSearch =
            !query ||
            [
                event.title,
                event.description,
                event.actor,
                event.category,
                event.date,
            ]
                .join(" ")
                .toLowerCase()
                .includes(query);

        return matchesCategory && matchesSearch;
    });

    function downloadReport() {
        if (!loaded || filteredEvents.length === 0) return;

        const headers = [
            "Date",
            "Category",
            "Actor",
            "Event",
            "Description",
        ];

        const rows = filteredEvents.map((event) => [
            event.date,
            event.category,
            event.actor,
            event.title,
            event.description,
        ]);

        const csv = [headers, ...rows]
            .map((row) => row.map(csvCell).join(","))
            .join("\r\n");

        const blob = new Blob(["\uFEFF", csv], {
            type: "text/csv;charset=utf-8;",
        });

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = `africonsent-activity-${new Date()
            .toISOString()
            .slice(0, 10)}.csv`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        window.setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);

        setMessage("Demonstration activity report prepared.");
    }

    const stats = [
        {
            title: "Recorded events",
            value: events.length,
            icon: History,
            color: "text-teal-700",
            background: "bg-teal-50",
        },
        {
            title: "Research requests",
            value: requests.length,
            icon: FileText,
            color: "text-blue-700",
            background: "bg-blue-50",
        },
        {
            title: "Eligible requests",
            value: eligibleCount,
            icon: ShieldCheck,
            color: "text-emerald-700",
            background: "bg-emerald-50",
        },
        {
            title: "Blocked requests",
            value: blockedCount,
            icon: LockKeyhole,
            color: "text-amber-700",
            background: "bg-amber-50",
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

                        <span className="hidden text-sm text-slate-500 sm:block">{t("Accountability Workspace")}</span>

                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-[#064e3b]">
                            AC
                        </div>

                    </div>

                </div>
            </header>

            <div className="flex min-h-[calc(100vh-73px)] flex-col md:flex-row">

                {/* Sidebar */}
                <aside className="w-full bg-[#064e3b] p-5 text-white md:w-64 md:shrink-0">

                    <p className="mb-5 text-xs font-semibold tracking-widest text-emerald-200">{t("ACCOUNTABILITY WORKSPACE")}</p>

                    <nav className="flex flex-wrap gap-2 md:flex-col">

                        <a
                            href="#overview"
                            className="flex items-center gap-3 rounded-lg bg-white/15 px-4 py-3 text-sm font-medium"
                        >
                            <LayoutDashboard size={19} />{t("Overview")}</a>

                        <a
                            href="#timeline"
                            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-emerald-100 hover:bg-white/10"
                        >
                            <History size={19} />{t("Activity Timeline")}</a>

                        <a
                            href="#access"
                            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-emerald-100 hover:bg-white/10"
                        >
                            <ShieldCheck size={19} />{t("Access Overview")}</a>

                        <a
                            href="#reports"
                            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-emerald-100 hover:bg-white/10"
                        >
                            <Download size={19} />{t("Reports")}</a>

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
                            href="/governance"
                            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-emerald-100 hover:bg-white/10"
                        >
                            <Database size={19} />{t("Governance Portal")}</Link>

                        <Link
                            href="/"
                            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-emerald-100 hover:bg-white/10"
                        >
                            <ArrowLeft size={19} />{t("Back to Home")}</Link>

                    </nav>

                    <div className="mt-12 hidden rounded-xl border border-white/15 bg-white/10 p-4 md:block">

                        <History size={24} className="text-emerald-200" />

                        <p className="mt-3 text-sm font-semibold">{t("Transparency builds trust.")}</p>

                        <p className="mt-2 text-xs leading-relaxed text-emerald-100">
                            Understand how research proposals,
                            governance decisions and individual
                            consent interact.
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

                                    <h1 className="text-3xl font-bold tracking-tight text-[#064e3b] md:text-4xl">{t("Transparency & Accountability")}</h1>

                                    <p className="mt-3 text-slate-600">
                                        Track research requests, governance decisions
                                        and individual consent changes in one place.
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

                                    <p className="font-semibold text-emerald-900">{t("Accountability through transparency")}</p>

                                    <p className="mt-1 text-sm leading-relaxed text-emerald-800">
                                        This dashboard combines locally stored
                                        demonstration records. It does not contain
                                        real medical records and is not a tamper-proof
                                        or independently verified audit system.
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
                                            <item.icon size={22} />
                                        </div>

                                    </div>

                                    <p className="mt-4 text-4xl font-bold text-[#064e3b]">
                                        {loaded ? item.value : "—"}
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

                        {/* Unified timeline */}
                        <section
                            id="timeline"
                            className="mt-8 scroll-mt-28 rounded-2xl border border-[#dce7e1] bg-white p-5 md:p-8"
                        >

                            <div className="flex flex-wrap items-center justify-between gap-4">

                                <div>

                                    <div className="flex items-center gap-3">

                                        <History
                                            size={25}
                                            className="text-teal-700"
                                        />

                                        <h2 className="text-2xl font-bold text-[#064e3b]">{t("Unified Activity Timeline")}</h2>

                                    </div>

                                    <p className="mt-2 text-sm text-slate-500">
                                        Available activity records across all three portals.
                                    </p>

                                </div>

                                <button
                                    type="button"
                                    onClick={downloadReport}
                                    disabled={
                                        !loaded || filteredEvents.length === 0
                                    }
                                    className="inline-flex items-center gap-2 rounded-xl bg-[#064e3b] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0d6b51] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <Download size={18} />{t("Export CSV")}</button>

                            </div>

                            {/* Search and filters */}
                            <div className="mt-7 grid gap-3 sm:grid-cols-[1fr_220px]">

                                <div className="relative">

                                    <Search
                                        size={19}
                                        className="absolute left-4 top-3.5 text-slate-400"
                                    />

                                    <input
                                        type="search"
                                        aria-label="Search activity records"
                                        placeholder={t("Search events, organizations or decisions...")}
                                        value={search}
                                        onChange={(event) =>
                                            setSearch(event.target.value)
                                        }
                                        className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                                    />

                                </div>

                                <select
                                    aria-label="Filter activity category"
                                    value={filter}
                                    onChange={(event) =>
                                        setFilter(event.target.value)
                                    }
                                    className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-600"
                                >
                                    <option value="All">{t("All activities")}</option>
                                    <option value="Research">{t("Research requests")}</option>
                                    <option value="Governance">{t("Governance decisions")}</option>
                                    <option value="Individual Consent">{t("Individual consent")}</option>
                                </select>

                            </div>

                            <p className="mt-5 text-xs text-slate-500">
                                Showing {filteredEvents.length} of{" "}
                                {events.length} recorded events
                            </p>

                            {!loaded ? (

                                <div className="mt-6 rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-600">
                                    Activity data is currently unavailable.
                                </div>

                            ) : filteredEvents.length === 0 ? (

                                <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-10 text-center">

                                    <History
                                        size={35}
                                        className="mx-auto text-slate-400"
                                    />

                                    <p className="mt-4 font-semibold text-slate-600">{t("No matching activity records")}</p>

                                    <p className="mt-2 text-sm text-slate-500">
                                        Submit research requests or update consent
                                        preferences to generate activity records.
                                    </p>

                                </div>

                            ) : (

                                <div className="mt-6 divide-y divide-slate-100">

                                    {filteredEvents.map((event) => {

                                        const EventIcon =
                                            event.category === "Research"
                                                ? FileText
                                                : event.category === "Governance"
                                                    ? Users
                                                    : ShieldCheck;

                                        return (

                                            <article
                                                key={event.id}
                                                className="flex items-start gap-4 py-6"
                                            >

                                                <div
                                                    className={`rounded-xl p-3 ${categoryStyles[event.category]}`}
                                                >
                                                    <EventIcon size={22} />
                                                </div>

                                                <div className="min-w-0 flex-1">

                                                    <div className="flex flex-wrap items-start justify-between gap-3">

                                                        <h3 className="font-semibold text-slate-800">
                                                            {t(event.title)}
                                                        </h3>

                                                        <span
                                                            className={`rounded-full px-3 py-1 text-xs font-semibold ${categoryStyles[event.category]}`}
                                                        >
                                                            {t(event.category)}
                                                        </span>

                                                    </div>

                                                    <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
                                                        {t(event.description)}
                                                    </p>

                                                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">

                                                        <span className="flex items-center gap-1.5">
                                                            <Users size={14} />
                                                            {event.actor}
                                                        </span>

                                                        <span className="flex items-center gap-1.5">
                                                            <Clock size={14} />
                                                            {formatDate(event.date)}
                                                        </span>

                                                    </div>

                                                </div>

                                            </article>

                                        );
                                    })}

                                </div>

                            )}

                        </section>

                        {/* Access overview */}
                        <section
                            id="access"
                            className="mt-8 scroll-mt-28 rounded-2xl border border-[#dce7e1] bg-white p-5 md:p-8"
                        >

                            <h2 className="text-2xl font-bold text-[#064e3b]">{t("Current Access Eligibility")}</h2>

                            <p className="mt-2 text-sm text-slate-500">
                                Review the three authorization requirements
                                for every research request.
                            </p>

                            <div className="mt-6 grid gap-4 sm:grid-cols-2">

                                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">

                                    <CheckCircle
                                        size={24}
                                        className="text-emerald-700"
                                    />

                                    <p className="mt-3 text-3xl font-bold text-emerald-900">
                                        {loaded ? approvedCount : "—"}
                                    </p>

                                    <p className="mt-1 text-sm text-emerald-800">
                                        Community-approved proposals
                                    </p>

                                </div>

                                <div className="rounded-xl border border-teal-200 bg-teal-50 p-5">

                                    <ShieldCheck
                                        size={24}
                                        className="text-teal-700"
                                    />

                                    <p className="mt-3 text-3xl font-bold text-teal-900">
                                        {loaded ? eligibleCount : "—"}
                                    </p>

                                    <p className="mt-1 text-sm text-teal-800">
                                        Requests meeting all three requirements
                                    </p>

                                </div>

                            </div>

                            {!loaded ? (

                                <p className="mt-6 text-sm text-slate-500">
                                    Current permissions could not be verified.
                                </p>

                            ) : requests.length === 0 ? (

                                <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
                                    No research requests available.
                                </div>

                            ) : (

                                <div className="mt-6 space-y-4">

                                    {requests.map((request) => {

                                        const eligible = isAccessEligible(
                                            request,
                                            permissions
                                        );

                                        const categoryAllowed =
                                            hasCategoryPermission(
                                                request,
                                                permissions
                                            );

                                        const consent =
                                            getConsentStatus(request);

                                        return (

                                            <article
                                                key={request.id}
                                                className="rounded-xl border border-slate-200 p-5"
                                            >

                                                <div className="flex flex-wrap items-start justify-between gap-3">

                                                    <div>

                                                        <h3 className="font-bold text-slate-800">
                                                            {request.title}
                                                        </h3>

                                                        <p className="mt-1 text-sm text-slate-500">
                                                            {request.organization}
                                                        </p>

                                                    </div>

                                                    <span
                                                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${eligible
                                                                ? "bg-emerald-50 text-emerald-700"
                                                                : "bg-slate-100 text-slate-600"
                                                            }`}
                                                    >
                                                        {eligible
                                                            ? t("Eligible")
                                                            : t("Blocked")}
                                                    </span>

                                                </div>

                                                <div className="mt-5 grid gap-3 sm:grid-cols-3">

                                                    <div className="rounded-lg bg-slate-50 p-3">

                                                        <p className="text-xs text-slate-500">{t("Governance")}</p>

                                                        <p
                                                            className={`mt-2 text-sm font-bold ${request.status === "Approved"
                                                                    ? "text-emerald-700"
                                                                    : request.status === "Rejected"
                                                                        ? "text-red-700"
                                                                        : "text-amber-700"
                                                                }`}
                                                        >
                                                            {t(request.status)}
                                                        </p>

                                                    </div>

                                                    <div className="rounded-lg bg-slate-50 p-3">

                                                        <p className="text-xs text-slate-500">{t("Category permission")}</p>

                                                        <p
                                                            className={`mt-2 text-sm font-bold ${categoryAllowed
                                                                    ? "text-emerald-700"
                                                                    : "text-red-700"
                                                                }`}
                                                        >
                                                            {categoryAllowed
                                                                ? t("Enabled")
                                                                : t("Disabled")}
                                                        </p>

                                                    </div>

                                                    <div className="rounded-lg bg-slate-50 p-3">

                                                        <p className="text-xs text-slate-500">{t("Individual consent")}</p>

                                                        <p
                                                            className={`mt-2 text-sm font-bold ${consent === "Granted"
                                                                    ? "text-emerald-700"
                                                                    : consent === "Pending"
                                                                        ? "text-amber-700"
                                                                        : "text-red-700"
                                                                }`}
                                                        >
                                                            {t(consent)}
                                                        </p>

                                                    </div>

                                                </div>

                                                <div
                                                    className={`mt-4 flex items-start gap-3 rounded-xl p-4 ${eligible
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

                                                        <p className="mt-1 text-xs leading-relaxed">
                                                            {eligible
                                                                ? "All three requirements are satisfied. No real health data is accessible."
                                                                : "One or more authorization requirements have not been satisfied."}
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

                        {/* Reports */}
                        <section
                            id="reports"
                            className="mt-8 scroll-mt-28 rounded-2xl border border-[#dce7e1] bg-white p-5 md:p-8"
                        >

                            <div className="flex items-center gap-3">

                                <Download
                                    size={25}
                                    className="text-teal-700"
                                />

                                <h2 className="text-2xl font-bold text-[#064e3b]">{t("Transparency Reports")}</h2>

                            </div>

                            <p className="mt-3 text-sm leading-relaxed text-slate-600">
                                Export the currently filtered activity records
                                as a CSV file for demonstration, documentation
                                and review.
                            </p>

                            <div className="mt-6 flex flex-wrap items-center justify-between gap-5 rounded-xl border border-slate-200 bg-slate-50 p-5">

                                <div className="flex items-center gap-4">

                                    <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
                                        <FileText size={28} />
                                    </div>

                                    <div>

                                        <p className="font-semibold text-slate-800">{t("Activity Report")}</p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            CSV format · {filteredEvents.length} records
                                        </p>

                                    </div>

                                </div>

                                <button
                                    type="button"
                                    onClick={downloadReport}
                                    disabled={
                                        !loaded || filteredEvents.length === 0
                                    }
                                    className="inline-flex items-center gap-2 rounded-xl bg-[#064e3b] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0d6b51] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <Download size={18} />{t("Download Report")}</button>

                            </div>

                            <div className="mt-5 rounded-xl bg-amber-50 p-4 text-xs leading-relaxed text-amber-800">
                                Reports contain fictional demonstration records
                                only. Local activity records can be modified or
                                deleted through browser storage and should not
                                be treated as legal evidence or verified security
                                audit records.
                            </div>

                        </section>

                        {/* Footer */}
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
