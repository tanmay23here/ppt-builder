"use client";

import { useSlideStore } from "@/store/useSlideStore";
import { AnimatePresence, motion } from "framer-motion";
import React, { useEffect, useRef, useState } from "react";
import { MasterRecursiveComponent } from "../Editor/MasterRecursiveComponent";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

type Props = {
  onClose: () => void;
};

// Detect HTML slide (PPT Generator mode)
const isHtmlSlide = (slide: any): slide is { code: string } =>
  typeof slide === "object" && slide !== null && typeof slide.code === "string";

/** Full-screen iframe for HTML slides */
const HtmlSlideView = ({
  code,
  colors,
}: {
  code: string;
  colors: Record<string, string>;
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    const doc = iframe.contentDocument;
    if (!doc) return;

    const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = { theme: { extend: { colors: ${JSON.stringify(colors)} } } };
  </script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" crossorigin="anonymous" />
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 0; overflow: hidden; width: 800px; height: 500px; }
  </style>
</head>
${code}
</html>`;

    doc.open();
    doc.write(fullHtml);
    doc.close();
  }, [code, colors]);

  return (
    <div
      className="w-full h-full relative"
      style={{ background: "#000" }}
    >
      <iframe
        ref={iframeRef}
        className="border-0 absolute inset-0"
        style={{
          width: "800px",
          height: "500px",
          transform: "scale(var(--slide-scale, 1))",
          transformOrigin: "top left",
        }}
        sandbox="allow-scripts allow-same-origin"
        title="Slide Preview"
      />
      <style>{`
        :root {
          --slide-scale: min(calc(100vw / 800), calc(100vh / 500));
        }
      `}</style>
    </div>
  );
};

const PresentationMode = ({ onClose }: Props) => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const { getOrderedSlides, currentTheme, slides: rawSlides } = useSlideStore();

  // Use rawSlides directly for HTML mode (getOrderedSlides needs slideOrder which HTML slides lack)
  const isHtml = rawSlides.length > 0 && isHtmlSlide(rawSlides[0]);
  const slides = isHtml ? (rawSlides as any[]) : getOrderedSlides();

  const isLastSlide = currentSlideIndex === slides.length - 1;

  const gotToPreviousSlide = () =>
    setCurrentSlideIndex((prev) => Math.max(prev - 1, 0));

  const goToNextSlide = () => {
    if (isLastSlide) {
      onClose();
    } else {
      setCurrentSlideIndex((prev) => Math.min(prev + 1, slides.length - 1));
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        goToNextSlide();
      } else if (e.key === "ArrowLeft") {
        gotToPreviousSlide();
      } else if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slides.length, currentSlideIndex, isLastSlide]);

  const themeColors = {
    primary: currentTheme.accentColor,
    secondary: currentTheme.fontColor,
    background: currentTheme.backgroundColor,
    text: currentTheme.fontColor,
  };

  const currentSlide = slides[currentSlideIndex];
  if (!currentSlide) return null;

  return (
    <div className="fixed inset-0 bg-black flex items-center justify-center z-[100]">
      {/* Slide counter */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 text-white/60 text-sm z-10 select-none">
        {currentSlideIndex + 1} / {slides.length}
      </div>

      {/* Close button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-4 right-4 text-white z-10 hover:bg-white/10"
        onClick={onClose}
      >
        <X className="h-5 w-5" />
      </Button>

      {/* Slide area */}
      <div className="w-full h-full flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlideIndex}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="w-full h-full"
          >
            {isHtml ? (
              <HtmlSlideView code={currentSlide.code} colors={themeColors} />
            ) : (
              <div
                className={`w-full h-full pointer-events-none ${currentSlide.className || ""}`}
                style={{
                  backgroundColor: currentTheme.slideBackgroundColor,
                  backgroundImage: currentTheme.gradientBackground,
                  color: currentTheme.accentColor,
                  fontFamily: currentTheme.fontFamily,
                }}
              >
                <MasterRecursiveComponent
                  content={currentSlide.content}
                  onContentChange={() => {}}
                  slideId={currentSlide.id}
                  isPreview={false}
                  isEditable={false}
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 z-10">
        <Button
          variant="outline"
          size="icon"
          onClick={gotToPreviousSlide}
          disabled={currentSlideIndex === 0}
          className="bg-white/10 border-white/20 text-white hover:bg-white/20"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        {!isLastSlide ? (
          <Button
            variant="outline"
            size="icon"
            onClick={goToNextSlide}
            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="bg-white/10 border-white/20 text-white hover:bg-white/20 px-4"
          >
            End Presentation
          </Button>
        )}
      </div>
    </div>
  );
};

export default PresentationMode;
