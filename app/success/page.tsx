"use client";

import { useEffect, useState } from "react";
import { supabase } from "../supabase";

export default function SuccessPage() {
    const [status, setStatus] = useState("Activating Pro...");

    useEffect(() => {
        const activatePro = async () => {
            const {
                data: { session },
            } = await supabase.auth.getSession();

            const user = session?.user;

            console.log("Success page session user:", user);

            if (!user?.id || !user?.email) {
                setStatus("Could not find signed-in user. Please sign in again.");
                return;
            }

            try {
                const response = await fetch("/api/stripe/activate", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        userId: user.id,
                        email: user.email,
                    }),
                });

                const text = await response.text();

                let data;
                try {
                    data = JSON.parse(text);
                } catch {
                    setStatus(`Activation returned invalid response: ${text}`);
                    return;
                }

                if (!response.ok) {
                    setStatus(data.error || "Could not activate Pro.");
                    console.log("Activate route error:", data);
                    return;
                }

                setStatus("Your Pro subscription is now active.");
            } catch (error) {
                console.error("Activation fetch error:", error);
                setStatus("Could not activate Pro.");
            }
        };

        activatePro();
    }, []);

    return (
        <main className="min-h-screen flex items-center justify-center bg-neutral-950 text-white px-6">
            <div className="text-center max-w-xl">
                <h1 className="text-4xl font-bold mb-4">Payment Successful</h1>
                <p className="text-neutral-300 mb-6 whitespace-pre-wrap">{status}</p>
                <a
                    href="/"
                    className="px-6 py-3 bg-white text-black rounded-xl font-semibold"
                >
                    Return to App
                </a>
            </div>
        </main>
    );
}