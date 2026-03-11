import OpenAI from "openai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        if (!process.env.OPENAI_API_KEY) {
            return NextResponse.json(
                { error: "OPENAI_API_KEY is missing in .env.local" },
                { status: 500 }
            );
        }

        const { resume, job } = await req.json();

        if (!resume || !job) {
            return NextResponse.json(
                { error: "Missing resume or job posting." },
                { status: 400 }
            );
        }

        const openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });

        const prompt = `
Analyze the resume against the job posting.

Return only plain text in exactly this format and nothing else:

Match Score: X%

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

Important:
- Do not number anything
- Do not change the headings
- Do not add extra commentary outside the format
- X must be a whole number from 0 to 100
- Be specific, practical, and detailed
- Prefer technical and job-relevant feedback over generic advice
- The rewritten bullet points should sound strong, professional, and resume-ready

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

        return NextResponse.json({ result });
    } catch (error: any) {
        console.error("API route error:", error);

        return NextResponse.json(
            { error: error?.message || "Server error during analysis." },
            { status: 500 }
        );
    }
}