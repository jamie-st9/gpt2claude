import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

export async function POST(request: NextRequest) {
  try {
    const { apiKey } = await request.json();

    if (!apiKey || typeof apiKey !== "string") {
      return NextResponse.json(
        { valid: false, error: "API key is required" },
        { status: 400 },
      );
    }

    if (!apiKey.startsWith("sk-ant-")) {
      return NextResponse.json(
        { valid: false, error: "Invalid API key format" },
        { status: 400 },
      );
    }

    const client = new Anthropic({
      apiKey,
      defaultHeaders: { "anthropic-beta": "files-api-2025-04-14" },
    });

    await client.beta.files.list();

    return NextResponse.json({ valid: true });
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      return NextResponse.json(
        { valid: false, error: "Invalid API key" },
        { status: 401 },
      );
    }

    if (error instanceof Anthropic.APIConnectionError) {
      return NextResponse.json(
        { valid: false, error: "Connection failed" },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        valid: false,
        error: error instanceof Error ? error.message : "Validation failed",
      },
      { status: 500 },
    );
  }
}
