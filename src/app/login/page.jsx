"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import GoogleAuthButton from "@/components/GoogleAuthButton";
import { setAuthSession } from "@/lib/auth";

function getRoleDashboardPath(role) {
    const r = String(role || "").toLowerCase();
    if (r === "admin") return "/dashboard/admin";
    if (r === "vendor") return "/dashboard/vendor";
    if (r === "customer") return "/dashboard/customer";
    return "/menu";
}

function getSafeNextPath(nextParam) {
    if (!nextParam || typeof nextParam !== "string") return "";
    if (!nextParam.startsWith("/") || nextParam.startsWith("//")) return "";
    return nextParam;
}

function LoginContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const nextPath = getSafeNextPath(searchParams.get("next"));

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(e) {
        e.preventDefault();
        if (loading) return;
        setError("");
        setLoading(true);

        try {
            const apiBase = (
                process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
            ).replace(/\/+$/, "");

            const res = await fetch(`${apiBase}/api/auth/sign-in/email`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ email: email.trim(), password }),
            });

            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                const msg = data?.message || "Invalid email or password";
                setError(
                    res.status === 403
                        ? `${msg} If your account is blocked, contact support.`
                        : msg
                );
                setLoading(false);
                return;
            }

            let resolvedUser = data?.user || data?.data?.user || null;
            const resolvedToken =
                data?.token ||
                data?.session?.token ||
                data?.data?.token ||
                "";

            if (!resolvedUser) {
                try {
                    const meRes = await fetch(`${apiBase}/api/auth/me`, {
                        credentials: "include",
                        headers: resolvedToken
                            ? { Authorization: `Bearer ${resolvedToken}` }
                            : {},
                    });
                    if (meRes.ok) {
                        const meData = await meRes.json().catch(() => null);
                        resolvedUser = meData?.user || meData || null;
                    }
                } catch {
                    // Fallback if /api/auth/me is not present
                }
            }

            if (
                resolvedUser?.isBlocked === true ||
                String(resolvedUser?.status || "").toLowerCase() === "blocked"
            ) {
                setError("Your account has been blocked. Please contact support.");
                setLoading(false);
                return;
            }

            if (!resolvedUser && email.trim()) {
                resolvedUser = { email: email.trim() };
            }

            if (typeof setAuthSession === "function") {
                setAuthSession({ user: resolvedUser, token: resolvedToken });
            } else if (typeof window !== "undefined") {
                if (resolvedUser) {
                    window.localStorage.setItem(
                        "pizzahub_user",
                        JSON.stringify(resolvedUser)
                    );
                }
                if (resolvedToken) {
                    window.localStorage.setItem("pizzahub_token", resolvedToken);
                }
                window.dispatchEvent(new Event("pizzahub-auth-updated"));
            }

            const rolePath = getRoleDashboardPath(resolvedUser?.role);
            const targetPath = nextPath || rolePath;
            router.push(targetPath);
            router.refresh();
        } catch {
            setError("Something went wrong. Please try again.");
            setLoading(false);
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4 dark:bg-zinc-950">
            <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-md dark:border-zinc-800 dark:bg-zinc-900">
                <h1 className="mb-2 text-center text-2xl font-bold text-gray-900 dark:text-white">
                    Sign In to PizzaHub
                </h1>
                <p className="mb-6 text-center text-sm text-gray-500 dark:text-zinc-400">
                    Welcome back! Please enter your details.
                </p>

                {error && (
                    <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-950/60 dark:text-red-300">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-zinc-300">
                            Email
                        </label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-orange-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder-zinc-400"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-zinc-300">
                            Password
                        </label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-orange-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder-zinc-400"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
                    >
                        {loading ? "Signing in..." : "Sign In"}
                    </button>
                </form>

                <div className="my-5 flex items-center gap-3">
                    <div className="h-px flex-1 bg-gray-200 dark:bg-zinc-800" />
                    <span className="text-xs text-gray-400 dark:text-zinc-500">OR</span>
                    <div className="h-px flex-1 bg-gray-200 dark:bg-zinc-800" />
                </div>

                <GoogleAuthButton label="Continue with Google" />

                <p className="mt-6 text-center text-sm text-gray-600 dark:text-zinc-400">
                    Don&apos;t have an account?{" "}
                    <Link
                        href="/register"
                        className="font-semibold text-orange-600 hover:underline dark:text-orange-400"
                    >
                        Register
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4 dark:bg-zinc-950">
                    <div className="h-80 w-full max-w-md animate-pulse rounded-2xl bg-white shadow-md dark:bg-zinc-900" />
                </div>
            }
        >
            <LoginContent />
        </Suspense>
    );
}