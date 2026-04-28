"use client";

import { generateLayouts } from "@/actions/chatgpt";
import { generateSingleSlide } from "@/actions/slideGenerator";
import type { DesignStyle } from "@/lib/slideTypes";
import { updateSlides } from "@/actions/project";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Slide, Theme } from "@/lib/types";
import { useSlideStore } from "@/store/useSlideStore";
import { CheckCircle2, Loader2, Sparkles, Wand2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import React, { useState } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";

type Props = {
  selectedTheme: Theme;
  themes: Theme[];
  onThemeSelect: (theme: Theme) => void;
};

const ThemePicker = ({ selectedTheme, themes, onThemeSelect }: Props) => {
  const router = useRouter();
  const params = useParams();

  const { project, setSlides, currentTheme } = useSlideStore();
  const [loading, setLoading] = useState(false);
  const [htmlLoading, setHtmlLoading] = useState(false);
  // Track per-slide progress
  const [slideProgress, setSlideProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);



  // ─── HTML Slide Generation (Client-Side Loop to avoid Server Action Timeout) ──
  const handleGenerateHtmlSlides = async () => {
    if (!selectedTheme) {
      toast.error("Please select a theme first.");
      return;
    }
    if (!project?.outlines || project.outlines.length === 0) {
      toast.error("No outlines found. Please create a project with outlines first.");
      return;
    }

    const total = project.outlines.length;
    setHtmlLoading(true);
    setSlideProgress({ done: 0, total });

    const designStyle: DesignStyle = {
      colors: {
        primary: selectedTheme.accentColor,
        secondary: selectedTheme.fontColor,
        background: selectedTheme.backgroundColor,
        text: selectedTheme.fontColor,
        accent: selectedTheme.accentColor,
      },
      designGuide: `${selectedTheme.name} — ${
        selectedTheme.type === "dark" ? "Dark" : "Light"
      } modern design with clean typography and rich visuals`,
      styleName: selectedTheme.name,
    };

    const toastId = toast.loading(
      `⚡ Generating ${total} slides...`
    );

    try {
      const htmlSlides: { code: string }[] = new Array(total);

      for (let i = 0; i < total; i++) {
        const outlineText = project.outlines[i];
        const res = await generateSingleSlide({
          slidePoint: outlineText,
          slideNo: String(i + 1),
        }, designStyle, i);

        if (res.status !== 200 || !res.data) {
           htmlSlides[i] = { code: res.data || `<div class="w-[800px] h-[500px] flex items-center justify-center bg-gray-900 text-white"><p>Slide ${i + 1} failed — click to regenerate</p></div>` };
        } else {
           htmlSlides[i] = { code: res.data };
        }

        setSlideProgress({ done: i + 1, total });

        // Wait 3 seconds between slides to avoid Gemini 429 rate limit
        if (i < total - 1) {
          await new Promise((resolve) => setTimeout(resolve, 3000));
        }
      }

      // Update progress to complete
      setSlideProgress({ done: total, total });

      // Persist & update store
      if (project?.id) {
        await updateSlides(project.id, htmlSlides as any);
      }
      setSlides(htmlSlides as unknown as Slide[]);

      toast.success(`✅ ${htmlSlides.length} slides generated!`, {
        id: toastId,
      });
      router.push(`/presentation/${project?.id}`);
    } catch (error: any) {
      console.error(error);
      toast.error("Generation failed.", {
        id: toastId,
        description: error.message,
      });
    } finally {
      setHtmlLoading(false);
      setSlideProgress(null);
    }
  };

  const progressPct =
    slideProgress && slideProgress.total > 0
      ? Math.round((slideProgress.done / slideProgress.total) * 100)
      : 0;

  return (
    <div
      className="w-[380px] overflow-hidden sticky top-0 h-screen flex flex-col"
      style={{
        backgroundColor:
          selectedTheme.sidebarColor || selectedTheme.backgroundColor,
        borderLeft: `1px solid ${selectedTheme.accentColor}30`,
      }}
    >
      <div className="p-7 space-y-5 flex-shrink-0">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold" style={{ color: selectedTheme.fontColor }}>
            Select Theme
          </h2>
          <p className="text-sm opacity-60" style={{ color: selectedTheme.fontColor }}>
            Choose a theme then generate your presentation
          </p>
        </div>

        {/* ── Generate Presentation ── */}
        <div className="space-y-2">
          <Button
            className="w-full h-11 text-base font-semibold shadow-md hover:shadow-lg transition-all duration-200"
            style={{
              backgroundColor: htmlLoading
                ? selectedTheme.accentColor + "cc"
                : selectedTheme.accentColor,
              color: selectedTheme.backgroundColor,
              border: `2px solid ${selectedTheme.accentColor}`,
            }}
            onClick={handleGenerateHtmlSlides}
            disabled={htmlLoading}
          >
            {htmlLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            {htmlLoading
              ? `Generating${slideProgress ? ` (${slideProgress.done}/${slideProgress.total})` : ""}...`
              : "Generate Presentation ✨"}
          </Button>

          {/* Progress bar */}
          {htmlLoading && slideProgress && (
            <div className="space-y-1">
              <div
                className="w-full h-1.5 rounded-full overflow-hidden"
                style={{ backgroundColor: selectedTheme.accentColor + "20" }}
              >
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: selectedTheme.accentColor }}
                  initial={{ width: "5%" }}
                  animate={{ width: htmlLoading ? "90%" : `${progressPct}%` }}
                  transition={{ duration: 2, ease: "easeInOut" }}
                />
              </div>
              <p className="text-xs opacity-50 text-center" style={{ color: selectedTheme.fontColor }}>
                ⚡ All slides generating in parallel for max speed
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Theme list */}
      <ScrollArea className="flex-grow px-7 pb-7">
        <div className="grid grid-cols-1 gap-3">
          {themes.map((theme) => {
            const isSelected = selectedTheme.name === theme.name;
            return (
              <motion.div
                key={theme.name}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <button
                  onClick={() => onThemeSelect(theme)}
                  className="relative flex flex-col items-start p-4 w-full h-auto rounded-xl border-2 transition-all duration-200 text-left overflow-hidden"
                  style={{
                    fontFamily: theme.fontFamily,
                    background: theme.gradientBackground || theme.backgroundColor,
                    borderColor: isSelected
                      ? theme.accentColor
                      : theme.accentColor + "30",
                    boxShadow: isSelected
                      ? `0 0 0 2px ${theme.accentColor}40`
                      : "none",
                  }}
                >
                  {/* Selected badge */}
                  {isSelected && (
                    <CheckCircle2
                      className="absolute top-2 right-2 h-4 w-4"
                      style={{ color: theme.accentColor }}
                    />
                  )}
                  <div className="w-full flex items-center justify-between mb-1">
                    <span
                      className="text-sm font-bold"
                      style={{ color: theme.fontColor }}
                    >
                      {theme.name}
                    </span>
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: theme.accentColor }}
                    />
                  </div>
                  <div
                    className="text-base font-bold"
                    style={{ color: theme.accentColor }}
                  >
                    Title
                  </div>
                  <div
                    className="text-xs opacity-60"
                    style={{ color: theme.fontColor }}
                  >
                    Body & <span style={{ color: theme.accentColor }}>Accent</span>
                  </div>
                </button>
              </motion.div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
};

export default ThemePicker;
