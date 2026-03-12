import { NextResponse } from "next/server";
import { stripe } from "@/app/lib/stripe";

export async function POST(req: Request) {
    try {
        const { userId, userEmail } = await req.json();

        if (!userId || !userEmail) {
            return NextResponse.json(
                { error: "Missing userId or userEmail." },
                { status: 400 }
            );
        }

        const origin =
            process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

        const session = await stripe.checkout.sessions.create({
            mode: "subscription",
            payment_method_types: ["card"],
            line_items: [
                {
                    price: process.env.STRIPE_PRICE_ID!,
                    quantity: 1,
                },
            ],
            customer_email: userEmail,
            metadata: {
                userId,
            },
            success_url: `${origin}/success`,
            cancel_url: `${origin}/cancel`,
        });

        return NextResponse.json({ url: session.url });
    } catch (error: any) {
        console.error("Stripe checkout error:", error);

        return NextResponse.json(
            { error: error.message || "Stripe checkout failed." },
            { status: 500 }
        );
    }
}