
"use client";

import AccessExpiration from "@/components/access-expiration";
import { useLanguage } from "@/components/language-provider";
import LanguageSwitcher from "@/components/language-switcher";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";

import {
    ShieldCheck,
    LayoutDashboard,
    FileText,
    Plus,
    Clock,
    CheckCircle,
    XCircle,
    ArrowLeft,
    LockKeyhole,
    Send,
    ClipboardList,
    Info,
    Users,
    RefreshCw,
} from "lucide-react";

import {
    getRequests,
    getPermissions,
    getConsentStatus,
    hasCategoryPermission,
    isAccessEligible,
    subscribeToUpdates,
    saveRequests,
} from "@/lib/consent-store";

import type {
    ResearchRequest,
    Permission,
    RequestStatus,
} from "@/lib/consent-store";

const emptyForm = {
    title: "",
    organization: "",
    purpose: "",
    category: "Community health research",
    benefit: "",
    duration: "30 days",
};

const statusStyles: Record<RequestStatus, string> = {
    Pending: "bg-amber-50 text-amber-700",
    Approved: "bg-emerald-50 text-emerald-700",
    Rejected: "bg-red-50 text-red-700",
};

const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100";

export default function ResearcherPage() {
  const { t } = useLanguage();

    const [requests, setRequests] =
        useState<ResearchRequest[]>([]);

    const [permissions, setPermissions] =
        useState<Permission[]>([]);

    const [form, setForm] = useState(emptyForm);
    const [loaded, setLoaded] = useState(false);
    const [message, setMessage] = useState("");
    const [filter, setFilter] = useState("All");
    const [confirmed, setConfirmed] = useState(false);

    function refreshData() {
        try {
            setRequests(getRequests());
            setPermissions(getPermissions());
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

    function updateField(
        field: keyof typeof emptyForm,
        value: string
    ) {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    }

    function submitRequest(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!loaded) return;

        if (
            !form.title.trim() ||
            !form.organization.trim() ||
            !form.purpose.trim() ||
            !form.benefit.trim()
        ) {
            setMessage("Please complete all required fields.");
            return;
        }

        if (!confirmed) {
            setMessage(
                "Please confirm that you are using fictional information only."
            );
            return;
        }

        try {
            const newRequest: ResearchRequest = {
                id: crypto.randomUUID(),
                title: form.title.trim(),
                organization: form.organization.trim(),
                purpose: form.purpose.trim(),
                category: form.category,
                benefit: form.benefit.trim(),
                duration: form.duration,
                status: "Pending",
                individualConsent: "Pending",
                createdAt: new Date().toISOString(),
            };

            const existing = getRequests();

            const nextRequests = [
                newRequest,
                ...existing,
            ];

            saveRequests(nextRequests);

            refreshData();
            setForm({ ...emptyForm });
            setConfirmed(false);
            setFilter("All");

            setMessage(
                "Request submitted successfully. It is now visible in both the community and governance portals."
            );
        } catch {
            setMessage(
                "The request could not be saved. Please check your browser storage and try again."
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

    const filteredRequests = requests.filter((request) => {
        if (filter === "All") return true;

        if (filter === "Eligible") {
            return (
                loaded &&
                isAccessEligible(request, permissions)
            );
        }

        return request.status === filter;
    });

    const stats = [
        {
            title: "Total requests",
            value: requests.length,
            icon: ClipboardList,
            color: "text-teal-700",
            background: "bg-teal-50",
        },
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

                        <span className="hidden text-sm text-slate-500 sm:block">{t("Researcher")}</span>

                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-[#064e3b]">
                            RS
                        </div>

                    </div>

                </div>
            </header>

            <div className="flex min-h-[calc(100vh-73px)] flex-col md:flex-row">

                {/* Sidebar */}
                <aside className="w-full bg-[#064e3b] p-5 text-white md:w-64 md:shrink-0">

                    <p className="mb-5 text-xs font-semibold tracking-widest text-emerald-200">{t("RESEARCHER WORKSPACE")}</p>

                    <nav className="flex flex-wrap gap-2 md:flex-col">

                        <a
                            href="#overview"
                            className="flex items-center gap-3 rounded-lg bg-white/15 px-4 py-3 text-sm font-medium"
                        >
                            <LayoutDashboard size={19} />{t("Overview")}</a>

                        <a
                            href="#new-request"
                            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-emerald-100 hover:bg-white/10"
                        >
                            <Plus size={19} />{t("New Request")}</a>

                        <a
                            href="#requests"
                            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-emerald-100 hover:bg-white/10"
                        >
                            <FileText size={19} />{t("My Requests")}</a>

                        <Link
                            href="/community"
                            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-emerald-100 hover:bg-white/10"
                        >
                            <ShieldCheck size={19} />{t("Community Portal")}</Link>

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

                        <LockKeyhole
                            size={24}
                            className="text-emerald-200"
                        />

                        <p className="mt-3 text-sm font-semibold">{t("Responsible research")}</p>

                        <p className="mt-2 text-xs leading-relaxed text-emerald-100">
                            Research must respect community governance,
                            individual consent and clearly defined purposes.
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

                                    <h1 className="text-3xl font-bold tracking-tight text-[#064e3b] md:text-4xl">{t("Researcher Dashboard")}</h1>

                                    <p className="mt-3 text-slate-600">
                                        Submit and track responsible data access requests.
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

                                    <p className="font-semibold text-emerald-900">{t("Consent comes first.")}</p>

                                    <p className="mt-1 text-sm leading-relaxed text-emerald-800">
                                        Community approval, category permission
                                        and request-specific individual consent
                                        are all required for simulated access.
                                        Use fictional information only.
                                    </p>

                                </div>

                            </div>

                        </section>

                        {/* Statistics */}
                        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">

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
                                            <item.icon size={20} />
                                        </div>

                                    </div>

                                    <p className="mt-4 text-4xl font-bold text-[#064e3b]">
                                        {item.value}
                                    </p>

                                </article>

                            ))}

                        </div>

                        {/* Request form */}
                        <section
                            id="new-request"
                            className="mt-8 scroll-mt-28 rounded-2xl border border-[#dce7e1] bg-white p-5 md:p-8"
                        >

                            <div className="flex items-center gap-3">

                                <div className="rounded-xl bg-emerald-50 p-3 text-teal-700">
                                    <FileText size={25} />
                                </div>

                                <div>

                                    <h2 className="text-2xl font-bold text-[#064e3b]">{t("New Data Access Request")}</h2>

                                    <p className="mt-1 text-sm text-slate-500">
                                        Explain what you need, why, and who benefits.
                                    </p>

                                </div>

                            </div>

                            <form
                                onSubmit={submitRequest}
                                className="mt-8 space-y-6"
                            >

                                <div className="grid gap-6 md:grid-cols-2">

                                    <label className="block text-sm font-semibold">{t("Research project title *")}<input
                                            required
                                            maxLength={150}
                                            value={form.title}
                                            onChange={(event) =>
                                                updateField(
                                                    "title",
                                                    event.target.value
                                                )
                                            }
                                            placeholder="e.g. Community wellbeing study"
                                            className={inputClass}
                                        />

                                    </label>

                                    <label className="block text-sm font-semibold">{t("Organization *")}<input
                                            required
                                            maxLength={150}
                                            value={form.organization}
                                            onChange={(event) =>
                                                updateField(
                                                    "organization",
                                                    event.target.value
                                                )
                                            }
                                            placeholder="Fictional research organization"
                                            className={inputClass}
                                        />

                                    </label>

                                </div>

                                <div className="grid gap-6 md:grid-cols-2">

                                    <label className="block text-sm font-semibold">{t("Data usage category *")}<select
                                            value={form.category}
                                            onChange={(event) =>
                                                updateField(
                                                    "category",
                                                    event.target.value
                                                )
                                            }
                                            className={inputClass}
                                        >
                                            <option value="Community health research">{t("Community health research")}</option>
                                            <option value="AI model development">{t("AI model development")}</option>
                                            <option value="Third-party data sharing">{t("Third-party data sharing")}</option>
                                        </select>

                                    </label>

                                    <label className="block text-sm font-semibold">{t("Requested access duration *")}<select
                                            value={form.duration}
                                            onChange={(event) =>
                                                updateField(
                                                    "duration",
                                                    event.target.value
                                                )
                                            }
                                            className={inputClass}
                                        >
                                            <option value="30 days">{t("30 days")}</option>
                                            <option value="90 days">{t("90 days")}</option>
                                            <option value="6 months">{t("6 months")}</option>
                                            <option value="12 months">{t("12 months")}</option>
                                        </select>

                                    </label>

                                </div>

                                <label className="block text-sm font-semibold">{t("Research purpose *")}<textarea
                                        required
                                        rows={4}
                                        maxLength={2000}
                                        value={form.purpose}
                                        onChange={(event) =>
                                            updateField(
                                                "purpose",
                                                event.target.value
                                            )
                                        }
                                        placeholder="Describe the research objective and why access is necessary."
                                        className={inputClass}
                                    />

                                </label>

                                <label className="block text-sm font-semibold">{t("Expected community benefit *")}<textarea
                                        required
                                        rows={4}
                                        maxLength={2000}
                                        value={form.benefit}
                                        onChange={(event) =>
                                            updateField(
                                                "benefit",
                                                event.target.value
                                            )
                                        }
                                        placeholder="Explain how the community will benefit from this research."
                                        className={inputClass}
                                    />

                                </label>

                                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">

                                    <p className="text-sm font-semibold text-slate-700">{t("Before submitting")}</p>

                                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                                        Submitting a request does not grant access.
                                        Community approval alone is insufficient.
                                        Individual consent may be refused or
                                        withdrawn. Requested durations are recorded
                                        but not enforced in this prototype.
                                    </p>

                                </div>

                                <label className="flex items-start gap-3 text-sm text-slate-600">

                                    <input
                                        type="checkbox"
                                        required
                                        checked={confirmed}
                                        onChange={(event) =>
                                            setConfirmed(event.target.checked)
                                        }
                                        className="mt-1 h-4 w-4 accent-teal-700"
                                    />

                                    <span>
                                        I understand that this is a demonstration
                                        and confirm that I have entered fictional
                                        information only.
                                    </span>

                                </label>

                                {message && (

                                    <div
                                        role="status"
                                        className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900"
                                    >
                                        {t(message)}
                                    </div>

                                )}

                                <button
                                    type="submit"
                                    disabled={!loaded || !confirmed}
                                    className="inline-flex items-center gap-3 rounded-xl bg-[#064e3b] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#0d6b51] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <Send size={18} />{t("Submit Access Request")}</button>

                            </form>

                        </section>

                        {/* Request history */}
                        <section
                            id="requests"
                            className="mt-8 scroll-mt-28 rounded-2xl border border-[#dce7e1] bg-white p-5 md:p-8"
                        >

                            <div className="flex flex-wrap items-center justify-between gap-4">

                                <div>

                                    <h2 className="text-2xl font-bold text-[#064e3b]">{t("My Access Requests")}</h2>

                                    <p className="mt-2 text-sm text-slate-500">
                                        Track governance decisions, individual
                                        consent and simulated access eligibility.
                                    </p>

                                </div>

                                <select
                                    aria-label="Filter requests by status"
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
                                    <option value="Eligible">{t("Eligible")}</option>
                                </select>

                            </div>

                            {filteredRequests.length === 0 ? (

                                <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-10 text-center">

                                    <ClipboardList
                                        size={35}
                                        className="mx-auto text-slate-400"
                                    />

                                    <p className="mt-4 font-medium text-slate-600">{t("No matching requests")}</p>

                                    <p className="mt-2 text-sm text-slate-500">
                                        Submitted requests will appear here.
                                    </p>

                                </div>

                            ) : (

                                <div className="mt-6 space-y-4">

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
                                                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[request.status]}`}
                                                    >
                                                        Governance: {t(request.status)}
                                                    </span>

                                                </div>

                                                <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">

                                                    <div>

                                                        <p className="text-xs text-slate-500">{t("Data category")}</p>

                                                        <p className="mt-1 font-medium">
                                                            {t(request.category)}
                                                        </p>

                                                    </div>

                                                    <div>

                                                        <p className="text-xs text-slate-500">{t("Requested duration")}</p>

                                                        <p className="mt-1 font-medium">
                                                            {t(request.duration)}
                                                        </p>

                                                    </div>

                                                </div>

                                                <details className="mt-5 border-t border-slate-100 pt-4">

                                                    <summary className="cursor-pointer text-sm font-semibold text-teal-700">{t("View request details")}</summary>

                                                    <div className="mt-4 space-y-4 text-sm text-slate-600">

                                                        <div>

                                                            <p className="font-semibold text-slate-800">
                                                                Research purpose
                                                            </p>

                                                            <p className="mt-1 whitespace-pre-wrap break-words">
                                                                {request.purpose}
                                                            </p>

                                                        </div>

                                                        <div>

                                                            <p className="font-semibold text-slate-800">
                                                                Community benefit
                                                            </p>

                                                            <p className="mt-1 whitespace-pre-wrap break-words">
                                                                {request.benefit}
                                                            </p>

                                                        </div>

                                                    </div>

                                                </details>

                                                {/* Approval requirements */}
                                                <div className="mt-5 space-y-4 rounded-xl bg-slate-50 p-4">

                                                    <h4 className="text-sm font-bold text-[#064e3b]">{t("Access Authorization Requirements")}</h4>

                                                    {/* Governance approval */}
                                                    <div className="flex flex-wrap items-center justify-between gap-3">

                                                        <span className="text-sm text-slate-600">{t("Community governance")}</span>

                                                        <span
                                                            className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[request.status]}`}
                                                        >
                                                            {t(request.status)}
                                                        </span>

                                                    </div>

                                                    {/* Category permission */}
                                                    <div className="flex flex-wrap items-center justify-between gap-3">

                                                        <span className="text-sm text-slate-600">{t("Category permission")}</span>

                                                        <span
                                                            className={`rounded-full px-3 py-1 text-xs font-semibold ${categoryAllowed
                                                                    ? "bg-emerald-100 text-emerald-800"
                                                                    : "bg-red-100 text-red-800"
                                                                }`}
                                                        >
                                                            {!loaded
                                                                ? t("Unavailable")
                                                                : categoryAllowed
                                                                    ? t("Enabled")
                                                                    : t("Disabled")}
                                                        </span>

                                                    </div>

                                                    {/* Individual consent */}
                                                    <div className="flex flex-wrap items-center justify-between gap-3">

                                                        <span className="text-sm text-slate-600">{t("Request-specific consent")}</span>

                                                        <span
                                                            className={`rounded-full px-3 py-1 text-xs font-semibold ${consent === "Granted"
                                                                    ? "bg-emerald-100 text-emerald-800"
                                                                    : consent === "Pending"
                                                                        ? "bg-amber-100 text-amber-800"
                                                                        : "bg-red-100 text-red-800"
                                                                }`}
                                                        >
                                                            {loaded ? consent : t("Unavailable")}
                                                        </span>

                                                    </div>

                                                    {request.decisionReason && (

                                                        <div className="border-t border-slate-200 pt-4">

                                                            <p className="text-xs font-semibold text-slate-500">{t("Governance decision reason")}</p>

                                                            <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-700">
                                                                {request.decisionReason}
                                                            </p>

                                                            {request.reviewedAt && (

                                                                <p className="mt-2 text-xs text-slate-500">
                                                                    Reviewed{" "}
                                                                    {new Date(
                                                                        request.reviewedAt
                                                                    ).toLocaleString()}
                                                                </p>

                                                            )}

                                                        </div>

                                                    )}

                                                    {request.consentUpdatedAt && (

                                                        <p className="text-xs text-slate-500">
                                                            Individual consent last updated{" "}
                                                            {new Date(
                                                                request.consentUpdatedAt
                                                            ).toLocaleString()}
                                                        </p>

                                                    )}

                                                    {/* Final eligibility */}
                                                    <div
                                                        className={`flex items-start gap-3 rounded-xl p-4 ${eligible
                                                                ? "bg-emerald-100 text-emerald-800"
                                                                : "bg-slate-200 text-slate-700"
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
                                                                {!loaded
                                                                    ? "Current permissions could not be verified."
                                                                    : request.status === "Rejected"
                                                                        ? "Community governance rejected this proposal."
                                                                        : request.status === "Pending"
                                                                            ? "Awaiting community governance review."
                                                                            : consent === "Withdrawn"
                                                                                ? "The individual has withdrawn consent."
                                                                                : consent === "Refused"
                                                                                    ? "The individual has refused consent."
                                                                                    : !categoryAllowed
                                                                                        ? "The relevant category permission is disabled."
                                                                                        : consent !== "Granted"
                                                                                            ? "Awaiting request-specific individual consent."
                                                                                            : "All three requirements are satisfied. No real health records are accessible in this demonstration."}
                                                            </p>

                                                        </div>

                                                    </div>

                                                </div>

                                                <p className="mt-5 text-xs text-slate-400">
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
