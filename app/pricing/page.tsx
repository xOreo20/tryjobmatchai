import Link from "next/link";

export default function PricingPage() {
    return (
        <main className="min-h-screen bg-neutral-950 text-white px-6 py-20">
            <div className="mx-auto max-w-5xl">
                <div className="text-center mb-14">
                    <h1 className="text-5xl font-bold mb-4">Simple Pricing</h1>
                    <p className="text-lg text-neutral-400">
                        Start free, then upgrade when you want unlimited access.
                    </p>
                </div>

                <div className="grid gap-8 md:grid-cols-2">
                    <div className="rounded-3xl border border-neutral-800 bg-neutral-900 p-8">
                        <div className="text-sm uppercase tracking-widest text-neutral-400">
                            Free
                        </div>
                        <div className="mt-3 text-5xl font-bold">$0</div>

                        <ul className="mt-8 space-y-4 text-neutral-300">
                            <li>- 3 anonymous resume analyses</li>
                            <li>- 1 signed-in bonus analysis</li>
                            <li>- Resume upload support</li>
                            <li>- Resume match score</li>
                            <li>- Improved resume output</li>
                            <li>- Cover letter generation</li>
                        </ul>

                        <div className="mt-8">
                            <Link
                                href="/analyze"
                                className="inline-block rounded-xl border border-neutral-700 bg-neutral-950 px-6 py-3 font-semibold text-white transition hover:bg-neutral-800"
                            >
                                Start Free
                            </Link>
                        </div>
                    </div>

                    <div className="rounded-3xl border border-green-500/30 bg-green-500/10 p-8">
                        <div className="text-sm uppercase tracking-widest text-green-300">
                            Pro
                        </div>
                        <div className="mt-3 text-5xl font-bold">$9/month</div>

                        <ul className="mt-8 space-y-4 text-neutral-100">
                            <li>- Unlimited resume analyses</li>
                            <li>- Unlimited improved resumes</li>
                            <li>- Unlimited cover letters</li>
                            <li>- Saved analysis history</li>
                            <li>- ATS breakdown insights</li>
                            <li>- Access to future premium tools</li>
                        </ul>

                        <div className="mt-8">
                            <Link
                                href="/analyze"
                                className="inline-block rounded-xl bg-white px-6 py-3 font-semibold text-black transition hover:bg-neutral-200"
                            >
                                Go Pro
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}