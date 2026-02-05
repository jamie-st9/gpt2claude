import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

export async function POST(request: NextRequest) {
  try {
    const { apiKey, filename, content } = await request.json();

    if (!apiKey || typeof apiKey !== "string") {
      return NextResponse.json(
        { error: "API key is required" },
        { status: 400 },
      );
    }

    if (!filename || typeof filename !== "string") {
      return NextResponse.json(
        { error: "Filename is required" },
        { status: 400 },
      );
    }

    if (!content || typeof content !== "string") {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 },
      );
    }

    const client = new Anthropic({
      apiKey,
      defaultHeaders: { "anthropic-beta": "files-api-2025-04-14" },
    });

    const file = new File(
      [new Blob([content], { type: "text/plain" })],
      filename,
    );

    const response = await client.beta.files.upload({ file });

    return NextResponse.json({
      fileId: response.id,
      filename: response.filename,
      sizeBytes: response.size_bytes,
    });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      const retryAfter = error.headers?.get("retry-after");
      return NextResponse.json(
        {
          error: "Rate limited",
          retryAfter: retryAfter ? parseInt(retryAfter, 10) : undefined,
        },
        { status: 429 },
      );
    }

    if (error instanceof Anthropic.AuthenticationError) {
      return NextResponse.json(
        { error: "Invalid API key" },
        { status: 401 },
      );
    }

    return NextResponse.json(
      {
        error: `Upload failed: ${error instanceof Error ? error.message : "Unknown error"}`,
      },
      { status: 500 },
    );
  }
}
