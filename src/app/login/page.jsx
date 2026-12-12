"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { setAuthSession } from "@/lib/auth";

export default function LoginPage() {
    const router = useRouter();
    const [mode, setMode] = useState("login");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    function redirectByRole(user) {
        if (user?.role === "admin") {
            router.push("/dashboard/admin");
        } else if (user?.role === "vendor") {
            router.push("/dashboard/vendor/menu");
        } else {
            router.push("/");
        }
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
            const payload =
                mode === "login"
                    ? { email: email.trim(), password }
                    : { name: name.trim(), email: email.trim(), password };

            const data = await apiFetch(endpoint, {
                method: "POST",
                body: JSON.stringify(payload),
            });

            setAuthSession(data.token, data.user);
            redirectByRole(data.user);
        } catch (err) {
            setError(err.message || "Authentication failed.");
        } finally {
            setLoading(false);
        }
    }

    async function handleSyncSessionToken() {
        setLoading(true);
        setError("");
        try {
            const data = await apiFetch("/api/auth/session-token", { method: "POST" });
            setAuthSession(data.token, data.user);
            redirectByRole(data.user);
        } catch (err) {
            setError(err.message || "No active Better Auth session found.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="mx-auto max-w-md space-y-5 rounded-2xl border border-stone-200 bg-white p-6">
            <div className="flex gap-2 rounded-xl bg-stone-100 p-1">
                <button
                    type="button"
                    onClick={() => setMode("login")}
                    className={`flex-1 rounded-lg py-2 text-sm font-semibold ${mode === "login" ? "bg-white text-orange-600 shadow-sm" : "text-stone-600"
                        }`}
                >
                    Login
                </button>
                <button
                    type="button"
                    onClick={() => setMode("register")}
                    className={`flex-1 rounded-lg py-2 text-sm font-semibold ${mode === "register" ? "bg-white text-orange-600 shadow-sm" : "text-stone-600"
                        }`}
                >
                    Register
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {mode === "register" && (
                    <div>
                        <label className="block text-sm font-medium text-stone-700">Name</label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
                        />
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium text-stone-700">Email</label>
                    <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-stone-700">Password</label>
                    <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
                    />
                </div>

                {error && (
                    <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-orange-600 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
                >
                    {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
                </button>
            </form>

            <button
                type="button"
                disabled={loading}
                onClick={handleSyncSessionToken}
                className="w-full rounded-xl border border-stone-300 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
            >
                Sync JWT from Active OAuth Session
            </button>
        </section>
    );
}