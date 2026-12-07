import { NextRequest, NextResponse } from "next/server";
import { extractFactsFromCvText } from "@/lib/cv-parser";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const body = await req.json();
      const rawText = typeof body.text === "string" ? body.text : "";
      if (!rawText.trim()) {
        return NextResponse.json(
          { error: "Please provide CV text to extract facts from." },
          { status: 400 }
        );
      }
      const extracted = extractFactsFromCvText(rawText, body.fileName || "Pasted CV");
      return NextResponse.json({ extracted, textLength: rawText.length });
    }

    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No file uploaded. Upload a PDF, DOCX, or TXT CV." },
        { status: 400 }
      );
    }

    const fileName = file.name || "resume";
    const lower = fileName.toLowerCase();
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    let text = "";

    if (lower.endsWith(".pdf")) {
      const { extractText } = await import("unpdf");
      const result = await extractText(new Uint8Array(arrayBuffer), {
        mergePages: true,
      });
      text = Array.isArray(result.text) ? result.text.join("\n") : result.text;
    } else if (lower.endsWith(".docx")) {
      const mammoth = await import("mammoth");
      const result = await mammoth.extractRawText({ buffer });
      text = result.value || "";
    } else if (lower.endsWith(".txt") || lower.endsWith(".md")) {
      text = buffer.toString("utf-8");
    } else {
      return NextResponse.json(
        { error: "Unsupported format. Please upload a .pdf, .docx, or .txt file." },
        { status: 400 }
      );
    }

    if (!text.trim()) {
      return NextResponse.json(
        { error: "Could not extract readable text from this file. Try pasting your CV text directly." },
        { status: 422 }
      );
    }

    const extracted = extractFactsFromCvText(text, fileName);
    return NextResponse.json({
      extracted,
      textLength: text.length,
      previewSnippet: text.slice(0, 400),
    });
  } catch (err) {
    console.error("CV parse error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Failed to parse CV: ${err.message}`
            : "Failed to parse CV.",
      },
      { status: 500 }
    );
  }
}
