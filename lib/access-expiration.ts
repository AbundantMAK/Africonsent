
export type AccessDuration =
    | "30 days"
    | "90 days"
    | "6 months"
    | "12 months";

type ExpirableRequest = {
    duration: string;
    consentUpdatedAt?: string;
    authorizationStartedAt?: string;
    individualConsent?: string;
};

export function calculateExpiration(
    startDate: string,
    duration: string
): string | null {
    const date = new Date(startDate);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    switch (duration) {
        case "30 days":
            date.setUTCDate(date.getUTCDate() + 30);
            break;

        case "90 days":
            date.setUTCDate(date.getUTCDate() + 90);
            break;

        case "6 months":
        case "12 months": {
            const months = duration === "6 months" ? 6 : 12;
            const originalDay = date.getUTCDate();

            date.setUTCDate(1);
            date.setUTCMonth(date.getUTCMonth() + months);

            const lastDay = new Date(
                Date.UTC(
                    date.getUTCFullYear(),
                    date.getUTCMonth() + 1,
                    0
                )
            ).getUTCDate();

            date.setUTCDate(
                Math.min(originalDay, lastDay)
            );

            break;
        }

        default:
            return null;
    }

    return date.toISOString();
}

export function getExpirationDate(
    request: ExpirableRequest
): string | null {
    const start =
        request.authorizationStartedAt ||
        request.consentUpdatedAt;

    if (!start) return null;

    return calculateExpiration(
        start,
        request.duration
    );
}

export function isAccessExpired(
    request: ExpirableRequest,
    now = Date.now()
): boolean {
    if (request.individualConsent !== "Granted") {
        return false;
    }

    const expiration = getExpirationDate(request);

    if (!expiration) return true;

    return now >= new Date(expiration).getTime();
}

export function getRemainingDays(
    request: ExpirableRequest,
    now = Date.now()
): number {
    const expiration = getExpirationDate(request);

    if (!expiration) return 0;

    const remaining =
        new Date(expiration).getTime() - now;

    return Math.max(
        0,
        Math.ceil(remaining / 86400000)
    );
}

export function getExpirationLabel(
    request: ExpirableRequest,
    language: "en" | "sw" = "en"
): string {
    const expiration = getExpirationDate(request);

    if (!expiration) {
        return language === "sw"
            ? "Haijaanza"
            : "Not started";
    }

    return new Date(expiration).toLocaleString(
        language === "sw" ? "sw-TZ" : "en-GB",
        {
            dateStyle: "medium",
            timeStyle: "short",
        }
    );
}
