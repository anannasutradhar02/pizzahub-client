"use client";

import { useState } from "react";

export default function GoogleAuthButton({
    label = "Continue with Google",
    role = "",
}) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleGoogleLogin() {
        if (loading) return;
        setLoading(true);
        setError("");

        try {
            const rawApiBase =
                process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
            const apiBase = rawApiBase.trim().replace(/\/+$/, "");
            const normalizedRole = String(role || "").toLowerCase();

            if (
                typeof window !== "undefined" &&
                (normalizedRole === "customer" || normalizedRole === "vendor")
            ) {
                window.sessionStorage.setItem(
                    "pizzahub_pending_role",
                    normalizedRole
                );
            }

            const callbackUrl = new URL(`${window.location.origin}/`);
            if (normalizedRole === "customer" || normalizedRole === "vendor") {
                callbackUrl.searchParams.set("role", normalizedRole);
            }

            const res = await fetch(`${apiBase}/api/auth/sign-in/social`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    provider: "google",
                    callbackURL: callbackUrl.toString(),
                    ...(normalizedRole === "customer" || normalizedRole === "vendor"
                        ? { role: normalizedRole }
                        : {}),
                }),
            });

            const data = await res.json().catch(() => ({}));
            const redirectUrl =
                data?.url || data?.redirectUrl || data?.data?.url || "";

            if (res.ok && redirectUrl) {
                window.location.href = redirectUrl;
                return;
            }

            setError(data?.message || "Google sign-in start failed");
            setLoading(false);
        } catch {
            setError("Could not connect to auth server");
            setLoading(false);
        }
    }

    return (
        <div className="w-full">
            <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-50 disabled:opacity-60"
            >
                {loading ? "Redirecting to Google..." : label}
            </button>

            {error && (
                <p className="mt-2 text-center text-xs text-red-600">{error}</p>
            )}
        </div>
    );
}