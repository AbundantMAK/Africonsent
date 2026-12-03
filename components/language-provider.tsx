
"use client";

import {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
} from "react";

import type { ReactNode } from "react";

import {
    translate,
} from "@/lib/translations";

import type {
    Language,
} from "@/lib/translations";

type LanguageContextType = {
    language: Language;
    setLanguage: (language: Language) => void;
    t: (text: string) => string;
};

const LanguageContext =
    createContext<LanguageContextType | null>(null);

const STORAGE_KEY = "africonsent-language";

export function LanguageProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [language, updateLanguage] =
        useState<Language>("en");

    useEffect(() => {
        function loadLanguage() {
            try {
                const saved =
                    localStorage.getItem(STORAGE_KEY);

                const nextLanguage =
                    saved === "sw" ? "sw" : "en";

                updateLanguage(nextLanguage);

                document.documentElement.lang =
                    nextLanguage;
            } catch {
                document.documentElement.lang = "en";
            }
        }

        loadLanguage();

        window.addEventListener(
            "storage",
            loadLanguage
        );

        return () => {
            window.removeEventListener(
                "storage",
                loadLanguage
            );
        };
    }, []);

    const setLanguage = useCallback(
        (nextLanguage: Language) => {
            updateLanguage(nextLanguage);

            document.documentElement.lang =
                nextLanguage;

            try {
                localStorage.setItem(
                    STORAGE_KEY,
                    nextLanguage
                );
            } catch {
                // Language remains available for this session.
            }
        },
        []
    );

    const t = useCallback(
        (text: string) =>
            translate(language, text),
        [language]
    );

    return (
        <LanguageContext.Provider
            value={{
                language,
                setLanguage,
                t,
            }}
        >
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);

    if (!context) {
        throw new Error(
            "useLanguage must be used within LanguageProvider."
        );
    }

    return context;
}
