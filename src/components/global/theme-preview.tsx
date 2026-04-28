"use client";

import React, { useState } from "react";
import { Theme } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

interface ThemePreviewProps {
  theme: Theme | null;
  isOpen: boolean;
  onClose: () => void;
}

const slideData = [
  {
    type: "title",
    label: "Title Slide",
    render: (theme: Theme) => (
      <div
        className="w-full h-full flex flex-col items-center justify-center text-center p-10"
        style={{
          backgroundColor: theme.slideBackgroundColor,
          fontFamily: theme.fontFamily,
        }}
      >
        <div
          className="w-16 h-1 rounded-full mb-6"
          style={{ backgroundColor: theme.accentColor }}
        />
        <h1
          className="text-4xl font-bold mb-4 leading-tight"
          style={{ color: theme.fontColor }}
        >
          Presentation Title
        </h1>
        <p className="text-lg opacity-60 mb-6" style={{ color: theme.fontColor }}>
          Subtitle or Description Here
        </p>
        <div
          className="px-6 py-2 rounded-full text-sm font-semibold"
          style={{
            backgroundColor: theme.accentColor,
            color: theme.slideBackgroundColor,
          }}
        >
          Author Name
        </div>
      </div>
    ),
  },
  {
    type: "content",
    label: "Bullet Points",
    render: (theme: Theme) => (
      <div
        className="w-full h-full flex flex-col p-10"
        style={{
          backgroundColor: theme.slideBackgroundColor,
          fontFamily: theme.fontFamily,
        }}
      >
        <h2
          className="text-2xl font-bold mb-6"
          style={{ color: theme.accentColor }}
        >
          Content Slide Title
        </h2>
        <div className="flex flex-col gap-4">
          {[
            { title: "Main point one", detail: "Supporting details and explanation for the main point" },
            { title: "Main point two", detail: "Supporting details and explanation for the main point" },
            { title: "Main point three", detail: "Supporting details and explanation for the main point" },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-4">
              <div
                className="w-2 h-2 rounded-full mt-2 shrink-0"
                style={{ backgroundColor: theme.accentColor }}
              />
              <div>
                <div
                  className="font-semibold text-sm"
                  style={{ color: theme.fontColor }}
                >
                  {item.title}
                </div>
                <div className="text-xs opacity-60" style={{ color: theme.fontColor }}>
                  {item.detail}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    type: "split",
    label: "Text & Image",
    render: (theme: Theme) => (
      <div
        className="w-full h-full flex p-10 gap-8"
        style={{
          backgroundColor: theme.slideBackgroundColor,
          fontFamily: theme.fontFamily,
        }}
      >
        <div className="flex-1 flex flex-col justify-center gap-3">
          <h2
            className="text-2xl font-bold"
            style={{ color: theme.accentColor }}
          >
            Left Section
          </h2>
          <p className="text-sm opacity-70 leading-relaxed" style={{ color: theme.fontColor }}>
            This is an example of a split layout slide that has content on both sides.
            You can use this for comparing items or showing text alongside an image.
          </p>
        </div>
        <div
          className="flex-1 rounded-xl flex items-center justify-center text-sm opacity-40"
          style={{
            backgroundColor: theme.accentColor + "22",
            color: theme.fontColor,
            border: `2px dashed ${theme.accentColor}44`,
          }}
        >
          Image Placeholder
        </div>
      </div>
    ),
  },
  {
    type: "quote",
    label: "Testimonial",
    render: (theme: Theme) => (
      <div
        className="w-full h-full flex flex-col items-center justify-center p-10 text-center"
        style={{
          backgroundColor: theme.slideBackgroundColor,
          fontFamily: theme.fontFamily,
        }}
      >
        <div
          className="text-6xl font-serif opacity-30 mb-4 leading-none"
          style={{ color: theme.accentColor }}
        >
          "
        </div>
        <p
          className="text-lg italic leading-relaxed max-w-lg opacity-80"
          style={{ color: theme.fontColor }}
        >
          This is an example of a quote or testimonial slide showcasing how this
          theme handles important quoted content.
        </p>
        <div
          className="mt-6 font-bold"
          style={{ color: theme.accentColor }}
        >
          Person Name
        </div>
        <div className="text-sm opacity-50 mt-1" style={{ color: theme.fontColor }}>
          Position, Organization
        </div>
      </div>
    ),
  },
];

const ThemePreview: React.FC<ThemePreviewProps> = ({ theme, isOpen, onClose }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  if (!theme) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl p-0 overflow-hidden rounded-2xl">
        <DialogHeader className="p-5 pb-0 flex-row items-center justify-between">
          <DialogTitle className="text-lg font-bold">
            {theme.name} — Theme Preview
          </DialogTitle>
        </DialogHeader>

        {/* Slide display area */}
        <div
          className="relative mx-5 rounded-xl overflow-hidden shadow-xl"
          style={{
            height: 360,
            background: theme.gradientBackground || theme.backgroundColor,
          }}
        >
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div
              className="w-full max-w-2xl h-full rounded-lg overflow-hidden shadow-lg relative"
              style={{ maxHeight: 320 }}
            >
              {slideData.map((slide, index) => (
                <div
                  key={slide.type}
                  className={`absolute inset-0 transition-opacity duration-400 ${
                    currentSlide === index ? "opacity-100" : "opacity-0 pointer-events-none"
                  }`}
                >
                  {slide.render(theme)}
                </div>
              ))}
            </div>
          </div>

          {/* Nav buttons */}
          <button
            className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/30 text-white flex items-center justify-center hover:bg-black/50 transition-colors disabled:opacity-30"
            onClick={() => setCurrentSlide((p) => Math.max(p - 1, 0))}
            disabled={currentSlide === 0}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/30 text-white flex items-center justify-center hover:bg-black/50 transition-colors disabled:opacity-30"
            onClick={() => setCurrentSlide((p) => Math.min(p + 1, slideData.length - 1))}
            disabled={currentSlide === slideData.length - 1}
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Slide label */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2 items-center">
            {slideData.map((slide, i) => (
              <button
                key={slide.type}
                onClick={() => setCurrentSlide(i)}
                className="text-xs px-2 py-0.5 rounded-full font-medium transition-all"
                style={{
                  backgroundColor:
                    i === currentSlide ? theme.accentColor : "rgba(255,255,255,0.2)",
                  color: i === currentSlide ? "#fff" : "rgba(255,255,255,0.7)",
                }}
              >
                {slide.label}
              </button>
            ))}
          </div>
        </div>

        {/* Color palette + info row */}
        <div className="flex items-center justify-between px-5 py-4 border-t">
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground font-medium">Palette:</span>
            {[
              { color: theme.backgroundColor, label: "BG" },
              { color: theme.slideBackgroundColor, label: "Slide" },
              { color: theme.accentColor, label: "Accent" },
              { color: theme.fontColor, label: "Text" },
            ].map(({ color, label }) => (
              <div key={label} className="flex items-center gap-1" title={label}>
                <div
                  className="w-5 h-5 rounded-full border border-border"
                  style={{ backgroundColor: color }}
                />
                <span className="text-xs text-muted-foreground">{label}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ThemePreview;
