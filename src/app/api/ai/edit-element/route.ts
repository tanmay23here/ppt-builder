import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Reuse genAI instance across requests (module-level singleton)
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const model = genAI.getGenerativeModel({
  // gemini-2.0-flash is ~4x faster than gemini-1.5-flash
  model: "gemini-2.5-flash",
  generationConfig: {
    maxOutputTokens: 2048,
    temperature: 0.4,
  },
});

export async function POST(req: NextRequest) {
  try {
    const { oldHTML, userPrompt } = await req.json();

    if (!oldHTML || !userPrompt) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const prompt = `You are an expert HTML/CSS developer working with TailwindCSS.
Modify the following HTML element based on the user's instruction.

User Instruction: "${userPrompt}"

If the user asks to change/regenerate images, use ImageKit with this EXACT format:
<img src="https://ik.imagekit.io/ikmedia/ik-genimg-prompt-{descriptive-prompt}/{name}.jpg" class="object-cover rounded-lg" alt="description" loading="eager">
- Replace {descriptive-prompt} with 3-5 word description separated by hyphens (e.g. "modern-office-workspace")
- Replace {name} with a unique name (e.g. "hero-img")

Rules:
- Keep all existing TailwindCSS classes unless changing them is part of the instruction
- Return ONLY the modified HTML element — no markdown, no explanations, no surrounding tags
- Start directly with the opening HTML tag

HTML to modify:
${oldHTML}`;

    const response = await model.generateContent(prompt);
    let newHTML = response.response.text();

    // Clean response
    newHTML = newHTML
      .replace(/```html\n?/gi, "")
      .replace(/```\n?/g, "")
      .trim();

    return NextResponse.json({ html: newHTML, status: 200 });
  } catch (error: any) {
    console.error("❌ AI element edit failed:", error);
    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
