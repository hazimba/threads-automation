import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const contentSchema = z.object({
  topic: z.string().trim().min(1, "Topic is required"),
  language: z.enum(["ms", "en", "mixed"]),
  prompt: z.string(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validated = contentSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        {
          error: "Invalid request data",
          details: validated.error.flatten(),
        },
        { status: 400 }
      );
    }

    const webhookUrl = process.env.N8N_WEBHOOK_AUTO_GENERATE_CONTENT_THREADS;

    if (!webhookUrl) {
      throw new Error("Missing n8n webhook URL");
    }

    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(validated.data),
    });

    const rawResponse = await response.text();

    console.log("n8n status:", response.status);
    console.log("n8n response:", rawResponse);

    if (!response.ok) {
      throw new Error(`n8n workflow failed: ${response.status}`);
    }

    const data = JSON.parse(rawResponse);

    return NextResponse.json({
      success: true,
      generated_content: data.generated_content,
    });
  } catch (error) {
    console.error("Content generation error:", error);

    return NextResponse.json(
      {
        error: "Failed to generate content",
      },
      { status: 500 }
    );
  }
}
