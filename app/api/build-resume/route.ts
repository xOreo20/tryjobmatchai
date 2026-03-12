import OpenAI from "openai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { jobTitle, experience, skills, education } = await req.json();

        if (!jobTitle || !experience || !skills || !education) {
            return NextResponse.json(
                { error: "Missing required fields." },
                { status: 400 }
            );
        }

        if (!process.env.OPENAI_API_KEY) {
            return NextResponse.json(
                { error: "OPENAI_API_KEY is missing in environment variables." },
                { status: 500 }
            );
        }

        const openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });

        const prompt = `
Create a professional resume for this candidate.

Job Title:
${jobTitle}

Experience:
${experience}

Skills:
${skills}

Education:
${education}

Requirements:
- Write a realistic, professional resume
- Include a summary section
- Include a skills section
- Include an experience section with bullet points
- Include education
- Do not invent fake companies or fake degrees
- Make it strong, clear, and ATS-friendly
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
            completion.choices?.[0]?.message?.content || "No resume generated.";

        return NextResponse.json({
            resume: result,
        });
    } catch (error: any) {
        return NextResponse.json(
            { error: error?.message || "Resume generation failed." },
            { status: 500 }
        );
    }
}