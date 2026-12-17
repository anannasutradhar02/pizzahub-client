"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pizza, UserPlus, AlertCircle, CheckCircle2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { setAuthSession } from "@/lib/auth";

function validatePassword(password) {
    if (password.length < 6) {
        return "Password must be at least 6 characters long.";
    }
    if (!/[A-Z]/.test(password)) {
        return "Password must include at least one uppercase letter.";
    }
    if (!/[a-z]/.test(password)) {
        return "Password must include at least one lowercase letter.";
    }
    return "";
}

export default function RegisterPage() {
    const router = useRouter();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [image, setImage] = useState("");
    const [role, setRole] = useState("customer");
    const [businessName, setBusinessName] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!name.trim() || !email.trim() || !password) {
            setError("Full name, email, and password are required.");
            return;
        }

        const pwdError = validatePassword(password);
        if (pwdError) {
            setError(pwdError);
            return;
        }

        const safeRole = role === "vendor" ? "vendor" : "customer";

        setSubmitting(true);
        try {
            const data = await apiFetch("/api/auth/register", {
                method: "POST",
                body: JSON.stringify({
                    name: name.trim(),
                    email: email.trim().toLowerCase(),
                    password,
                    image: image.trim(),
                    role: safeRole,
                    ...(safeRole === "vendor" && businessName.trim()
                        ? { businessName: businessName.trim() }
                        : {}),
                }),
            });

            const user = data?.user || {
                name: name.trim(),
                email: email.trim().toLowerCase(),
                image: image.trim(),
                role: safeRole,
                businessName: safeRole === "vendor" ? businessName.trim() : "",
            };

            const token = data?.token || data?.accessToken || "";
            if (token) {
                setAuthSession(token, user);
            } else if (typeof window !== "undefined") {
                window.localStorage.setItem("pizzahub_user", JSON.stringify(user));
                window.dispatchEvent(new Event("pizzahub-auth-updated"));
            }

            setSuccess("Account created successfully! Redirecting...");

            setTimeout(() => {
                if (user.role === "vendor") {
                    router.push("/dashboard/vendor/menu");
                } else {
                    router.push("/dashboard/customer");
                }
            }, 600);
        } catch (err) {
            setError(err.message || "Could not create account. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <section className="mx-auto max-w-md space-y-6">
            <div className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-600 text-white shadow-sm">
                    <Pizza className="h-6 w-6" />
                </div>
                <h1 className="mt-3 text-3xl font-bold tracking-tight text-stone-900">
                    Create Your Account
                </h1>
                <p className="mt-1 text-sm text-stone-600">
                    Sign up as a Customer to order pizzas or as a Vendor to list your
                    menu.
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                className="space-y-4 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm"
            >
                <div>
                    <label className="block text-sm font-medium text-stone-700">
                        Full Name *
                    </label>
                    <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your full name"
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-orange-500"
                    />
                </div>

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
                        placeholder="Min 6 chars, 1 uppercase & 1 lowercase"
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-orange-500"
                    />
                    <p className="mt-1 text-xs text-stone-500">
                        Must be at least 6 characters with at least one uppercase and one
                        lowercase letter.
                    </p>
                </div>

                <div>
                    <label className="block text-sm font-medium text-stone-700">
                        Account Role *
                    </label>
                    <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-orange-500"
                    >
                        <option value="customer">Customer</option>
                        <option value="vendor">Vendor (Restaurant Owner)</option>
                    </select>
                </div>

                {role === "vendor" && (
                    <div>
                        <label className="block text-sm font-medium text-stone-700">
                            Restaurant / Business Name
                        </label>
                        <input
                            type="text"
                            value={businessName}
                            onChange={(e) => setBusinessName(e.target.value)}
                            placeholder="e.g. Napoli Oven House"
                            className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-orange-500"
                        />
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium text-stone-700">
                        Profile Image URL (Optional)
                    </label>
                    <input
                        type="url"
                        value={image}
                        onChange={(e) => setImage(e.target.value)}
                        placeholder="https://i.ibb.co/..."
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
                    <UserPlus className="h-4 w-4" />
                    <span>{submitting ? "Creating Account..." : "Sign Up"}</span>
                </button>

                <p className="text-center text-xs text-stone-600">
                    Already have an account?{" "}
                    <Link
                        href="/login"
                        className="font-semibold text-orange-600 hover:underline"
                    >
                        Sign In
                    </Link>
                </p>
            </form>
        </section>
    );
}