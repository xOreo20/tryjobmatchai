import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getAdminSupabase() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !serviceRoleKey) {
        throw new Error("Missing Supabase server environment variables.");
    }

    return createClient(url, serviceRoleKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
        },
    });
}

export async function POST(req: Request) {
    try {
        const { userId, email } = await req.json();

        if (!userId || !email) {
            return NextResponse.json(
                { error: "Missing userId or email." },
                { status: 400 }
            );
        }

        const supabase = getAdminSupabase();

        const { data, error } = await supabase
            .from("users")
            .upsert(
                {
                    id: userId,
                    email,
                    is_pro: true,
                },
                { onConflict: "id" }
            )
            .select()
            .single();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ success: true, user: data });
    } catch (error: any) {
        return NextResponse.json(
            { error: error?.message || "Failed to activate Pro." },
            { status: 500 }
        );
    }
}