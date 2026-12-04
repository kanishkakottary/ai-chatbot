import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

type ChatMessage = {
  role: "user" | "model";
  content: string;
};

export async function POST(request: Request) {
  try {
    const { messages } = (await request.json()) as {
      messages?: ChatMessage[];
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Please enter a message." },
        { status: 400 },
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is missing. Add GEMINI_API_KEY to .env.local." },
        { status: 500 },
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const recentMessages = messages.slice(-20).map((message) => ({
      role: message.role,
      parts: [{ text: message.content }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: recentMessages,
      config: {
        systemInstruction:
          "You are Nova, a helpful, friendly, and concise AI assistant.",
      },
    });

    const message = response.text?.trim();
    if (!message) {
      return NextResponse.json(
        { error: "The assistant returned an empty response." },
        { status: 502 },
      );
    }

    return NextResponse.json({ message });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to reach the AI assistant.",
      },
      { status: 500 },
    );
  }
}
