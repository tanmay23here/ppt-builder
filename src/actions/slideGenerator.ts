"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";
import type { DesignStyle, GeneratedSlide, SlideOutline } from "@/lib/slideTypes";

// Re-export types so existing imports from "/actions/slideGenerator" keep working
export type { DesignStyle, GeneratedSlide, SlideOutline };

// ─── Rate-limit helpers ──────────────────────────────────────────────────────

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Retries an async function with exponential backoff on 429 / RESOURCE_EXHAUSTED.
 * Delays: 3s → 6s → 12s
 */
async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  baseDelayMs = 3000
): Promise<T> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: any) {
      const isRetryableError =
        err?.message?.includes("429") ||
        err?.message?.includes("503") ||
        err?.message?.includes("500") ||
        err?.message?.includes("RESOURCE_EXHAUSTED") ||
        [429, 503, 500, 502, 504].includes(err?.status);

      if (isRetryableError && attempt < maxRetries) {
        const delay = baseDelayMs * Math.pow(2, attempt);
        console.warn(
          `⚠️ Gemini API Error (Retryable): ${err?.message || err}. Retry ${attempt + 1}/${maxRetries} in ${delay / 1000}s…`
        );
        await sleep(delay);
        continue;
      }
      throw err;
    }
  }
  throw new Error("Max retries exceeded");
}

// ─── Prompt ──────────────────────────────────────────────────────────────────

const SLIDER_PROMPT = `You are an expert HTML/CSS developer. Generate ONLY the HTML body content for a 16:9 presentation slide.

Requirements:
- Design Style: {DESIGN_STYLE}
- Use TailwindCSS classes with these colors: {COLORS_CODE}
- Slide metadata: {METADATA}

STRICT LAYOUT & ALIGNMENT RULES:
1. Slide Dimensions: EXACTLY w-[800px] and h-[500px]. The root div must have "relative overflow-hidden flex flex-col p-8 box-border" to contain everything safely.
2. No Overflow: All inner containers MUST use "min-h-0 overflow-hidden" within flex or grid layouts to prevent content from spilling outside the slide.
3. Spacing & Overlap: NEVER use absolute positioning for text. ALWAYS use flexbox with "gap-4" or "gap-6" to maintain consistent spacing between elements and prevent text overlap.
4. Text Handling: Use appropriate text sizing (e.g., text-3xl for titles, text-base for paragraphs). Use "leading-relaxed line-clamp-4" on paragraphs to prevent text from overflowing visually. Add "break-words" to avoid horizontal overflow.
5. Images: Images MUST be placed inside a dedicated flex/grid container with "relative w-full h-full min-h-[150px] overflow-hidden rounded-xl". The <img> tag itself MUST have "absolute inset-0 w-full h-full object-cover".
6. Layout Types: Use simple, robust structures like "flex flex-row gap-8 h-full" for left/right splits or "flex flex-col gap-4 h-full" for top/bottom splits.
7. Fill available space cleanly by using "flex-1" or "h-full" on flex children.

- **IMPORTANT**: Include at least 1-2 relevant images in EVERY slide using this EXACT ImageKit format:
  <img src="https://ik.imagekit.io/ikmedia/ik-genimg-prompt-{descriptive-image-prompt}/{image-name}.jpg" class="absolute inset-0 w-full h-full object-cover" alt="description" loading="eager">
- Replace {descriptive-image-prompt} with detailed 3-5 word description separated by hyphens (e.g., "modern-office-team-meeting")
- Replace {image-name} with a unique name (e.g., "hero-image")
- Images are REQUIRED - do not skip them
- No explanatory text, no markdown formatting

Return ONLY the slide HTML wrapped in:
<div class="w-[800px] h-[500px] relative overflow-hidden p-8 flex flex-col gap-4 box-border">
  <!-- Your robustly constrained slide content here -->
</div>

Do NOT include any text before or after the HTML code. Start directly with <div and end with </div>.`;

// ─── HTML cleaner ─────────────────────────────────────────────────────────────

const cleanHTMLCode = (text: string): string => {
  let cleaned = text
    .replace(/```html\n?/gi, "")
    .replace(/```\n?/g, "")
    .trim();

  const phrasesToRemove = [
    /^Sure[,\s]+here'?s?\s+a?\s+slide\s+code[^:]*:\s*/gi,
    /^Here'?s?\s+a?\s+slide[^:]*:\s*/gi,
    /^This\s+code\s+will\s+create[^\.]*\.\s*/gi,
    /^The\s+slide[^\.]*\.\s*/gi,
    /\n*This\s+code[^\n]*$/gi,
    /\n*The\s+image[^\n]*$/gi,
    /\n*Note:[^\n]*$/gi,
  ];

  phrasesToRemove.forEach((phrase) => {
    cleaned = cleaned.replace(phrase, "");
  });

  const divMatch = cleaned.match(
    /<div[^>]*class="w-\[800px\] h-\[500px\][^>]*>[\s\S]*<\/div>/i
  );
  if (divMatch) {
    cleaned = divMatch[0];
  }

  return cleaned.trim();
};

// ─── Fallback slide content ───────────────────────────────────────────────────

const fallbackSlide = (index: number) =>
  `<div class="w-[800px] h-[500px] flex items-center justify-center bg-gray-900 text-white">
    <p>Slide ${index + 1} — click to regenerate</p>
  </div>`;

// ─── Single slide (with retry) ────────────────────────────────────────────────

export const generateSingleSlide = async (
  outline: SlideOutline,
  designStyle: DesignStyle,
  slideIndex: number
): Promise<{ status: number; data?: string; error?: string }> => {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = SLIDER_PROMPT.replace(
    "{DESIGN_STYLE}",
    designStyle?.designGuide ?? "Modern Dark"
  )
    .replace("{COLORS_CODE}", JSON.stringify(designStyle?.colors))
    .replace("{METADATA}", JSON.stringify(outline));

  const geminiPrompt = `You are an expert HTML/CSS developer. Generate clean, modern presentation slides.\n\n${prompt}`;

  try {
    const fullText = await withRetry(async () => {
      const response = await model.generateContent(geminiPrompt);
      return response.response.text();
    });
    return { status: 200, data: cleanHTMLCode(fullText) };
  } catch (err: any) {
    console.error(`❌ Error generating slide ${slideIndex + 1}:`, err);
    const is429 =
      err?.message?.includes("429") ||
      err?.message?.includes("RESOURCE_EXHAUSTED");
    return {
      status: is429 ? 429 : 500,
      error: is429 ? "Rate limit exceeded" : err.message,
      data: fallbackSlide(slideIndex),
    };
  }
};

// ─── All slides (batched to respect rate limits) ──────────────────────────────

/**
 * Generates all HTML slides. Processes BATCH_SIZE slides concurrently
 * with a pause between batches to stay within Gemini's rate limits.
 */
const BATCH_SIZE = 1;        // Processing 1 by 1 is safest for free tier
const BATCH_DELAY_MS = 3000; // 3 seconds pause between slides

export const generateAllHtmlSlides = async (
  outlines: string[],
  designStyle: DesignStyle
): Promise<{ status: number; data?: GeneratedSlide[]; error?: string }> => {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const results: GeneratedSlide[] = new Array(outlines.length);

    // Split into batches
    for (let batchStart = 0; batchStart < outlines.length; batchStart += BATCH_SIZE) {
      const batchEnd = Math.min(batchStart + BATCH_SIZE, outlines.length);
      const batchIndices = Array.from(
        { length: batchEnd - batchStart },
        (_, k) => batchStart + k
      );

      // Run this batch in parallel (which is just 1 if BATCH_SIZE=1)
      await Promise.all(
        batchIndices.map(async (i) => {
          const outlineText = outlines[i];
          const outline: SlideOutline = {
            slidePoint: outlineText,
            slideNo: String(i + 1),
          };

          const prompt = SLIDER_PROMPT.replace(
            "{DESIGN_STYLE}",
            designStyle?.designGuide ?? "Modern Dark"
          )
            .replace("{COLORS_CODE}", JSON.stringify(designStyle?.colors))
            .replace("{METADATA}", JSON.stringify(outline));

          const geminiPrompt = `You are an expert HTML/CSS developer. Generate clean, modern presentation slides.\n\n${prompt}`;

          try {
            const fullText = await withRetry(async () => {
              const response = await model.generateContent(geminiPrompt);
              return response.response.text();
            });
            results[i] = { code: cleanHTMLCode(fullText), slideIndex: i };
          } catch (err: any) {
            console.error(`❌ Slide ${i + 1} generation failed:`, err);
            results[i] = { code: fallbackSlide(i), slideIndex: i };
          }
        })
      );

      // Pause between batches — skip after the last one
      if (batchEnd < outlines.length) {
        console.log(
          `✅ Slide ${batchEnd} done. Waiting ${BATCH_DELAY_MS}ms before next…`
        );
        await sleep(BATCH_DELAY_MS);
      }
    }

    return { status: 200, data: results };
  } catch (error: any) {
    console.error("❌ generateAllHtmlSlides failed:", error);
    return { status: 500, error: error.message };
  }
};
