import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata = {
    title: "PizzaHub — Fresh Pizza Delivery",
    description: "Order fresh artisan pizzas, track carts, and manage orders.",
};

const themeInitScript = `
  try {
    var saved = localStorage.getItem("pizzahub-theme");
    var isDark = saved === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
  } catch (e) {}
`;

export default function RootLayout({ children }) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
            </head>
            <body
                className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-stone-50 text-stone-900 antialiased transition-colors duration-200 dark:bg-zinc-950 dark:text-zinc-100`}
            >
                <Suspense fallback={null}>
                    <Navbar />
                </Suspense>
                {children}
            </body>
        </html>
    );
}