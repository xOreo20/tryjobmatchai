import { NextResponse } from "next/server";

function stripHtml(html: string) {
    return html
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/\s+/g, " ")
        .trim();
}

export async function POST(req: Request) {
    try {
        const { url } = await req.json();

        if (!url) {
            return NextResponse.json(
                { error: "Missing URL." },
                { status: 400 }
            );
        }

        let parsedUrl: URL;
        try {
            parsedUrl = new URL(url);
        } catch {
            return NextResponse.json(
                { error: "Invalid URL." },
                { status: 400 }
            );
        }

        const response = await fetch(parsedUrl.toString(), {
            headers: {
                "User-Agent":
                    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome Safari",
            },
            cache: "no-store",
        });

        if (!response.ok) {
            return NextResponse.json(
                { error: `Could not fetch page. Status ${response.status}.` },
                { status: 500 }
            );
        }

        const html = await response.text();
        const text = stripHtml(html);

        if (!text || text.length < 200) {
            return NextResponse.json(
                {
                    error:
                        "Could not extract enough job text from this page. Try pasting the job description manually.",
                },
                { status: 500 }
            );
        }

        const shortened = text.slice(0, 12000);

        return NextResponse.json({
            jobText: shortened,
        });
    } catch (error: any) {
        return NextResponse.json(
            {
                error:
                    error?.message ||
                    "Could not extract job description from this URL.",
            },
            { status: 500 }
        );
    }
}