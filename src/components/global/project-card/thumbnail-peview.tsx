import { Slide, Theme } from "@/lib/types";
import { cn } from "@/lib/utils";
import { LayoutTemplate } from "lucide-react";
import React from "react";

type Props = {
  slide: Slide | undefined;
  theme: Theme;
};

/**
 * Lightweight thumbnail — renders theme colours + a mocked slide skeleton.
 * Does NOT use MasterRecursiveComponent so it never crashes on malformed data.
 */
const ThumbnailPreview = ({ slide, theme }: Props) => {
  return (
    <div
      className={cn(
        "w-full relative aspect-[16/9] rounded-lg overflow-hidden transition-all duration-200 p-3 flex flex-col gap-2"
      )}
      style={{
        fontFamily: theme.fontFamily,
        color: theme.accentColor,
        backgroundColor: theme.slideBackgroundColor,
        backgroundImage: theme.gradientBackground,
      }}
    >
      {slide ? (
        <>
          {/* Title bar skeleton */}
          <div
            className="h-2.5 rounded-full w-3/4 opacity-70"
            style={{ backgroundColor: theme.accentColor }}
          />
          {/* Sub-text skeletons */}
          <div
            className="h-1.5 rounded-full w-full opacity-40"
            style={{ backgroundColor: theme.accentColor }}
          />
          <div
            className="h-1.5 rounded-full w-5/6 opacity-40"
            style={{ backgroundColor: theme.accentColor }}
          />
          <div
            className="h-1.5 rounded-full w-4/6 opacity-30"
            style={{ backgroundColor: theme.accentColor }}
          />
          {/* Content block */}
          <div className="flex gap-2 mt-1 flex-1">
            <div
              className="flex-1 rounded opacity-20"
              style={{ backgroundColor: theme.accentColor }}
            />
            <div
              className="flex-1 rounded opacity-20"
              style={{ backgroundColor: theme.accentColor }}
            />
          </div>
        </>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 opacity-40">
          <LayoutTemplate className="w-8 h-8" />
          <span className="text-xs">No preview</span>
        </div>
      )}
    </div>
  );
};

export default ThumbnailPreview;
