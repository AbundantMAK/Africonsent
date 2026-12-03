
import type { Metadata } from "next";

import {
  LanguageProvider,
} from "@/components/language-provider";

import "./globals.css";

export const metadata: Metadata = {
  title: "AfriConsent | Your Data. Your Consent.",
  description:
    "Open-source digital consent and community-led data governance infrastructure for African communities.",
  applicationName: "AfriConsent",
  keywords: [
    "Digital Consent",
    "Data Governance",
    "Digital Privacy",
    "Mental Health",
    "Africa",
    "Open Source",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
