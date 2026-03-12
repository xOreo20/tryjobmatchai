"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "../supabase";

type TabType = "analysis" | "resume" | "coverLetter";

type HistoryItem = {
    id: string;
    resume_text: string;
    job_text: string;
    analysis: string;
    improved_resume: string;
    cover_letter: string;
    created_at: string;
};

const FREE_ANALYSIS_LIMIT = 3;
const SIGNED_IN_BONUS_LIMIT = 1;

type UserInfo = {
    id: string;
    email?: string;
};

export default function AnalyzePage() {
    const [resume, setResume] = useState("");
    const [job, setJob] = useState("");
    const [jobUrl, setJobUrl] = useState("");
    const [analysis, setAnalysis] = useState("");
    const [improvedResume, setImprovedResume] = useState("");
    const [coverLetter, setCoverLetter] = useState("");
    const [loading, setLoading] = useState(false);
    const [extractingJob, setExtractingJob] = useState(false);
    const [activeTab, setActiveTab] = useState<TabType>("analysis");
    const [attemptCount, setAttemptCount] = useState(0);
    const [signedInAnalysisCount, setSignedInAnalysisCount] = useState(0);
    const [user, setUser] = useState<UserInfo | null>(null);
    const [isPro, setIsPro] = useState(false);
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const matchScore = analysis.match(/Match Score:\s*(\d+)%/i)?.[1];
    const keywordScore = analysis.match(/Keyword Match:\s*(\d+)%/i)?.[1];
    const skillsScore = analysis.match(/Skills Match:\s*(\d+)%/i)?.[1];
    const experienceScore = analysis.match(/Experience Match:\s*(\d+)%/i)?.[1];
    const educationScore = analysis.match(/Education Match:\s*(\d+)%/i)?.[1];
    const formattingScore = analysis.match(/Formatting Score:\s*(\d+)%/i)?.[1];

    const hasReachedFreeLimit = !user && attemptCount >= FREE_ANALYSIS_LIMIT;
    const hasReachedSignedInLimit =
        !!user && !isPro && signedInAnalysisCount >= SIGNED_IN_BONUS_LIMIT;
    const showPaywall = !isPro && (hasReachedFreeLimit || hasReachedSignedInLimit);

    useEffect(() => {
        const savedAttempts = localStorage.getItem("jobmatch_attempt_count");
        if (savedAttempts) {
            setAttemptCount(Number(savedAttempts));
        }

        const loadUser = async () => {
            const {
                data: { session },
            } = await supabase.auth.getSession();

            if (session?.user) {
                const currentUser = {
                    id: session.user.id,
                    email: session.user.email,
                };
                setUser(currentUser);
                await fetchSignedInUsage(currentUser.id, currentUser.email || "");
                await fetchHistory(currentUser.id);
            } else {
                setUser(null);
                setIsPro(false);
                setSignedInAnalysisCount(0);
                setHistory([]);
            }
        };

        loadUser();

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange(async (_event, session) => {
            if (session?.user) {
                const currentUser = {
                    id: session.user.id,
                    email: session.user.email,
                };
                setUser(currentUser);
                await fetchSignedInUsage(currentUser.id, currentUser.email || "");
                await fetchHistory(currentUser.id);
            } else {
                setUser(null);
                setIsPro(false);
                setSignedInAnalysisCount(0);
                setHistory([]);
            }
        });

        const handleWindowFocus = async () => {
            const {
                data: { session },
            } = await supabase.auth.getSession();

            if (session?.user) {
                await fetchSignedInUsage(session.user.id, session.user.email || "");
                await fetchHistory(session.user.id);
            }
        };

        window.addEventListener("focus", handleWindowFocus);

        return () => {
            subscription.unsubscribe();
            window.removeEventListener("focus", handleWindowFocus);
        };
    }, []);

    const fetchSignedInUsage = async (userId: string, email: string) => {
        try {
            const response = await fetch(
                `/api/usage?userId=${encodeURIComponent(userId)}&email=${encodeURIComponent(email)}`
            );

            const text = await response.text();

            let data;
            try {
                data = JSON.parse(text);
            } catch {
                console.error("Usage route returned non-JSON:", text);
                return;
            }

            if (!response.ok) {
                console.error("Usage route error:", data.error);
                return;
            }

            setSignedInAnalysisCount(data.analysisCount || 0);
            setIsPro(Boolean(data.isPro));
        } catch (error) {
            console.error("Usage fetch error:", error);
        }
    };

    const fetchHistory = async (userId: string) => {
        try {
            const response = await fetch(
                `/api/history?userId=${encodeURIComponent(userId)}`
            );

            const text = await response.text();

            let data;
            try {
                data = JSON.parse(text);
            } catch {
                console.error("History route returned non-JSON:", text);
                return;
            }

            if (!response.ok) {
                console.error("History route error:", data.error);
                return;
            }

            setHistory(data.history || []);
        } catch (error) {
            console.error("History fetch error:", error);
        }
    };

    const saveAttemptCount = (count: number) => {
        localStorage.setItem("jobmatch_attempt_count", String(count));
        setAttemptCount(count);
    };

    const signInWithGoogle = async () => {
        const redirectTo =
            typeof window !== "undefined"
                ? `${window.location.origin}`
                : "http://localhost:3000";

        const { error } = await supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo,
            },
        });

        if (error) {
            alert("Could not sign in with Google.");
        }
    };

    const signOut = async () => {
        await supabase.auth.signOut();
        setUser(null);
        setIsPro(false);
        setSignedInAnalysisCount(0);
        setHistory([]);
    };

    const handleUpgradeClick = async () => {
        if (!user) {
            alert("Please sign in first.");
            return;
        }

        try {
            const response = await fetch("/api/stripe/checkout", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    userId: user.id,
                    userEmail: user.email,
                }),
            });

            const text = await response.text();

            let data;
            try {
                data = JSON.parse(text);
            } catch {
                alert("Checkout route returned invalid response.");
                return;
            }

            if (!response.ok) {
                alert(`Checkout error: ${data.error || "Unknown error"}`);
                return;
            }

            if (data.url) {
                window.location.href = data.url;
            }
        } catch (error) {
            alert("Could not start checkout.");
            console.error(error);
        }
    };

    const extractJobFromUrl = async () => {
        if (!jobUrl.trim()) {
            alert("Please paste a job URL first.");
            return;
        }

        setExtractingJob(true);

        try {
            const response = await fetch("/api/extract-job", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ url: jobUrl }),
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.error || "Could not extract job description.");
                return;
            }

            setJob(data.jobText || "");
        } catch (error) {
            alert("Could not extract job description.");
            console.error(error);
        } finally {
            setExtractingJob(false);
        }
    };

    const clearAll = () => {
        setResume("");
        setJob("");
        setJobUrl("");
        setAnalysis("");
        setImprovedResume("");
        setCoverLetter("");
        setActiveTab("analysis");
    };

    const loadHistoryItem = (item: HistoryItem) => {
        setResume(item.resume_text);
        setJob(item.job_text);
        setAnalysis(item.analysis);
        setImprovedResume(item.improved_resume);
        setCoverLetter(item.cover_letter);
        setActiveTab("analysis");
    };

    const copyCurrentTab = async () => {
        let textToCopy = "";

        if (activeTab === "analysis") textToCopy = analysis;
        if (activeTab === "resume") textToCopy = improvedResume;
        if (activeTab === "coverLetter") textToCopy = coverLetter;

        if (!textToCopy.trim()) return;

        try {
            await navigator.clipboard.writeText(textToCopy);
            alert("Copied!");
        } catch {
            alert("Could not copy.");
        }
    };

    const downloadTextFile = (content: string, filename: string) => {
        if (!content.trim()) return;

        const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    };

    const downloadCurrentTab = () => {
        if (activeTab === "analysis") {
            downloadTextFile(analysis, "jobmatch-analysis.txt");
            return;
        }

        if (activeTab === "resume") {
            downloadTextFile(improvedResume, "jobmatch-improved-resume.txt");
            return;
        }

        downloadTextFile(coverLetter, "jobmatch-cover-letter.txt");
    };

    const handleResumeUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleResumeFileChange = async (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const fileName = file.name.toLowerCase();

        try {
            if (fileName.endsWith(".txt")) {
                const text = await file.text();
                setResume(text);
                return;
            }

            if (fileName.endsWith(".docx")) {
                const mammoth = await import("mammoth");
                const arrayBuffer = await file.arrayBuffer();
                const result = await mammoth.extractRawText({
                    arrayBuffer,
                });
                setResume(result.value);
                return;
            }

            if (fileName.endsWith(".pdf")) {
                const pdfjsLib = await import("pdfjs-dist");

                pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
                    "pdfjs-dist/build/pdf.worker.min.mjs",
                    import.meta.url
                ).toString();

                const arrayBuffer = await file.arrayBuffer();

                const loadingTask = pdfjsLib.getDocument({
                    data: new Uint8Array(arrayBuffer),
                });

                const pdf = await loadingTask.promise;

                let text = "";

                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const content = await page.getTextContent();

                    const strings = content.items
                        .map((item: any) => ("str" in item ? item.str : ""))
                        .filter(Boolean);

                    text += strings.join(" ") + "\n\n";
                }

                setResume(text || "Could not extract text from this PDF.");
                return;
            }

            setResume(
                "Unsupported file type. Please upload a .pdf, .docx, or .txt file."
            );
        } catch (error) {
            console.error("File upload error:", error);
            setResume("Could not read the uploaded file.");
        }
    };

    const analyzeResume = async () => {
        if (hasReachedFreeLimit) {
            setAnalysis(
                "You have used all 3 free analyses. Continue with Google or upgrade to Pro."
            );
            setImprovedResume("");
            setCoverLetter("");
            setActiveTab("analysis");
            return;
        }

        if (hasReachedSignedInLimit) {
            setAnalysis(
                "You already used your signed-in bonus analysis. Upgrade to Pro or come back tomorrow."
            );
            setImprovedResume("");
            setCoverLetter("");
            setActiveTab("analysis");
            return;
        }

        if (!resume || !job) {
            setAnalysis("Please paste both your resume and the job posting.");
            setActiveTab("analysis");
            return;
        }

        setLoading(true);
        setAnalysis("");
        setImprovedResume("");
        setCoverLetter("");
        setActiveTab("analysis");

        try {
            const response = await fetch("/api/analyze", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    resume,
                    job,
                    userId: user?.id || null,
                    userEmail: user?.email || null,
                }),
            });

            const text = await response.text();

            let data;
            try {
                data = JSON.parse(text);
            } catch {
                setAnalysis("Server returned an invalid response.");
                setLoading(false);
                return;
            }

            if (!response.ok) {
                setAnalysis(`Error: ${data.error || "Request failed."}`);
                setLoading(false);
                return;
            }

            setAnalysis(data.analysis || "");
            setImprovedResume(data.improvedResume || "");
            setCoverLetter(data.coverLetter || "");
            setActiveTab("analysis");

            if (!user) {
                const newCount = attemptCount + 1;
                saveAttemptCount(newCount);
            } else {
                setSignedInAnalysisCount(data.signedInAnalysisCount || 0);
                setIsPro(Boolean(data.isPro));
                await fetchHistory(user.id);
            }
        } catch {
            setAnalysis("Error: Could not connect to the server.");
        } finally {
            setLoading(false);
        }
    };

    const renderTabContent = () => {
        if (activeTab === "analysis") {
            return (
                <pre className="whitespace-pre-wrap break-words text-sm leading-7 text-neutral-100">
                    {analysis}
                </pre>
            );
        }

        if (activeTab === "resume") {
            return (
                <pre className="whitespace-pre-wrap break-words text-sm leading-7 text-neutral-100">
                    {improvedResume}
                </pre>
            );
        }

        return (
            <pre className="whitespace-pre-wrap break-words text-sm leading-7 text-neutral-100">
                {coverLetter}
            </pre>
        );
    };

    const getTabTitle = () => {
        if (activeTab === "analysis") return "Analysis Result";
        if (activeTab === "resume") return "Improved Resume";
        return "Cover Letter";
    };

    return (
        <main className="min-h-screen bg-neutral-950 text-white px-6 py-12">
            <div className="mx-auto max-w-7xl">
                <div className="text-center mb-12">
                    <div className="inline-block mb-4 rounded-full border border-neutral-700 bg-neutral-900 px-4 py-1 text-sm text-neutral-300">
                        AI Resume Analyzer
                    </div>

                    <h1 className="text-5xl md:text-6xl font-bold mb-4">
                        Analyze Your Resume
                    </h1>

                    <p className="text-lg md:text-xl text-neutral-300 max-w-3xl mx-auto leading-8">
                        Upload your resume, paste a job description or public job URL, and
                        get a match score, rewritten resume, and tailored cover letter.
                    </p>

                    <div className="mt-6 space-y-2 text-sm text-neutral-400">
                        {!user ? (
                            <div>
                                Free analyses used: {attemptCount} / {FREE_ANALYSIS_LIMIT}
                            </div>
                        ) : isPro ? (
                            <div>Signed in as {user.email} - Pro user with unlimited access</div>
                        ) : (
                            <div>
                                Signed in as {user.email} - bonus analysis used:{" "}
                                {signedInAnalysisCount} / {SIGNED_IN_BONUS_LIMIT}
                            </div>
                        )}

                        {user && (
                            <button
                                onClick={signOut}
                                className="rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800"
                            >
                                Sign Out
                            </button>
                        )}
                    </div>
                </div>

                {showPaywall && (
                    <div className="mb-8 rounded-3xl border border-neutral-800 bg-neutral-900 p-8 shadow-xl">
                        <div className="text-center mb-8">
                            <h2 className="text-3xl font-bold text-white mb-2">
                                Unlock More Resume Power
                            </h2>
                            <p className="text-neutral-300 max-w-2xl mx-auto">
                                You have reached your current free usage limit. Continue with
                                Google for your bonus analysis, or upgrade to Pro for unlimited
                                access.
                            </p>
                        </div>

                        <div className="grid gap-6 md:grid-cols-2">
                            <div className="rounded-2xl border border-neutral-800 bg-neutral-950 p-6">
                                <div className="mb-4">
                                    <div className="text-sm uppercase tracking-widest text-neutral-400">
                                        Free Plan
                                    </div>
                                    <div className="text-2xl font-bold text-white mt-2">$0</div>
                                </div>

                                <ul className="space-y-3 text-neutral-300">
                                    <li>- 3 anonymous analyses</li>
                                    <li>- 1 signed-in bonus analysis</li>
                                    <li>- Resume upload</li>
                                    <li>- Analysis, improved resume, cover letter</li>
                                    <li>- Copy and download results</li>
                                </ul>

                                {!user && hasReachedFreeLimit && (
                                    <button
                                        onClick={signInWithGoogle}
                                        className="mt-6 w-full rounded-xl border border-neutral-700 bg-neutral-900 px-6 py-3 text-base font-semibold text-white transition hover:bg-neutral-800"
                                    >
                                        Continue with Google
                                    </button>
                                )}

                                {user && hasReachedSignedInLimit && (
                                    <button
                                        className="mt-6 w-full rounded-xl border border-neutral-700 bg-neutral-900 px-6 py-3 text-base font-semibold text-white opacity-60 cursor-not-allowed"
                                        disabled
                                    >
                                        Free Plan Limit Reached
                                    </button>
                                )}
                            </div>

                            <div className="rounded-2xl border border-green-500/30 bg-green-500/10 p-6">
                                <div className="mb-4">
                                    <div className="text-sm uppercase tracking-widest text-green-300">
                                        Pro Plan
                                    </div>
                                    <div className="text-2xl font-bold text-white mt-2">
                                        $9/month
                                    </div>
                                </div>

                                <ul className="space-y-3 text-neutral-200">
                                    <li>- Unlimited resume analyses</li>
                                    <li>- Unlimited improved resumes</li>
                                    <li>- Unlimited cover letters</li>
                                    <li>- Saved history dashboard</li>
                                    <li>- Best option for active job seekers</li>
                                </ul>

                                <button
                                    onClick={handleUpgradeClick}
                                    className="mt-6 w-full rounded-xl bg-white px-6 py-3 text-base font-semibold text-black transition hover:bg-neutral-200"
                                >
                                    Upgrade to Pro
                                </button>
                            </div>
                        </div>

                        <div className="mt-6 text-center">
                            <button
                                onClick={clearAll}
                                className="text-sm text-neutral-400 hover:text-white transition"
                            >
                                Come Back Tomorrow
                            </button>
                        </div>
                    </div>
                )}

                <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
                    <div className="space-y-8">
                        <div className="grid gap-6 md:grid-cols-2">
                            <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6 shadow-lg">
                                <label className="block text-lg font-semibold mb-3 text-neutral-100">
                                    Resume
                                </label>

                                <div className="mb-4 flex flex-wrap gap-3">
                                    <button
                                        onClick={handleResumeUploadClick}
                                        className="rounded-lg border border-neutral-700 bg-neutral-800 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-700"
                                    >
                                        Upload Resume
                                    </button>

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept=".pdf,.doc,.docx,.txt"
                                        onChange={handleResumeFileChange}
                                        className="hidden"
                                    />
                                </div>

                                <textarea
                                    value={resume}
                                    onChange={(e) => setResume(e.target.value)}
                                    className="w-full h-80 rounded-xl border border-neutral-700 bg-neutral-950 p-4 text-neutral-100 placeholder-neutral-500 outline-none focus:ring-2 focus:ring-white"
                                    placeholder="Paste your full resume here..."
                                />
                            </div>

                            <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6 shadow-lg">
                                <label className="block text-lg font-semibold mb-3 text-neutral-100">
                                    Job Posting
                                </label>

                                <div className="mb-4 space-y-3">
                                    <input
                                        type="text"
                                        value={jobUrl}
                                        onChange={(e) => setJobUrl(e.target.value)}
                                        className="w-full rounded-xl border border-neutral-700 bg-neutral-950 p-3 text-neutral-100 placeholder-neutral-500 outline-none focus:ring-2 focus:ring-white"
                                        placeholder="Paste a public job URL here..."
                                    />

                                    <button
                                        onClick={extractJobFromUrl}
                                        disabled={extractingJob}
                                        className="rounded-lg border border-neutral-700 bg-neutral-800 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-700 disabled:opacity-60"
                                    >
                                        {extractingJob ? "Extracting..." : "Extract Job From URL"}
                                    </button>
                                </div>

                                <textarea
                                    value={job}
                                    onChange={(e) => setJob(e.target.value)}
                                    className="w-full h-56 rounded-xl border border-neutral-700 bg-neutral-950 p-4 text-neutral-100 placeholder-neutral-500 outline-none focus:ring-2 focus:ring-white"
                                    placeholder="Paste the job description here..."
                                />
                            </div>
                        </div>

                        <div className="mt-8 flex flex-wrap justify-center gap-4">
                            <button
                                onClick={analyzeResume}
                                disabled={loading || showPaywall}
                                className="rounded-xl bg-white px-8 py-4 text-lg font-semibold text-black transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading
                                    ? "Analyzing..."
                                    : showPaywall
                                        ? "Upgrade to Continue"
                                        : "Analyze My Resume"}
                            </button>

                            <button
                                onClick={clearAll}
                                className="rounded-xl border border-neutral-700 bg-neutral-900 px-8 py-4 text-lg font-semibold text-white transition hover:bg-neutral-800"
                            >
                                Clear All
                            </button>

                            {!user && (
                                <button
                                    onClick={signInWithGoogle}
                                    className="rounded-xl border border-neutral-700 bg-neutral-900 px-8 py-4 text-lg font-semibold text-white transition hover:bg-neutral-800"
                                >
                                    Continue with Google
                                </button>
                            )}
                        </div>

                        {analysis && (
                            <div className="mt-10 space-y-6">
                                {matchScore && (
                                    <div className="space-y-6">
                                        <div className="rounded-2xl border border-green-500/30 bg-green-500/10 p-6 text-center shadow-lg">
                                            <div className="mb-2 text-sm uppercase tracking-widest text-green-300">
                                                Match Score
                                            </div>
                                            <div className="text-5xl font-bold text-green-400">
                                                {matchScore}%
                                            </div>
                                        </div>

                                        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6 shadow-lg">
                                            <h2 className="mb-4 text-2xl font-semibold text-white">
                                                ATS Breakdown
                                            </h2>

                                            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                                                <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4 text-center">
                                                    <div className="text-sm text-neutral-400">Keyword Match</div>
                                                    <div className="mt-2 text-3xl font-bold text-white">
                                                        {keywordScore || "--"}%
                                                    </div>
                                                </div>

                                                <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4 text-center">
                                                    <div className="text-sm text-neutral-400">Skills Match</div>
                                                    <div className="mt-2 text-3xl font-bold text-white">
                                                        {skillsScore || "--"}%
                                                    </div>
                                                </div>

                                                <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4 text-center">
                                                    <div className="text-sm text-neutral-400">Experience</div>
                                                    <div className="mt-2 text-3xl font-bold text-white">
                                                        {experienceScore || "--"}%
                                                    </div>
                                                </div>

                                                <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4 text-center">
                                                    <div className="text-sm text-neutral-400">Education</div>
                                                    <div className="mt-2 text-3xl font-bold text-white">
                                                        {educationScore || "--"}%
                                                    </div>
                                                </div>

                                                <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4 text-center">
                                                    <div className="text-sm text-neutral-400">Formatting</div>
                                                    <div className="mt-2 text-3xl font-bold text-white">
                                                        {formattingScore || "--"}%
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6 shadow-lg">
                                    <div className="mb-6 flex flex-col gap-4">
                                        <div className="flex flex-wrap gap-3">
                                            <button
                                                onClick={() => setActiveTab("analysis")}
                                                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${activeTab === "analysis"
                                                        ? "bg-white text-black"
                                                        : "border border-neutral-700 bg-neutral-800 text-white hover:bg-neutral-700"
                                                    }`}
                                            >
                                                Analysis
                                            </button>

                                            <button
                                                onClick={() => setActiveTab("resume")}
                                                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${activeTab === "resume"
                                                        ? "bg-white text-black"
                                                        : "border border-neutral-700 bg-neutral-800 text-white hover:bg-neutral-700"
                                                    }`}
                                            >
                                                Improved Resume
                                            </button>

                                            <button
                                                onClick={() => setActiveTab("coverLetter")}
                                                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${activeTab === "coverLetter"
                                                        ? "bg-white text-black"
                                                        : "border border-neutral-700 bg-neutral-800 text-white hover:bg-neutral-700"
                                                    }`}
                                            >
                                                Cover Letter
                                            </button>
                                        </div>

                                        <div className="flex flex-wrap gap-3">
                                            <button
                                                onClick={copyCurrentTab}
                                                className="rounded-lg border border-neutral-700 bg-neutral-800 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-700"
                                            >
                                                Copy Current Tab
                                            </button>

                                            <button
                                                onClick={downloadCurrentTab}
                                                className="rounded-lg border border-neutral-700 bg-neutral-800 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-700"
                                            >
                                                Download Current Tab
                                            </button>
                                        </div>
                                    </div>

                                    <h2 className="mb-4 text-2xl font-semibold text-white">
                                        {getTabTitle()}
                                    </h2>

                                    <div className="min-h-[300px] rounded-xl border border-neutral-800 bg-neutral-950 p-4">
                                        {renderTabContent()}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <aside className="space-y-6">
                        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6 shadow-lg">
                            <h2 className="text-xl font-semibold text-white mb-4">
                                Account
                            </h2>

                            {!user ? (
                                <div className="space-y-3 text-neutral-300">
                                    <p>Guest mode</p>
                                    <p>3 free analyses available</p>
                                </div>
                            ) : isPro ? (
                                <div className="space-y-3">
                                    <div className="inline-block rounded-full bg-green-500/20 px-3 py-1 text-sm font-medium text-green-300">
                                        Pro Member
                                    </div>
                                    <p className="text-neutral-300">{user.email}</p>
                                    <p className="text-neutral-400">Unlimited analyses unlocked</p>
                                </div>
                            ) : (
                                <div className="space-y-3 text-neutral-300">
                                    <p>{user.email}</p>
                                    <p>
                                        Bonus usage: {signedInAnalysisCount} /{" "}
                                        {SIGNED_IN_BONUS_LIMIT}
                                    </p>
                                </div>
                            )}
                        </div>

                        {user && (
                            <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6 shadow-lg">
                                <h2 className="text-xl font-semibold text-white mb-4">
                                    Recent Analyses
                                </h2>

                                {history.length === 0 ? (
                                    <p className="text-neutral-400 text-sm">
                                        No saved analyses yet.
                                    </p>
                                ) : (
                                    <div className="space-y-3">
                                        {history.map((item, index) => (
                                            <button
                                                key={item.id}
                                                onClick={() => loadHistoryItem(item)}
                                                className="w-full rounded-xl border border-neutral-800 bg-neutral-950 p-4 text-left transition hover:bg-neutral-800"
                                            >
                                                <div className="text-sm font-medium text-white">
                                                    Analysis #{history.length - index}
                                                </div>
                                                <div className="mt-1 text-xs text-neutral-400">
                                                    {new Date(item.created_at).toLocaleString()}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </aside>
                </div>
            </div>
        </main>
    );
}