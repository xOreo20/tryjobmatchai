import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const SIGNED_IN_BONUS_LIMIT = 1;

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

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const userId = searchParams.get("userId");
        const email = searchParams.get("email");

        if (!userId || !email) {
            return NextResponse.json(
                { error: "Missing userId or email." },
                { status: 400 }
            );
        }

        const supabase = getAdminSupabase();

        const { data: existingUser, error: selectError } = await supabase
            .from("users")
            .select("id, email, analysis_count, is_pro")
            .eq("id", userId)
            .maybeSingle();

        if (selectError) {
            return NextResponse.json(
                { error: selectError.message },
                { status: 500 }
            );
        }

        if (!existingUser) {
            const { data: insertedUser, error: insertError } = await supabase
                .from("users")
                .insert({
                    id: userId,
                    email,
                    analysis_count: 0,
                    is_pro: false,
                })
                .select("analysis_count, is_pro")
                .single();

            if (insertError) {
                return NextResponse.json(
                    { error: insertError.message },
                    { status: 500 }
                );
            }

            return NextResponse.json({
                analysisCount: insertedUser.analysis_count ?? 0,
                isPro: insertedUser.is_pro ?? false,
                signedInBonusLimit: SIGNED_IN_BONUS_LIMIT,
            });
        }

        return NextResponse.json({
            analysisCount: existingUser.analysis_count ?? 0,
            isPro: existingUser.is_pro ?? false,
            signedInBonusLimit: SIGNED_IN_BONUS_LIMIT,
        });
    } catch (error: any) {
        console.error("Usage route error:", error);

        return NextResponse.json(
            { error: error?.message || "Server error while fetching usage." },
            { status: 500 }
        );
    }
}