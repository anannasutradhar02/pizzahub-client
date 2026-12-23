"use client";

import { useEffect, useState } from "react";

function applyTheme(isDark) {
    const root = document.documentElement;
    root.classList.toggle("dark", isDark);
    root.setAttribute("data-theme", isDark ? "dark" : "light");
}

export function ThemeToggle() {
    const [dark, setDark] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const isDark = localStorage.getItem("pizzahub-theme") === "dark";
        applyTheme(isDark);
        setDark(isDark);
        setMounted(true);
    }, []);

    const toggleTheme = () => {
        const next = !dark;
        localStorage.setItem("pizzahub-theme", next ? "dark" : "light");
        applyTheme(next);
        setDark(next);
    };

    if (!mounted) {
        return (
            <button
                type="button"
                className="rounded-full border border-zinc-300 px-3 py-1.5 text-xs font-semibold"
            >
                Theme
            </button>
        );
    }

    return (
        <button
            type="button"
            onClick={toggleTheme}
            className="rounded-full border border-amber-400/60 bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-amber-100 dark:bg-amber-100 dark:text-zinc-950"
        >
            {dark ? "Light Mode" : "Dark Mode"}
        </button>
    );
}