"use client";

const USER_KEYS = ["pizzahub_user", "user", "auth_user"];
const TOKEN_KEYS = ["pizzahub_token", "token", "accessToken"];
const COOKIE_TOKEN_NAMES = ["pizzahub_token", "token"];
const LOGGED_OUT_KEY = "pizzahub_logged_out";

export function normalizeRole(role) {
    const value = String(role || "customer").trim().toLowerCase();
    if (value === "admin") return "admin";
    if (value === "vendor" || value === "seller" || value === "kitchen") {
        return "vendor";
    }
    return "customer";
}

export function getDashboardPathByRole(role) {
    const normalized = normalizeRole(role);
    if (normalized === "admin") return "/dashboard/admin";
    if (normalized === "vendor") return "/dashboard/vendor";
    return "/dashboard/customer";
}

export function isUserBlocked(user) {
    if (!user || typeof user !== "object") return false;
    return (
        user.isBlocked === true ||
        user.blocked === true ||
        String(user.status || "").trim().toLowerCase() === "blocked"
    );
}

function readCookieToken() {
    if (typeof document === "undefined") return null;
    try {
        const parts = document.cookie ? document.cookie.split(";") : [];
        for (const part of parts) {
            const [rawName, ...rest] = part.trim().split("=");
            if (COOKIE_TOKEN_NAMES.includes(rawName)) {
                const value = decodeURIComponent(rest.join("=") || "").trim();
                if (value && value !== "undefined" && value !== "null") {
                    return value;
                }
            }
        }
    } catch {
        return null;
    }
    return null;
}

function writeCookieToken(token) {
    if (typeof document === "undefined") return;
    try {
        const isHttps =
            typeof window !== "undefined" && window.location?.protocol === "https:";
        const secureAttr = isHttps ? "; Secure" : "";
        const encoded = encodeURIComponent(token.trim());
        document.cookie = `pizzahub_token=${encoded}; Path=/; Max-Age=604800; SameSite=Lax${secureAttr}`;
    } catch {
        // Ignore cookie write errors
    }
}

function clearCookieTokens() {
    if (typeof document === "undefined") return;
    try {
        for (const name of COOKIE_TOKEN_NAMES) {
            document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
        }
    } catch {
        // Ignore cookie clear errors
    }
}

export function getAuthToken() {
    if (typeof window === "undefined") return null;
    try {
        if (window.sessionStorage.getItem(LOGGED_OUT_KEY) === "1") {
            return null;
        }
        for (const key of TOKEN_KEYS) {
            const val =
                window.localStorage.getItem(key) ||
                window.sessionStorage.getItem(key);
            if (val && val !== "undefined" && val !== "null" && val.trim()) {
                return val.trim();
            }
        }
        return readCookieToken();
    } catch {
        return null;
    }
}

export function getAuthUser() {
    if (typeof window === "undefined") return null;
    try {
        if (window.sessionStorage.getItem(LOGGED_OUT_KEY) === "1") {
            return null;
        }
        for (const key of USER_KEYS) {
            const raw =
                window.localStorage.getItem(key) ||
                window.sessionStorage.getItem(key);
            if (!raw) continue;
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === "object") {
                const userObj =
                    parsed.user && typeof parsed.user === "object"
                        ? parsed.user
                        : parsed;
                const resolvedId = String(userObj.id || userObj._id || "");
                return {
                    ...userObj,
                    ...(resolvedId ? { id: resolvedId } : {}),
                    role: normalizeRole(userObj.role),
                    isBlocked: isUserBlocked(userObj),
                };
            }
        }
    } catch {
        return null;
    }
    return null;
}

export function setAuthSession({ user, token } = {}) {
    if (typeof window === "undefined") return;
    try {
        window.sessionStorage.removeItem(LOGGED_OUT_KEY);

        if (user && typeof user === "object") {
            const resolvedId = String(user.id || user._id || "");
            const normalizedUser = {
                ...user,
                ...(resolvedId ? { id: resolvedId } : {}),
                role: normalizeRole(user.role),
                isBlocked: isUserBlocked(user),
            };
            const serialized = JSON.stringify(normalizedUser);
            window.localStorage.setItem("pizzahub_user", serialized);
            window.localStorage.setItem("user", serialized);
            window.sessionStorage.removeItem("auth_user");
        }
        if (typeof token === "string" && token.trim()) {
            const cleanToken = token.trim();
            window.localStorage.setItem("pizzahub_token", cleanToken);
            window.localStorage.setItem("token", cleanToken);
            window.sessionStorage.removeItem("accessToken");
            writeCookieToken(cleanToken);
        }
        window.dispatchEvent(new Event("pizzahub-auth-updated"));
    } catch {
        // Ignore storage quota or private mode errors
    }
}

export function clearAuthSession() {
    if (typeof window === "undefined") return;
    try {
        for (const key of [...USER_KEYS, ...TOKEN_KEYS]) {
            window.localStorage.removeItem(key);
            window.sessionStorage.removeItem(key);
        }
        window.sessionStorage.setItem(LOGGED_OUT_KEY, "1");
        clearCookieTokens();
        window.dispatchEvent(new Event("pizzahub-auth-updated"));
    } catch {
        // Ignore storage errors
    }
}

export const getRoleDashboardPath = getDashboardPathByRole;