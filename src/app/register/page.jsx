"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import GoogleAuthButton from "@/components/GoogleAuthButton";
import { setAuthSession } from "@/lib/auth";

function validatePassword(pwd) {
    if (pwd.length < 6) return "Password must be at least 6 characters.";
    if (!/[A-Z]/.test(pwd)) return "Password must include at least one uppercase letter.";
    if (!/[a-z]/.test(pwd)) return "Password must include at least one lowercase letter.";
    return "";
}

function getRoleDashboardPath(role) {
    const r = String(role || "").toLowerCase();
    if (r === "admin") return "/dashboard/admin";
    if (r === "vendor") return "/dashboard/vendor";
    return "/dashboard/customer";
}

export default function RegisterPage() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [profileImage, setProfileImage] = useState("");
    const [role, setRole] = useState("customer");
    const [businessName, setBusinessName] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(e) {
        e.preventDefault();
        if (loading) return;
        setError("");

        const pwdError = validatePassword(password);
        if (pwdError) {
            setError(pwdError);
            return;
        }

        setLoading(true);

        try {
            const apiBase = (
                process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
            ).replace(/\/+$/, "");

            const safeRole = role === "vendor" ? "vendor" : "customer";
            const cleanImage = profileImage.trim();

            const payload = {
                name: name.trim(),
                email: email.trim(),
                password,
                role: safeRole,
                ...(cleanImage ? { image: cleanImage, avatar: cleanImage } : {}),
                ...(safeRole === "vendor" && businessName.trim()
                    ? { businessName: businessName.trim() }
                    : {}),
            };

            const res = await fetch(`${apiBase}/api/auth/sign-up/email`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(payload),
            });

            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                setError(data?.message || "Could not create account");
                setLoading(false);
                return;
            }

            const returnedUser = data?.user || data?.data?.user || null;
            const returnedToken =
                data?.token ||
                data?.session?.token ||
                data?.data?.token ||
                "";

            const resolvedUser = returnedUser
                ? {
                    ...returnedUser,
                    role: returnedUser.role || safeRole,
                    ...(cleanImage
                        ? {
                            image: returnedUser.image || cleanImage,
                            avatar: returnedUser.avatar || cleanImage,
                        }
                        : {}),
                    ...(safeRole === "vendor" && businessName.trim()
                        ? {
                            businessName:
                                returnedUser.businessName || businessName.trim(),
                        }
                        : {}),
                }
                : {
                    name: name.trim(),
                    email: email.trim(),
                    role: safeRole,
                    ...(cleanImage ? { image: cleanImage, avatar: cleanImage } : {}),
                    ...(safeRole === "vendor" && businessName.trim()
                        ? { businessName: businessName.trim() }
                        : {}),
                };

            if (typeof window !== "undefined") {
                window.sessionStorage.removeItem("pizzahub_logged_out");
            }

            if (typeof setAuthSession === "function") {
                setAuthSession({ user: resolvedUser, token: returnedToken });
            }

            if (typeof window !== "undefined") {
                window.localStorage.setItem(
                    "pizzahub_user",
                    JSON.stringify(resolvedUser)
                );
                window.localStorage.setItem("user", JSON.stringify(resolvedUser));
                if (returnedToken) {
                    window.localStorage.setItem("pizzahub_token", returnedToken);
                    window.localStorage.setItem("token", returnedToken);
                }
                window.dispatchEvent(new Event("pizzahub-auth-updated"));
            }

            const finalRole = String(resolvedUser?.role || safeRole).toLowerCase();
            router.replace(getRoleDashboardPath(finalRole));
            router.refresh();
        } catch {
            setError("Something went wrong. Please try again.");
            setLoading(false);
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-8">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-md">
                <h1 className="mb-2 text-center text-2xl font-bold text-gray-900">
                    Create an Account
                </h1>
                <p className="mb-6 text-center text-sm text-gray-500">
                    Join PizzaHub and get started.
                </p>

                {error && (
                    <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-gray-700">
                            Select Account Role
                        </label>
                        <div className="grid grid-cols-2 gap-2.5">
                            <button
                                type="button"
                                onClick={() => setRole("customer")}
                                className={`rounded-xl border px-3 py-2.5 text-left transition ${role === "customer"
                                    ? "border-orange-600 bg-orange-50 text-orange-900 ring-1 ring-orange-600"
                                    : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                                    }`}
                            >
                                <p className="text-sm font-semibold">Customer</p>
                                <p className="text-xs text-gray-500">Browse &amp; order pizza</p>
                            </button>

                            <button
                                type="button"
                                onClick={() => setRole("vendor")}
                                className={`rounded-xl border px-3 py-2.5 text-left transition ${role === "vendor"
                                    ? "border-orange-600 bg-orange-50 text-orange-900 ring-1 ring-orange-600"
                                    : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                                    }`}
                            >
                                <p className="text-sm font-semibold">Vendor</p>
                                <p className="text-xs text-gray-500">Sell &amp; manage menu</p>
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Full Name
                        </label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your Name"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-orange-500 focus:outline-none"
                        />
                    </div>

                    {role === "vendor" && (
                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                                Kitchen / Business Name (Optional)
                            </label>
                            <input
                                type="text"
                                value={businessName}
                                onChange={(e) => setBusinessName(e.target.value)}
                                placeholder="e.g., Napoli Oven Kitchen"
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-orange-500 focus:outline-none"
                            />
                        </div>
                    )}

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Email
                        </label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-orange-500 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Profile Image URL (Optional)
                        </label>
                        <input
                            type="url"
                            value={profileImage}
                            onChange={(e) => setProfileImage(e.target.value)}
                            placeholder="https://example.com/avatar.jpg (can be skipped)"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-orange-500 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Password
                        </label>
                        <input
                            type="password"
                            required
                            minLength={6}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Min 6 chars, 1 uppercase & 1 lowercase"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-orange-500 focus:outline-none"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
                    >
                        {loading ? "Creating account..." : "Register"}
                    </button>
                </form>

                <div className="my-5 flex items-center gap-3">
                    <div className="h-px flex-1 bg-gray-200" />
                    <span className="text-xs text-gray-400">OR</span>
                    <div className="h-px flex-1 bg-gray-200" />
                </div>

                <GoogleAuthButton label="Sign up with Google" role={role} />

                <p className="mt-6 text-center text-sm text-gray-600">
                    Already have an account?{" "}
                    <Link
                        href="/login"
                        className="font-semibold text-orange-600 hover:underline"
                    >
                        Sign In
                    </Link>
                </p>
            </div>
        </div>
    );
}