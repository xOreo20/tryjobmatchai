import OpenAI from "openai";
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

export async function POST(req: Request) {
    try {
        if (!process.env.OPENAI_API_KEY) {
            return NextResponse.json(
                { error: "OPENAI_API_KEY is missing in environment variables." },
                { status: 500 }
            );
        }

        const { resume, job, userId, userEmail } = await req.json();

        if (!resume || !job) {
            return NextResponse.json(
                { error: "Missing resume or job posting." },
                { status: 400 }
            );
        }

        let signedInAnalysisCount = 0;
        let isPro = false;

        if (userId && userEmail) {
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
                        email: userEmail,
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

                signedInAnalysisCount = insertedUser.analysis_count ?? 0;
                isPro = insertedUser.is_pro ?? false;
            } else {
                signedInAnalysisCount = existingUser.analysis_count ?? 0;
                isPro = existingUser.is_pro ?? false;
            }

            if (!isPro && signedInAnalysisCount >= SIGNED_IN_BONUS_LIMIT) {
                return NextResponse.json(
                    {
                        error:
                            "You already used your 1 signed-in bonus analysis. Upgrade or come back tomorrow.",
                    },
                    { status: 403 }
                );
            }
        }

        const openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });

        const prompt = `
Analyze the resume against the job posting.

Return only plain text in exactly this format and nothing else:

=== ANALYSIS ===
Match Score: X%

ATS Breakdown:
Keyword Match: X%
Skills Match: X%
Experience Match: X%
Education Match: X%
Formatting Score: X%

Missing Keywords:
- keyword 1
- keyword 2
- keyword 3
- keyword 4
- keyword 5

Suggested Improvements:
- improvement 1
- improvement 2
- improvement 3
- improvement 4
- improvement 5

Stronger Resume Bullet Points:
- rewritten bullet point 1
- rewritten bullet point 2
- rewritten bullet point 3

Summary:
Write a detailed 4 to 6 sentence paragraph. Explain the candidate's strengths, biggest gaps, how competitive the resume looks for this role, and the top changes that would improve the match most.

=== IMPROVED RESUME ===
Write a stronger improved version of the resume based on the original resume and the job posting.
Keep it realistic, professional, and tailored to the role.
Do not invent fake experience.
Improve wording, clarity, and relevance.

=== COVER LETTER ===
Write a professional cover letter tailored to this specific job and candidate.
Keep it strong, concise, and ready to use.

Important:
- Do not add any extra sections
- Do not add commentary outside the format
- Every score must be a whole number from 0 to 100
- Be specific, practical, and job-relevant
- Do not invent fake qualifications or fake job history

Resume:
${resume}

Job Posting:
${job}
`;

        const completion = await openai.chat.completions.create({
            model: "gpt-4.1-mini",
            messages: [
                {
                    role: "user",
                    content: prompt,
                },
            ],
        });

        const result =
            completion.choices?.[0]?.message?.content || "No analysis returned.";

        const analysisSplit = result.split("=== IMPROVED RESUME ===");
        const analysisPart =
            analysisSplit[0]?.replace("=== ANALYSIS ===", "").trim() || "";

        const resumeSplit = analysisSplit[1]?.split("=== COVER LETTER ===");
        const improvedResumePart = resumeSplit?.[0]?.trim() || "";
        const coverLetterPart = resumeSplit?.[1]?.trim() || "";

        if (userId && userEmail) {
            const supabase = getAdminSupabase();

            const newCount = isPro
                ? signedInAnalysisCount
                : signedInAnalysisCount + 1;

            const { data: updatedUser, error: upsertError } = await supabase
                .from("users")
                .upsert(
                    {
                        id: userId,
                        email: userEmail,
                        analysis_count: newCount,
                        is_pro: isPro,
                    },
                    { onConflict: "id" }
                )
                .select("analysis_count, is_pro")
                .single();

            if (upsertError) {
                return NextResponse.json(
                    { error: upsertError.message },
                    { status: 500 }
                );
            }

            const { error: historyError } = await supabase
                .from("analysis_history")
                .insert({
                    user_id: userId,
                    resume_text: resume,
                    job_text: job,
                    analysis: analysisPart,
                    improved_resume: improvedResumePart,
                    cover_letter: coverLetterPart,
                });

            if (historyError) {
                console.error("History save error:", historyError);
            }

            return NextResponse.json({
                analysis: analysisPart,
                improvedResume: improvedResumePart,
                coverLetter: coverLetterPart,
                signedInAnalysisCount: updatedUser.analysis_count ?? newCount,
                isPro: updatedUser.is_pro ?? isPro,
                signedInBonusLimit: SIGNED_IN_BONUS_LIMIT,
            });
        }

        return NextResponse.json({
            analysis: analysisPart,
            improvedResume: improvedResumePart,
            coverLetter: coverLetterPart,
        });
    } catch (error: any) {
        console.error("API route error:", error);

        return NextResponse.json(
            { error: error?.message || "Server error during analysis." },
            { status: 500 }
        );
    }
}