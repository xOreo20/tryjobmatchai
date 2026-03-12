"use client";

import { useEffect, useState } from "react";
import { supabase } from "../supabase";

type HistoryItem = {
    id: string;
    resume_text: string;
    job_text: string;
    analysis: string;
    improved_resume: string;
    cover_letter: string;
    created_at: string;
};

type UserInfo = {
    id: string;
    email?: string;
};

export default function DashboardPage() {
    const [user, setUser] = useState<UserInfo | null>(null);
    const [isPro, setIsPro] = useState(false);
    const [signedInAnalysisCount, setSignedInAnalysisCount] = useState(0);
    const [history, setHistory] = useState<HistoryItem[]>([]);

    useEffect(() => {
        const load = async () => {
            const {
                data: { session },
            } = await supabase.auth.getSession();

            if (!session?.user) return;

            const currentUser = {
                id: session.user.id,
                email: session.user.email,
            };

            setUser(currentUser);
            await fetchUsage(currentUser.id, currentUser.email || "");
            await fetchHistory(currentUser.id);
        };

        load();
    }, []);

    const fetchUsage = async (userId: string, email: string) => {
        try {
            const response = await fetch(
                `/api/usage?userId=${encodeURIComponent(userId)}&email=${encodeURIComponent(email)}`
            );
            const data = await response.json();

            if (!response.ok) return;

            setSignedInAnalysisCount(data.analysisCount || 0);
            setIsPro(Boolean(data.isPro));
        } catch (error) {
            console.error(error);
        }
    };

    const fetchHistory = async (userId: string) => {
        try {
            const response = await fetch(
                `/api/history?userId=${encodeURIComponent(userId)}`
            );
            const data = await response.json();

            if (!response.ok) return;

            setHistory(data.history || []);
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <main className="min-h-screen bg-neutral-950 text-white px-6 py-12">
            <div className="mx-auto max-w-6xl">
                <div className="mb-10">
                    <h1 className="text-5xl font-bold mb-4">Dashboard</h1>
                    <p className="text-neutral-400">
                        View your account details and saved analysis history.
                    </p>
                </div>

                {!user ? (
                    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
                        <p className="text-neutral-300">Please sign in to view your dashboard.</p>
                    </div>
                ) : (
                    <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
                        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6 h-fit">
                            <h2 className="text-2xl font-semibold mb-4">Account</h2>

                            <div className="space-y-3 text-neutral-300">
                                <p>{user.email}</p>

                                {isPro ? (
                                    <div className="inline-block rounded-full bg-green-500/20 px-3 py-1 text-sm font-medium text-green-300">
                                        Pro Member
                                    </div>
                                ) : (
                                    <p>Signed-in bonus used: {signedInAnalysisCount} / 1</p>
                                )}
                            </div>
                        </div>

                        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
                            <h2 className="text-2xl font-semibold mb-6">Saved Analyses</h2>

                            {history.length === 0 ? (
                                <p className="text-neutral-400">No saved analyses yet.</p>
                            ) : (
                                <div className="space-y-4">
                                    {history.map((item, index) => (
                                        <div
                                            key={item.id}
                                            className="rounded-xl border border-neutral-800 bg-neutral-950 p-5"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                                <div>
                                                    <div className="text-lg font-semibold text-white">
                                                        Analysis #{history.length - index}
                                                    </div>
                                                    <div className="text-sm text-neutral-400">
                                                        {new Date(item.created_at).toLocaleString()}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mt-4 grid gap-4 md:grid-cols-3">
                                                <div className="rounded-lg border border-neutral-800 bg-neutral-900 p-3">
                                                    <div className="text-sm font-medium text-white mb-2">
                                                        Analysis
                                                    </div>
                                                    <p className="text-xs text-neutral-400 line-clamp-6">
                                                        {item.analysis}
                                                    </p>
                                                </div>

                                                <div className="rounded-lg border border-neutral-800 bg-neutral-900 p-3">
                                                    <div className="text-sm font-medium text-white mb-2">
                                                        Improved Resume
                                                    </div>
                                                    <p className="text-xs text-neutral-400 line-clamp-6">
                                                        {item.improved_resume}
                                                    </p>
                                                </div>

                                                <div className="rounded-lg border border-neutral-800 bg-neutral-900 p-3">
                                                    <div className="text-sm font-medium text-white mb-2">
                                                        Cover Letter
                                                    </div>
                                                    <p className="text-xs text-neutral-400 line-clamp-6">
                                                        {item.cover_letter}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}