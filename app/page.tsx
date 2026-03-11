"use client";

import { useState } from "react";

export default function Home() {
    const [resume, setResume] = useState("");
    const [job, setJob] = useState("");
    const [result, setResult] = useState("");
    const [loading, setLoading] = useState(false);

    const matchScore = result.match(/Match Score:\s*(\d+)%/i)?.[1];

    const clearAll = () => {
        setResume("");
        setJob("");
        setResult("");
    };

    const copyResult = async () => {
        if (!result) return;

        try {
            await navigator.clipboard.writeText(result);
            alert("Result copied!");
        } catch {
            alert("Could not copy result.");
        }
    };

    const analyzeResume = async () => {
        if (!resume || !job) {
            setResult("Please paste both your resume and the job posting.");
            return;
        }

        setLoading(true);
        setResult("");

        try {
            const response = await fetch("/api/analyze", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ resume, job }),
            });

            const text = await response.text();

            let data;
            try {
                data = JSON.parse(text);
            } catch {
                setResult("Server returned an invalid response.");
                console.log("Raw server response:", text);
                setLoading(false);
                return;
            }

            if (!response.ok) {
                setResult(`Error: ${data.error || "Request failed."}`);
                setLoading(false);
                return;
            }

            setResult(data.result);
        } catch (error) {
            setResult("Error: Could not connect to the server.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-neutral-950 text-white px-6 py-12">
            <div className="mx-auto max-w-6xl">
                <div className="text-center mb-12">
                    <div className="inline-block mb-4 rounded-full border border-neutral-700 bg-neutral-900 px-4 py-1 text-sm text-neutral-300">
                        AI Resume Analyzer
                    </div>

                    <h1 className="text-5xl md:text-6xl font-bold mb-4">
                        TryJobMatchAI
                    </h1>

                    <p className="text-lg md:text-xl text-neutral-300 max-w-3xl mx-auto leading-8">
                        Match your resume to real jobs in seconds. Paste your resume and a
                        job posting to get a match score, missing keywords, stronger bullet
                        points, and custom improvement suggestions.
                    </p>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6 shadow-lg">
                        <label className="block text-lg font-semibold mb-3 text-neutral-100">
                            Paste Your Resume
                        </label>
                        <textarea
                            value={resume}
                            onChange={(e) => setResume(e.target.value)}
                            className="w-full h-80 rounded-xl border border-neutral-700 bg-neutral-950 p-4 text-neutral-100 placeholder-neutral-500 outline-none focus:ring-2 focus:ring-white"
                            placeholder="Paste your full resume here..."
                        />
                    </div>

                    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6 shadow-lg">
                        <label className="block text-lg font-semibold mb-3 text-neutral-100">
                            Paste Job Posting
                        </label>
                        <textarea
                            value={job}
                            onChange={(e) => setJob(e.target.value)}
                            className="w-full h-80 rounded-xl border border-neutral-700 bg-neutral-950 p-4 text-neutral-100 placeholder-neutral-500 outline-none focus:ring-2 focus:ring-white"
                            placeholder="Paste the job description here..."
                        />
                    </div>
                </div>

                <div className="mt-8 flex flex-wrap justify-center gap-4">
                    <button
                        onClick={analyzeResume}
                        disabled={loading}
                        className="rounded-xl bg-white px-8 py-4 text-lg font-semibold text-black transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Analyzing..." : "Analyze My Resume"}
                    </button>

                    <button
                        onClick={clearAll}
                        className="rounded-xl border border-neutral-700 bg-neutral-900 px-8 py-4 text-lg font-semibold text-white transition hover:bg-neutral-800"
                    >
                        Clear All
                    </button>
                </div>

                {result && (
                    <div className="mt-10 space-y-6">
                        {matchScore && (
                            <div className="rounded-2xl border border-green-500/30 bg-green-500/10 p-6 text-center shadow-lg">
                                <div className="mb-2 text-sm uppercase tracking-widest text-green-300">
                                    Match Score
                                </div>
                                <div className="text-5xl font-bold text-green-400">
                                    {matchScore}%
                                </div>
                            </div>
                        )}

                        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6 shadow-lg">
                            <div className="mb-4 flex items-center justify-between gap-4">
                                <h2 className="text-2xl font-semibold text-white">
                                    Analysis Result
                                </h2>

                                <button
                                    onClick={copyResult}
                                    className="rounded-lg border border-neutral-700 bg-neutral-800 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-700"
                                >
                                    Copy Result
                                </button>
                            </div>

                            <div className="min-h-[200px] rounded-xl border border-neutral-800 bg-neutral-950 p-4">
                                <pre className="whitespace-pre-wrap break-words text-sm leading-7 text-neutral-100">
                                    {result}
                                </pre>
                            </div>
                        </div>
                    </div>
                )}

                <div className="mt-12 text-center text-sm text-neutral-500">
                    Built for students, trades workers, technicians, and engineers.
                </div>
            </div>
        </main>
    );
}