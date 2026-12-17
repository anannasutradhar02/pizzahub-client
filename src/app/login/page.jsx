"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Pizza, LogIn, AlertCircle, CheckCircle2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { setAuthSession } from "@/lib/auth";

function getRoleRedirect(role) {
    if (role === "admin") return "/dashboard/admin";
    if (role === "vendor") return "/dashboard/vendor/menu";
    return "/dashboard/customer";
}

function SignInContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const redirectTo = searchParams.get("redirect") || "";

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!email.trim() || !password) {
            setError("Email and password are required.");
            return;
        }

        setSubmitting(true);
        try {
            const data = await apiFetch("/api/auth/login", {
                method: "POST",
                body: JSON.stringify({
                    email: email.trim().toLowerCase(),
                    password,
                }),
            });

            const user = data?.user || {
                email: email.trim().toLowerCase(),
                role: data?.role || "customer",
            };

            const token = data?.token || data?.accessToken || "";
            if (token) {
                setAuthSession(token, user);
            } else if (typeof window !== "undefined") {
                window.localStorage.setItem("pizzahub_user", JSON.stringify(user));
                window.dispatchEvent(new Event("pizzahub-auth-updated"));
            }

            setSuccess("Signed in successfully! Redirecting...");

            const target =
                redirectTo && redirectTo.startsWith("/")
                    ? redirectTo
                    : getRoleRedirect(user.role);

            setTimeout(() => {
                router.push(target);
            }, 500);
        } catch (err) {
            setError(err.message || "Invalid email or password.");
        } finally {
            setSubmitting(false);
        }
    }

    function handleGoogleSignIn() {
        setError("");
        const baseUrl =
            process.env.NEXT_PUBLIC_API_URL ||
            process.env.NEXT_PUBLIC_SERVER_URL ||
            "";
        if (!baseUrl) {
            setError(
                "Google OAuth endpoint is not configured yet. Please check your auth provider setup."
            );
            return;
        }
        const callbackUrl = encodeURIComponent(
            typeof window !== "undefined" ? window.location.origin : ""
        );
        window.location.href = `${baseUrl.replace(/\/$/, "")}/api/auth/sign-in/social?provider=google&callbackURL=${callbackUrl}`;
    }

    return (
        <section className="mx-auto max-w-md space-y-6">
            <div className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-600 text-white shadow-sm">
                    <Pizza className="h-6 w-6" />
                </div>
                <h1 className="mt-3 text-3xl font-bold tracking-tight text-stone-900">
                    Sign In to PizzaHub
                </h1>
                <p className="mt-1 text-sm text-stone-600">
                    Access your orders, vendor menu tools, or admin controls.
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                className="space-y-4 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm"
            >
                <div>
                    <label className="block text-sm font-medium text-stone-700">
                        Email Address *
                    </label>
                    <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-orange-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-stone-700">
                        Password *
                    </label>
                    <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-orange-500"
                    />
                </div>

                {error && (
                    <div className="flex items-center gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {success && (
                    <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>{success}</span>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:opacity-60"
                >
                    <LogIn className="h-4 w-4" />
                    <span>{submitting ? "Signing In..." : "Sign In"}</span>
                </button>

                <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    className="w-full rounded-xl border border-stone-300 bg-white py-2.5 text-sm font-semibold text-stone-800 transition hover:bg-stone-50"
                >
                    Continue with Google
                </button>

                <p className="text-center text-xs text-stone-600">
                    Don&apos;t have an account?{" "}
                    <Link
                        href="/register"
                        className="font-semibold text-orange-600 hover:underline"
                    >
                        Sign Up
                    </Link>
                </p>
            </form>
        </section>
    );
}

export default function LoginPage() {
    return (
        <Suspense
            fallback={
                <div className="mx-auto h-80 max-w-md animate-pulse rounded-2xl border border-orange-100 bg-white" />
            }
        >
            <SignInContent />
        </Suspense>
    );
}