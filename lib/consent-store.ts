
import {
    calculateExpiration,
    isAccessExpired,
} from "./access-expiration";

export type RequestStatus =
    | "Pending"
    | "Approved"
    | "Rejected";

export type ConsentStatus =
    | "Pending"
    | "Granted"
    | "Refused"
    | "Withdrawn";

export type ResearchRequest = {
    id: string;
    title: string;
    organization: string;
    purpose: string;
    category: string;
    benefit: string;
    duration: string;
    status: RequestStatus;
    createdAt: string;
    decisionReason?: string;
    reviewedAt?: string;
    individualConsent?: ConsentStatus;
    consentUpdatedAt?: string;
    authorizationStartedAt?: string;
};

export type Permission = {
    id: number;
    title: string;
    description: string;
    allowed: boolean;
};

export type ConsentActivity = {
    id: string;
    title: string;
    date: string;
};

export const REQUEST_KEY =
    "africonsent-research-requests";

export const PERMISSION_KEY =
    "africonsent-permissions";

export const ACTIVITY_KEY =
    "africonsent-activity";

export const UPDATE_EVENT =
    "africonsent-data-updated";

export const defaultPermissions: Permission[] = [
    {
        id: 1,
        title: "Community health research",
        description:
            "Allow consideration of requests for community health studies.",
        allowed: true,
    },
    {
        id: 2,
        title: "AI model development",
        description:
            "Allow consideration of requests for artificial intelligence development.",
        allowed: false,
    },
    {
        id: 3,
        title: "Third-party data sharing",
        description:
            "Allow consideration of requests from external organizations.",
        allowed: false,
    },
];

function readArray<T>(
    key: string,
    fallback: T[] = []
): T[] {
    if (typeof window === "undefined") {
        return fallback;
    }

    const saved = localStorage.getItem(key);

    if (!saved) return fallback;

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
        throw new Error("Invalid demonstration data.");
    }

    return parsed;
}

export function getRequests(): ResearchRequest[] {
    return readArray<ResearchRequest>(REQUEST_KEY);
}

export function getPermissions(): Permission[] {
    return readArray<Permission>(
        PERMISSION_KEY,
        defaultPermissions
    );
}

export function getActivity(): ConsentActivity[] {
    return readArray<ConsentActivity>(ACTIVITY_KEY);
}

export function notifyUpdate() {
    window.dispatchEvent(new Event(UPDATE_EVENT));
}

export function saveRequests(
    requests: ResearchRequest[]
) {
    localStorage.setItem(
        REQUEST_KEY,
        JSON.stringify(requests)
    );

    notifyUpdate();
}

export function savePermissions(
    permissions: Permission[]
) {
    localStorage.setItem(
        PERMISSION_KEY,
        JSON.stringify(permissions)
    );

    notifyUpdate();
}

export function recordActivity(title: string) {
    const activity = getActivity();

    const nextActivity = [
        {
            id: crypto.randomUUID(),
            title,
            date: new Date().toISOString(),
        },
        ...activity,
    ];

    localStorage.setItem(
        ACTIVITY_KEY,
        JSON.stringify(nextActivity)
    );

    notifyUpdate();
}

export function getConsentStatus(
    request: ResearchRequest
): ConsentStatus {
    return request.individualConsent || "Pending";
}

export function hasCategoryPermission(
    request: ResearchRequest,
    permissions: Permission[]
): boolean {
    return permissions.some(
        (permission) =>
            permission.title === request.category &&
            permission.allowed === true
    );
}

export function isAccessEligible(
    request: ResearchRequest,
    permissions: Permission[]
): boolean {
    return (
        request.status === "Approved" &&
        getConsentStatus(request) === "Granted" &&
        hasCategoryPermission(request, permissions) &&
        !isAccessExpired(request)
    );
}

export function updateIndividualConsent(
    requestId: string,
    decision: ConsentStatus
) {
    const requests = getRequests();

    const request = requests.find(
        (item) => item.id === requestId
    );

    if (!request) {
        throw new Error("Request not found.");
    }

    if (decision === "Pending") {
        throw new Error("Invalid consent decision.");
    }

    const currentConsent = getConsentStatus(request);

    if (currentConsent === decision) {
        return;
    }

    if (decision === "Withdrawn" &&
        currentConsent !== "Granted") {
        throw new Error(
            "Only granted consent can be withdrawn."
        );
    }

    const now = new Date().toISOString();

    const previousStart =
        request.authorizationStartedAt ||
        (
            currentConsent === "Granted"
                ? request.consentUpdatedAt
                : undefined
        );

    if (decision === "Granted") {
        if (request.status !== "Approved") {
            throw new Error(
                "Community approval is required first."
            );
        }

        if (
            !hasCategoryPermission(
                request,
                getPermissions()
            )
        ) {
            throw new Error(
                "Enable the relevant category permission first."
            );
        }

        if (
            !calculateExpiration(
                previousStart || now,
                request.duration
            )
        ) {
            throw new Error(
                "Invalid authorization duration."
            );
        }

        if (previousStart) {
            const expiration = calculateExpiration(
                previousStart,
                request.duration
            );

            if (
                !expiration ||
                Date.now() >= new Date(expiration).getTime()
            ) {
                throw new Error(
                    "This authorization has expired. A new research request is required."
                );
            }
        }
    }

    const updatedRequests = requests.map(
        (item) =>
            item.id === requestId
                ? {
                    ...item,
                    individualConsent: decision,
                    consentUpdatedAt: now,
                    authorizationStartedAt:
                        previousStart ||
                        (decision === "Granted" ? now : undefined),
                }
                : item
    );

    saveRequests(updatedRequests);

    recordActivity(
        `${decision} individual consent: ${request.title}`
    );
}

export function subscribeToUpdates(
    callback: () => void
) {
    window.addEventListener("storage", callback);
    window.addEventListener("focus", callback);
    window.addEventListener("pageshow", callback);
    window.addEventListener(UPDATE_EVENT, callback);

    // Recalculate time-limited eligibility while
    // a dashboard remains open.
    const interval = window.setInterval(
        callback,
        1000
    );

    return () => {
        window.removeEventListener("storage", callback);
        window.removeEventListener("focus", callback);
        window.removeEventListener("pageshow", callback);
        window.removeEventListener(
            UPDATE_EVENT,
            callback
        );

        window.clearInterval(interval);
    };
}
