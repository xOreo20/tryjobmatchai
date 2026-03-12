"use client";

import { useState } from "react";

export default function ResumeBuilderPage() {
    const [jobTitle, setJobTitle] = useState("");
    const [experience, setExperience] = useState("");
    const [skills, setSkills] = useState("");
    const [education, setEducation] = useState("");
    const [result, setResult] = useState("");
    const [loading, setLoading] = useState(false);

    const buildResume = async () => {
        if (!jobTitle || !experience || !skills || !education) {
            setResult("Please fill in all fields first.");
            return;
        }

        setLoading(true);
        setResult("");

        try {
            const response = await fetch("/api/build-resume", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    jobTitle,
                    experience,
                    skills,
                    education,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                setResult(`Error: ${data.error || "Failed to build resume."}`);
                setLoading(false);
                return;
            }

            setResult(data.resume || "No resume generated.");
        } catch {
            setResult("Error: Could not connect to the server.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-neutral-950 text-white px-6 py-12">
            <div className="mx-auto max-w-5xl">
                <div className="text-center mb-12">
                    <h1 className="text-5xl font-bold mb-4">AI Resume Builder</h1>
                    <p className="text-lg text-neutral-400">
                        Build a resume from scratch using AI.
                    </p>
                </div>

                <div className="grid gap-6">
                    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
                        <label className="block text-sm text-neutral-300 mb-2">
                            Job Title
                        </label>
                        <input
                            value={jobTitle}
                            onChange={(e) => setJobTitle(e.target.value)}
                            className="w-full rounded-xl border border-neutral-700 bg-neutral-950 p-4 text-white outline-none focus:ring-2 focus:ring-white"
                            placeholder="Electrical Engineer, Mechanical Designer, etc."
                        />
                    </div>

                    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
                        <label className="block text-sm text-neutral-300 mb-2">
                            Experience
                        </label>
                        <textarea
                            value={experience}
                            onChange={(e) => setExperience(e.target.value)}
                            className="w-full h-36 rounded-xl border border-neutral-700 bg-neutral-950 p-4 text-white outline-none focus:ring-2 focus:ring-white"
                            placeholder="Describe your work experience, internships, projects..."
                        />
                    </div>

                    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
                        <label className="block text-sm text-neutral-300 mb-2">Skills</label>
                        <textarea
                            value={skills}
                            onChange={(e) => setSkills(e.target.value)}
                            className="w-full h-28 rounded-xl border border-neutral-700 bg-neutral-950 p-4 text-white outline-none focus:ring-2 focus:ring-white"
                            placeholder="PLC, SolidWorks, Python, CAD, troubleshooting..."
                        />
                    </div>

                    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
                        <label className="block text-sm text-neutral-300 mb-2">
                            Education
                        </label>
                        <textarea
                            value={education}
                            onChange={(e) => setEducation(e.target.value)}
                            className="w-full h-28 rounded-xl border border-neutral-700 bg-neutral-950 p-4 text-white outline-none focus:ring-2 focus:ring-white"
                            placeholder="Diploma, degree, school name, certifications..."
                        />
                    </div>
                </div>

                <div className="mt-8 text-center">
                    <button
                        onClick={buildResume}
                        disabled={loading}
                        className="rounded-xl bg-white px-8 py-4 text-lg font-semibold text-black transition hover:bg-neutral-200 disabled:opacity-60"
                    >
                        {loading ? "Building..." : "Build Resume"}
                    </button>
                </div>

                {result && (
                    <div className="mt-10 rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
                        <h2 className="text-2xl font-semibold mb-4">Generated Resume</h2>
                        <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4">
                            <pre className="whitespace-pre-wrap break-words text-sm leading-7 text-neutral-100">
                                {result}
                            </pre>
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}