"use client";


import { useLanguage } from "@/components/language-provider";
import LanguageSwitcher from "@/components/language-switcher";
import Link from "next/link";

import {
  ShieldCheck,
  Users,
  Fingerprint,
  ArrowRight,
  Globe,
  LockKeyhole,
  FileCheck,
  HeartHandshake,
  Eye,
  Code,
  History,
} from "lucide-react";

const principles = [
  {
    icon: ShieldCheck,
    title: "Privacy & Dignity",
    description:
      "Protect sensitive information and reduce the risk of unwanted exposure.",
  },
  {
    icon: Users,
    title: "Community Ownership",
    description:
      "Give communities a meaningful voice in decisions about their data.",
  },
  {
    icon: Fingerprint,
    title: "Accessible Consent",
    description:
      "Make digital consent understandable, transparent and accessible.",
  },
  {
    icon: Eye,
    title: "Digital Trust",
    description:
      "Promote accountability through transparent data access practices.",
  },
];

const portals = [
  {
    number: "01",
    icon: Users,
    title: "Community Members",
    description:
      "Manage your data permissions, review incoming research requests, grant or withdraw consent, and understand how your information may be used.",
    href: "/community",
    action: "Open Community Portal",
  },
  {
    number: "02",
    icon: FileCheck,
    title: "Researchers",
    description:
      "Submit responsible data access requests, explain research objectives and community benefits, and track authorization decisions.",
    href: "/researcher",
    action: "Open Researcher Portal",
  },
  {
    number: "03",
    icon: HeartHandshake,
    title: "Community Governance",
    description:
      "Review research proposals, assess community benefits, record governance decisions and verify individual consent requirements.",
    href: "/governance",
    action: "Open Governance Portal",
  },
  {
    number: "04",
    icon: History,
    title: "Transparency & Accountability",
    description:
      "Explore activity records, review consent decisions, monitor simulated access eligibility and export transparency reports.",
    href: "/audit",
    action: "Open Accountability Portal",
  },
];

const workflow = [
  {
    number: "01",
    title: "Submit a request",
    description:
      "A researcher defines the purpose, duration and expected community benefit.",
    icon: FileCheck,
  },
  {
    number: "02",
    title: "Community review",
    description:
      "Community representatives evaluate the proposal and record their decision.",
    icon: Users,
  },
  {
    number: "03",
    title: "Individual consent",
    description:
      "Individuals independently decide whether to authorize the specific request.",
    icon: Fingerprint,
  },
  {
    number: "04",
    title: "Accountability",
    description:
      "Decisions and consent changes appear in the local transparency timeline.",
    icon: History,
  },
];

export default function Home() {
  const { t } = useLanguage();

  return (
    <main className="min-h-screen bg-[#f7faf8]">

      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#dce7e1] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 md:px-6">

          <Link href="/" className="flex items-center gap-2.5">
            <div className="rounded-xl bg-[#064e3b] p-2.5 text-white">
              <ShieldCheck size={25} />
            </div>

            <span className="text-xl font-bold tracking-tight text-[#064e3b] sm:text-2xl">
              AfriConsent
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium lg:flex">
            <a href="#about" className="hover:text-teal-700">{t("About")}</a>

            <a href="#principles" className="hover:text-teal-700">{t("Our Principles")}</a>

            <a href="#how-it-works" className="hover:text-teal-700">{t("How It Works")}</a>

            <a href="#platform" className="hover:text-teal-700">{t("Platform")}</a>
          </nav>

          <div className="flex items-center gap-2">
<LanguageSwitcher />
<a
            href="#platform"
            className="rounded-lg bg-[#064e3b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0d6b51]"
          >{t("Explore")}</a>
</div>

        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#064e3b] text-white">

        <div className="pointer-events-none absolute -right-40 -top-40 h-[550px] w-[550px] rounded-full border border-white/10" />

        <div className="pointer-events-none absolute -right-20 -top-20 h-[400px] w-[400px] rounded-full border border-white/10" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 lg:grid-cols-2 lg:py-32">

          <div>

            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium text-emerald-100">
              <Globe size={15} />{t("Community-led data governance")}</div>

            <h1 className="text-5xl font-bold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">{t("Your data.")}<br />{t("Your consent.")}<br />
              <span className="text-[#6ee7b7]">{t("Your community.")}</span>
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-relaxed text-emerald-100/90">{t("Building a future where African communities have greater control over how their sensitive health information is accessed, shared and used.")}</p>

            <div className="mt-9 flex flex-wrap gap-4">

              <a
                href="#platform"
                className="inline-flex items-center gap-3 rounded-xl bg-white px-6 py-4 font-semibold text-[#064e3b] transition hover:bg-emerald-50"
              >{t("Explore the platform")}<ArrowRight size={19} />
              </a>

              <a
                href="#about"
                className="rounded-xl border border-white/30 px-6 py-4 font-semibold transition hover:bg-white/10"
              >{t("Our mission")}</a>

            </div>

            <div className="mt-10 flex flex-wrap gap-5 text-sm text-emerald-100">

              <span className="flex items-center gap-2">
                <LockKeyhole size={16} />{t("Privacy-first")}</span>

              <span className="flex items-center gap-2">
                <Code size={16} />{t("Open-source vision")}</span>

            </div>

          </div>

          {/* Illustrative consent interface */}
          <div className="rounded-3xl border border-white/20 bg-white/10 p-4 shadow-2xl backdrop-blur">

            <div className="rounded-2xl bg-white p-6 text-[#142e26] sm:p-8">

              <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-5">

                <div>

                  <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
                    AfriConsent
                  </p>

                  <h2 className="mt-2 text-2xl font-bold">{t("My Data Permissions")}</h2>

                </div>

                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                  <ShieldCheck size={27} />
                </div>

              </div>

              <p className="my-5 text-sm text-slate-500">{t("Illustrative preview using fictional data.")}</p>

              <div className="space-y-3">

                {[
                  {
                    title: "Community health research",
                    status: "Allowed",
                    style: "bg-emerald-50 text-emerald-700",
                  },
                  {
                    title: "AI model development",
                    status: "Not allowed",
                    style: "bg-red-50 text-red-700",
                  },
                  {
                    title: "Third-party data sharing",
                    status: "Review required",
                    style: "bg-amber-50 text-amber-700",
                  },
                ].map((item) => (

                  <div
                    key={item.title}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
                  >

                    <span className="text-sm font-medium">
                      {t(item.title)}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${item.style}`}
                    >
                      {t(item.status)}
                    </span>

                  </div>

                ))}

              </div>

              <div className="mt-6 flex items-start gap-3 rounded-xl bg-[#f0fdf4] p-4">

                <LockKeyhole
                  size={20}
                  className="mt-0.5 shrink-0 text-emerald-700"
                />

                <div>

                  <p className="text-sm font-semibold text-emerald-900">{t("Consent should be your decision.")}</p>

                  <p className="mt-1 text-xs leading-relaxed text-emerald-800">{t("Our platform demonstrates meaningful choices at the center of data governance.")}</p>

                </div>

              </div>

              <Link
                href="/community"
                className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-[#064e3b] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#0d6b51]"
              >{t("Try the Community Dashboard")}<ArrowRight size={18} />
              </Link>

            </div>

          </div>

        </div>

      </section>

      {/* Mission */}
      <section
        id="about"
        className="mx-auto max-w-7xl scroll-mt-28 px-6 py-24"
      >

        <div className="mx-auto max-w-3xl text-center">

          <p className="text-sm font-bold uppercase tracking-widest text-teal-700">{t("Our Mission")}</p>

          <h2 className="mt-4 text-4xl font-bold tracking-tight text-[#064e3b] md:text-5xl">{t("Technology should serve communities. Not extract from them.")}</h2>

          <p className="mt-6 text-lg leading-relaxed text-slate-600">
            AfriConsent is an independent technology initiative
            exploring how accessible consent, community
            participation and transparent governance can
            strengthen trust in digital health and responsible
            artificial intelligence.
          </p>

        </div>

      </section>

      {/* Principles */}
      <section
        id="principles"
        className="scroll-mt-28 border-y border-[#dce7e1] bg-white"
      >

        <div className="mx-auto max-w-7xl px-6 py-20">

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

            {principles.map((item) => (

              <article
                key={item.title}
                className="rounded-2xl border border-[#dce7e1] p-7 transition hover:border-teal-500 hover:shadow-lg"
              >

                <div className="mb-6 inline-flex rounded-xl bg-emerald-50 p-3 text-[#0d9488]">
                  <item.icon size={27} />
                </div>

                <h3 className="text-xl font-bold text-[#064e3b]">
                  {t(item.title)}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {t(item.description)}
                </p>

              </article>

            ))}

          </div>

        </div>

      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="mx-auto max-w-7xl scroll-mt-28 px-6 py-24"
      >

        <div className="mx-auto max-w-3xl text-center">

          <p className="text-sm font-bold uppercase tracking-widest text-teal-700">{t("How It Works")}</p>

          <h2 className="mt-4 text-4xl font-bold tracking-tight text-[#064e3b] md:text-5xl">{t("Consent is a process. Not just a checkbox.")}</h2>

          <p className="mt-5 leading-relaxed text-slate-600">
            Our demonstration connects research requests,
            community governance and individual decisions
            through a shared consent workflow.
          </p>

        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {workflow.map((step) => (

            <article
              key={step.number}
              className="relative rounded-2xl border border-[#dce7e1] bg-white p-7"
            >

              <span className="absolute right-6 top-5 text-3xl font-bold text-emerald-100">
                {step.number}
              </span>

              <div className="inline-flex rounded-xl bg-[#064e3b] p-3 text-white">
                <step.icon size={25} />
              </div>

              <h3 className="mt-6 text-lg font-bold text-[#064e3b]">
                {t(step.title)}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {t(step.description)}
              </p>

            </article>

          ))}

        </div>

        <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">

          <div className="flex items-start gap-4">

            <ShieldCheck
              size={28}
              className="shrink-0 text-emerald-700"
            />

            <div>

              <h3 className="font-bold text-[#064e3b]">
                Three independent authorization requirements
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-emerald-800">
                Simulated access requires community approval,
                an enabled data category permission and
                request-specific individual consent.
                Community approval never overrides an
                individual&apos;s refusal or withdrawal.
              </p>

            </div>

          </div>

        </div>

      </section>

      {/* Functional portals */}
      <section
        id="platform"
        className="scroll-mt-28 border-y border-[#dce7e1] bg-[#edf5f0]"
      >

        <div className="mx-auto max-w-7xl px-6 py-24">

          <div className="mb-12 max-w-3xl">

            <p className="text-sm font-bold uppercase tracking-widest text-teal-700">{t("Explore the Platform")}</p>

            <h2 className="mt-4 text-4xl font-bold tracking-tight text-[#064e3b] md:text-5xl">{t("One platform. Four perspectives.")}</h2>

            <p className="mt-5 text-lg leading-relaxed text-slate-600">
              Experience community-led data governance
              through four connected demonstration portals.
              No account or personal health information
              is required.
            </p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-4 py-2 text-xs font-semibold text-emerald-700">

              <span className="h-2 w-2 rounded-full bg-emerald-500" />{t("Interactive prototype available")}</div>

          </div>

          <div className="grid gap-6 md:grid-cols-2">

            {portals.map((portal) => (

              <article
                key={portal.href}
                className="group relative flex flex-col rounded-3xl border border-[#dce7e1] bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-teal-400 hover:shadow-xl md:p-9"
              >

                <div className="flex items-center justify-between">

                  <div className="inline-flex rounded-2xl bg-emerald-50 p-4 text-[#064e3b]">
                    <portal.icon size={30} />
                  </div>

                  <span className="text-sm font-bold text-slate-400">
                    {portal.number}
                  </span>

                </div>

                <h3 className="mt-7 text-2xl font-bold tracking-tight text-[#064e3b]">
                  {t(portal.title)}
                </h3>

                <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-600">
                  {t(portal.description)}
                </p>

                <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-teal-700">

                  <span className="h-2 w-2 rounded-full bg-emerald-500" />{t("Demonstration portal")}</div>

                <Link
                  href={portal.href}
                  className="mt-6 flex items-center justify-between gap-3 rounded-xl bg-[#064e3b] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#0d6b51]"
                >

                  {t(portal.action)}

                  <ArrowRight
                    size={19}
                    className="shrink-0 transition-transform group-hover:translate-x-1"
                  />

                </Link>

              </article>

            ))}

          </div>

          <div className="mt-8 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-5">

            <LockKeyhole
              size={22}
              className="shrink-0 text-amber-700"
            />

            <div>

              <p className="text-sm font-semibold text-amber-900">{t("About this demonstration")}</p>

              <p className="mt-2 text-sm leading-relaxed text-amber-800">
                All four portals share fictional demonstration
                records stored in your browser. You can switch
                between roles to experience the complete
                workflow. These roles are simulated and are
                not authenticated user accounts.
              </p>

            </div>

          </div>

        </div>

      </section>

      {/* Project status */}
      <section className="mx-auto max-w-7xl px-6 py-20">

        <div className="rounded-3xl bg-[#064e3b] p-8 text-white md:p-12">

          <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">

            <div>

              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs text-emerald-100">
                <Code size={16} />
                Public-interest technology
              </div>

              <h2 className="text-3xl font-bold md:text-4xl">{t("Building in the open.")}</h2>

              <p className="mt-5 max-w-2xl leading-relaxed text-emerald-100">
                AfriConsent is an early-stage independent
                technology prototype. Our goal is to develop
                reusable infrastructure that respects
                individual privacy, community autonomy
                and responsible innovation.
              </p>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-emerald-200">
                This prototype does not collect real mental
                health records and is not intended for
                clinical or production use.
              </p>

            </div>

            <a
              href="https://github.com/AbundantMAK/Africonsent"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-3 rounded-xl bg-white px-6 py-4 font-semibold text-[#064e3b] transition hover:bg-emerald-50"
            >

              <Code size={20} />{t("View GitHub Repository")}<ArrowRight size={18} />

            </a>

          </div>

        </div>

      </section>

      {/* Footer */}
      <footer className="border-t border-[#dce7e1] bg-white">

        <div className="mx-auto max-w-7xl px-6 py-12">

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">

            <div>

              <Link
                href="/"
                className="flex items-center gap-2 text-xl font-bold text-[#064e3b]"
              >
                <ShieldCheck size={26} />
                AfriConsent
              </Link>

              <p className="mt-4 text-sm leading-relaxed text-slate-500">
                Your data. Your consent. Your community.
              </p>

              <p className="mt-3 text-xs leading-relaxed text-slate-500">
                An independent public-interest technology
                initiative from Tanzania.
              </p>

            </div>

            <div>

              <h3 className="text-sm font-bold text-[#064e3b]">{t("Platform")}</h3>

              <div className="mt-4 flex flex-col gap-3 text-sm text-slate-600">

                <Link href="/community" className="hover:text-teal-700">{t("Community Members")}</Link>

                <Link href="/researcher" className="hover:text-teal-700">{t("Researchers")}</Link>

                <Link href="/governance" className="hover:text-teal-700">{t("Community Governance")}</Link>

                <Link href="/audit" className="hover:text-teal-700">{t("Accountability")}</Link>

              </div>

            </div>

            <div>

              <h3 className="text-sm font-bold text-[#064e3b]">{t("About")}</h3>

              <div className="mt-4 flex flex-col gap-3 text-sm text-slate-600">

                <a href="#about" className="hover:text-teal-700">{t("Our Mission")}</a>

                <a href="#principles" className="hover:text-teal-700">{t("Our Principles")}</a>

                <a href="#how-it-works" className="hover:text-teal-700">{t("How It Works")}</a>

              </div>

            </div>

            <div>

              <h3 className="text-sm font-bold text-[#064e3b]">{t("Development")}</h3>

              <div className="mt-4 flex flex-col gap-3 text-sm text-slate-600">

                <a
                  href="https://github.com/AbundantMAK/Africonsent"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-teal-700"
                >{t("GitHub Repository")}</a>

                <a
                  href="https://github.com/AbundantMAK"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-teal-700"
                >{t("Developer Profile")}</a>

                <span className="text-xs text-slate-500">{t("Early-stage prototype")}</span>

              </div>

            </div>

          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-[#dce7e1] pt-6 text-xs text-slate-500 md:flex-row md:items-center md:justify-between">

            <p>
              © 2026 AfriConsent. Independent public-interest technology.
            </p>

            <p>
              Built around privacy, transparency and community ownership.
            </p>

          </div>

        </div>

      </footer>

    </main>
  );
}
