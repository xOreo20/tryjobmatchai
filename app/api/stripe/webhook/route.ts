import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

function getAdminSupabase() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

    return createClient(url, serviceRoleKey, {
        auth: { autoRefreshToken: false, persistSession: false },
    });
}

export async function POST(req: Request) {
    try {
        const body = await req.text();
        const sig = req.headers.get("stripe-signature")!;

        const event = stripe.webhooks.constructEvent(
            body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET!
        );

        if (event.type === "checkout.session.completed") {
            const session = event.data.object as Stripe.Checkout.Session;

            const userId = session.metadata?.userId;
            const email = session.customer_email;

            if (!userId || !email) {
                return NextResponse.json({ received: true });
            }

            const supabase = getAdminSupabase();

            await supabase.from("users").upsert(
                {
                    id: userId,
                    email,
                    is_pro: true,
                },
                { onConflict: "id" }
            );
        }

        return NextResponse.json({ received: true });
    } catch (err: any) {
        console.error("Stripe webhook error:", err.message);
        return new NextResponse("Webhook Error", { status: 400 });
    }
}