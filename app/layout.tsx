import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
    title: "TryJobMatchAI",
    description: "AI resume analyzer, resume builder, and cover letter generator",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className="bg-neutral-950 text-white antialiased">
                <header className="border-b border-neutral-800 bg-neutral-950/90 backdrop-blur">
                    <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
                        <Link href="/" className="text-xl font-bold text-white">
                            TryJobMatchAI
                        </Link>

                        <nav className="flex items-center gap-6 text-sm text-neutral-300">
                            <Link href="/" className="hover:text-white transition">
                                Home
                            </Link>
                            <Link href="/analyze" className="hover:text-white transition">
                                Analyze
                            </Link>
                            <Link
                                href="/resume-builder"
                                className="hover:text-white transition"
                            >
                                Resume Builder
                            </Link>
                            <Link href="/pricing" className="hover:text-white transition">
                                Pricing
                            </Link>
                            <Link href="/dashboard" className="hover:text-white transition">
                                Dashboard
                            </Link>
                        </nav>
                    </div>
                </header>

                {children}
            </body>
        </html>
    );
}