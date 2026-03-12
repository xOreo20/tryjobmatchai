export default function CancelPage() {
    return (
        <main className="min-h-screen flex items-center justify-center bg-neutral-950 text-white">
            <div className="text-center">
                <h1 className="text-4xl font-bold mb-4">Payment Cancelled</h1>
                <p className="text-neutral-300 mb-6">
                    You can upgrade anytime to unlock unlimited analyses.
                </p>
                <a
                    href="/"
                    className="px-6 py-3 bg-white text-black rounded-xl font-semibold"
                >
                    Back to App
                </a>
            </div>
        </main>
    );
}