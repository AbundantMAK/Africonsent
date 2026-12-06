
<div align="center">

# AfriConsent

### Your data. Your consent. Your community.

Community-led digital consent and data governance infrastructure for African communities.

![Version](https://img.shields.io/badge/Version-0.1.0-064e3b)
![Status](https://img.shields.io/badge/Status-Functional_Prototype-0d9488)
![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Languages](https://img.shields.io/badge/Languages-English_%26_Kiswahili-064e3b)

</div>

---

## Overview

AfriConsent is an independent public-interest technology initiative exploring community-led digital consent, privacy and responsible data governance.

The project focuses on sensitive health information, particularly mental health data, and aims to demonstrate how individuals and communities can participate in decisions about how their information is accessed, shared and used.

## The Problem

Digital health technologies can create significant privacy and governance challenges:

- Complex and inaccessible consent processes.
- Limited individual control over sensitive information.
- Mental health stigma and unwanted exposure.
- Insufficient transparency around research data usage.
- Limited community participation in data governance.
- Language barriers in digital consent interfaces.

AfriConsent explores practical alternatives that place individuals and communities at the center of these decisions.

## Core Principles

- Privacy and dignity.
- Individual autonomy.
- Community participation.
- Transparent data governance.
- Accessible digital consent.
- Responsible research and artificial intelligence.

## Platform Features

### Community Member Portal

- Manage general data category permissions.
- Review incoming research requests.
- Grant, refuse or withdraw request-specific consent.
- Review consent activity history.
- Monitor authorization periods.

### Researcher Portal

- Submit research access requests.
- Define research objectives and expected community benefits.
- Specify requested access duration.
- Track governance decisions.
- Monitor individual consent and simulated access eligibility.

### Community Governance Portal

- Review submitted research proposals.
- Approve or reject requests.
- Document decision reasons.
- Review individual consent requirements.
- Monitor governance decision history.

### Transparency and Accountability Portal

- Unified activity timeline.
- Research request records.
- Governance decision records.
- Individual consent activity.
- Search and category filtering.
- CSV activity report export.
- Current simulated access eligibility overview.

## Consent Authorization Model

A research request becomes eligible for simulated access only when:

1. Community governance has approved the proposal.
2. The relevant data category permission is enabled.
3. The individual has granted request-specific consent.
4. The authorization period has not expired.

Community approval cannot override an individual's refusal or withdrawal of consent.

## Language Accessibility

AfriConsent includes English and Kiswahili language switching with persistent language preferences.

Translation coverage is being progressively expanded and reviewed.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Application framework |
| React | Interactive user interfaces |
| TypeScript | Type-safe development |
| Tailwind CSS | Responsive styling |
| Lucide React | Interface icons |
| Browser LocalStorage | Demonstration data persistence |
| Git and GitHub | Version control and collaboration |

## Application Architecture

```text
africonsent/
├── app/
│   ├── community/
│   ├── researcher/
│   ├── governance/
│   ├── audit/
│   ├── page.tsx
│   ├── layout.tsx
│   ├── globals.css
│   └── icon.svg
├── components/
│   ├── language-provider.tsx
│   ├── language-switcher.tsx
│   └── access-expiration.tsx
├── lib/
│   ├── consent-store.ts
│   ├── access-expiration.ts
│   └── translations.ts
├── scripts/
├── public/
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- A Node.js version supported by Next.js
- npm
- Git

### Installation

```bash
git clone https://github.com/AbundantMAK/Africonsent.git
cd Africonsent
npm install
npm run dev
```

Open http://localhost:3000 in your browser.

### Production Build

```bash
npm run build
npm start
```

### TypeScript Validation

```bash
npx tsc --noEmit
```

## Application Routes

| Route | Purpose |
|---|---|
| / | Public landing page |
| /community | Community member portal |
| /researcher | Researcher portal |
| /governance | Community governance portal |
| /audit | Transparency and accountability portal |

## Demonstration Workflow

1. Submit a fictional research request.
2. Review the request in the governance portal.
3. Record a governance decision.
4. Review the request in the community portal.
5. Grant or refuse individual consent.
6. Observe the simulated access eligibility.
7. Withdraw consent and observe the change.
8. Review activity records in the accountability portal.

## Privacy and Security Limitations

AfriConsent is currently a functional browser-based prototype.

It is not a production healthcare system.

- No real medical records should be entered.
- User roles are simulated, not authenticated.
- Data is stored locally in the browser.
- Authorization is simulated rather than enforced by a server.
- Activity records are not tamper-proof.
- Expiration calculations depend on the browser clock.
- The application has not undergone an independent security audit.

Production deployment involving sensitive information would require additional security engineering, legal review, community consultation and independent assessment.

## Development Roadmap

- [x] Public landing website
- [x] Community member portal
- [x] Researcher portal
- [x] Community governance portal
- [x] Accountability portal
- [x] Shared consent management
- [x] Request-specific consent
- [x] CSV report export
- [x] English and Kiswahili switching
- [x] Simulated authorization expiration
- [x] Production build validation
- [ ] Complete translation review
- [ ] Automated testing
- [ ] Community consultation
- [ ] Secure authentication and authorization
- [ ] Privacy-preserving backend architecture
- [ ] Independent security assessment

## Contributing

Feedback, technical discussions, accessibility improvements, translations and responsible contributions are welcome.

Please use fictional data when testing or demonstrating the application.

## Project Status

Version 0.1.0 — Functional Prototype.

AfriConsent is independently developed and is not currently affiliated with or endorsed by any fellowship, funding organization or healthcare institution.

## Author

Robert Frank Kavemba

Independent Software Developer

Tanzania, East Africa

- GitHub: https://github.com/AbundantMAK
- Email: frankrobert95@gmail.com

---

<div align="center">

**Technology should serve communities. Not extract from them.**

Built in Tanzania with a vision for responsible digital innovation.

</div>

## Live Demonstration

Explore the functional prototype: https://africonsent.vercel.app/

