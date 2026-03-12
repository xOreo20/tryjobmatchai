import Link from "next/link";

export default function HomePage() {
    return (
        <main className="min-h-screen bg-neutral-950 text-white px-6 py-20">
            <div className="mx-auto max-w-6xl">
                <section className="text-center py-12">
                    <div className="inline-block mb-4 rounded-full border border-neutral-700 bg-neutral-900 px-4 py-1 text-sm text-neutral-300">
                        AI Resume Platform
                    </div>

                    <h1 className="text-5xl md:text-7xl font-bold mb-6">
                        Land More Interviews With AI
                    </h1>

                    <p className="mx-auto max-w-3xl text-lg md:text-xl text-neutral-300 leading-8 mb-10">
                        Analyze your resume against real jobs, generate stronger resume
                        versions, create custom cover letters, and track your past analyses
                        in one place.
                    </p>

                    <div className="flex flex-wrap justify-center gap-4">
                        <Link
                            href="/analyze"
                            className="rounded-xl bg-white px-8 py-4 text-lg font-semibold text-black transition hover:bg-neutral-200"
                        >
                            Analyze My Resume
                        </Link>

                        <Link
                            href="/resume-builder"
                            className="rounded-xl border border-neutral-700 bg-neutral-900 px-8 py-4 text-lg font-semibold text-white transition hover:bg-neutral-800"
                        >
                            Build Resume With AI
                        </Link>
                    </div>
                </section>

                <section className="mt-20 grid gap-6 md:grid-cols-3">
                    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
                        <h2 className="text-xl font-semibold mb-3">Resume Analysis</h2>
                        <p className="text-neutral-400 leading-7">
                            Compare your resume against job descriptions and instantly see your
                            match score, missing keywords, and improvement suggestions.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
                        <h2 className="text-xl font-semibold mb-3">AI Resume Rewrite</h2>
                        <p className="text-neutral-400 leading-7">
                            Generate a stronger version of your resume that is better aligned
                            with the role you want.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
                        <h2 className="text-xl font-semibold mb-3">Cover Letter Generator</h2>
                        <p className="text-neutral-400 leading-7">
                            Create tailored cover letters based on your resume and the target
                            job posting in seconds.
                        </p>
                    </div>
                </section>

                <section className="mt-20 rounded-3xl border border-green-500/20 bg-green-500/10 p-8 text-center">
                    <h2 className="text-3xl font-bold mb-4">
                        Built for serious job seekers
                    </h2>
                    <p className="mx-auto max-w-2xl text-neutral-200 leading-8">
                        Whether you are a student, technician, trades worker, or engineer,
                        TryJobMatchAI helps you improve your applications faster and more
                        intelligently.
                    </p>

                    <div className="mt-8">
                        <Link
                            href="/pricing"
                            className="rounded-xl bg-white px-8 py-4 text-lg font-semibold text-black transition hover:bg-neutral-200"
                        >
                            View Pricing
                        </Link>
                    </div>
                </section>
            </div>
        </main>
    );
}