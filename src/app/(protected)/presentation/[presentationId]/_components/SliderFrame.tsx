"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import FloatingActionTool from "./FloatingActionTool";

const HTML_TEMPLATE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Slide Preview</title>

  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>

  <!-- Custom Tailwind Config for slide colors -->
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {colorCodes},
        },
      },
    };
  </script>

  <!-- Font Awesome Icons -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" crossorigin="anonymous" referrerpolicy="no-referrer" />

  <style>
    body {
      margin: 0;
      padding: 0;
      overflow: hidden;
    }
    .editable-hover:hover {
      outline: 2px dashed rgba(139, 92, 246, 0.6) !important;
      cursor: pointer;
    }
    .editable-selected {
      outline: 2px solid rgb(139, 92, 246) !important;
      background-color: rgba(139, 92, 246, 0.05) !important;
    }
  </style>
</head>

{code}

</html>`;

type Props = {
  slide: { code: string };
  colors: Record<string, string> | undefined;
  setUpdateSlider: (html: string) => void;
};

function SliderFrame({ slide, colors, setUpdateSlider }: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedElRef = useRef<HTMLElement | null>(null);
  const [scale, setScale] = useState(1);
  const [loading, setLoading] = useState(false);
  const [cardPosition, setCardPosition] = useState<{ x: number; y: number } | null>(null);

  // ✅ Memoize FINAL_CODE — only recomputes when slide content or colors actually change
  const FINAL_CODE = useMemo(
    () =>
      HTML_TEMPLATE.replace(
        "{colorCodes}",
        JSON.stringify(colors || {})
      ).replace("{code}", slide?.code || ""),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [slide?.code, JSON.stringify(colors)]
  );

  // ✅ Declare callbacks BEFORE the effect that uses them (hoisting works for functions, not const)
  const setupImageFallbacks = useCallback((iframe: HTMLIFrameElement) => {
    const iframeDoc = iframe.contentDocument;
    if (!iframeDoc) return;
    const images = iframeDoc.querySelectorAll<HTMLImageElement>("img");
    images.forEach((img) => {
      img.loading = "eager";
      img.setAttribute("crossorigin", "anonymous");
      img.addEventListener("error", () => {
        const w = img.classList.contains("w-full") ? 800 : 400;
        const h = img.classList.contains("h-full") ? 500 : 300;
        img.src = `https://placehold.co/${w}x${h}/7C3AED/FFFFFF?text=Image+Placeholder`;
        img.alt = "Placeholder image";
      });
    });
  }, []);

  const setupInteractivity = useCallback(
    (iframe: HTMLIFrameElement) => {
      const iframeDoc = iframe.contentDocument;
      if (!iframeDoc?.body) return;

      let hoverEl: HTMLElement | null = null;
      let selectedEl: HTMLElement | null = null;

      const handleMouseOver = (e: MouseEvent) => {
        if (selectedEl) return;
        const target = e.target as HTMLElement;
        if (target.tagName === "BODY" || target.tagName === "HTML") return;
        if (hoverEl && hoverEl !== target) hoverEl.classList.remove("editable-hover");
        hoverEl = target;
        hoverEl.classList.add("editable-hover");
      };

      const handleMouseOut = () => {
        if (selectedEl) return;
        if (hoverEl) {
          hoverEl.classList.remove("editable-hover");
          hoverEl = null;
        }
      };

      const handleClick = (e: MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const target = e.target as HTMLElement;
        if (target.tagName === "BODY" || target.tagName === "HTML") return;

        if (selectedEl && selectedEl !== target) {
          selectedEl.classList.remove("editable-selected");
          selectedEl.removeAttribute("contenteditable");
        }

        selectedEl = target;
        selectedElRef.current = target;
        selectedEl.classList.add("editable-selected");

        if (target.tagName !== "IMG") {
          selectedEl.setAttribute("contenteditable", "true");
          selectedEl.focus();
        }

        const iframeRect = iframe.getBoundingClientRect();
        const x = iframeRect.left + e.clientX * scale;
        const y = iframeRect.top + e.clientY * scale;
        setCardPosition({ x, y });
      };

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape" && selectedEl) {
          selectedEl.classList.remove("editable-selected");
          selectedEl.removeAttribute("contenteditable");
          selectedEl = null;
          selectedElRef.current = null;
          setCardPosition(null);
        }
      };

      iframeDoc.body.addEventListener("mouseover", handleMouseOver);
      iframeDoc.body.addEventListener("mouseout", handleMouseOut);
      iframeDoc.body.addEventListener("click", handleClick);
      iframeDoc.addEventListener("keydown", handleKeyDown);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scale]
  );

  // Responsive scaling: always fit slide within container
  useEffect(() => {
    const updateScale = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.offsetWidth;
        const newScale = Math.min(containerWidth / 800, 1);
        setScale(newScale);
      }
    };
    updateScale();
    const observer = new ResizeObserver(updateScale);
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // ✅ Inject HTML and set up interactivity — only re-runs when FINAL_CODE changes
  useEffect(() => {
    if (!iframeRef.current || !slide?.code) return;

    const iframe = iframeRef.current;
    const doc = iframe.contentDocument;
    if (!doc) return;

    doc.open();
    doc.write(FINAL_CODE);
    doc.close();

    // doc.write+close is synchronous but Tailwind CDN loads async — run immediately
    // then also on load to catch Tailwind-rendered content
    setupImageFallbacks(iframe);
    setupInteractivity(iframe);

    const handleLoad = () => {
      setupImageFallbacks(iframe);
      setupInteractivity(iframe);
    };
    iframe.addEventListener("load", handleLoad);
    return () => iframe.removeEventListener("load", handleLoad);
  }, [FINAL_CODE, setupImageFallbacks, setupInteractivity]);

  const handleAiSectionChange = async (userAiPrompt: string) => {
    setLoading(true);
    const selectedEl = selectedElRef.current;
    const iframe = iframeRef.current;

    if (!selectedEl || !iframe) {
      setLoading(false);
      return;
    }

    const oldHTML = selectedEl.outerHTML;

    try {
      const res = await fetch("/api/ai/edit-element", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldHTML, userPrompt: userAiPrompt }),
      });

      const data = await res.json();
      let newHTML: string = data.html || "";

      // Clean any leftover markdown
      newHTML = newHTML
        .replace(/```html\n?/gi, "")
        .replace(/```\n?/g, "")
        .trim();

      const tempDiv = iframe.contentDocument?.createElement("div");
      if (tempDiv) {
        tempDiv.innerHTML = newHTML;
        const newNode = tempDiv.firstElementChild;
        if (newNode && selectedEl.parentNode) {
          newNode.querySelectorAll<HTMLImageElement>("img").forEach((img) => {
            img.loading = "eager";
            img.setAttribute("crossorigin", "anonymous");
          });

          selectedEl.parentNode.replaceChild(newNode, selectedEl);
          selectedElRef.current = newNode as HTMLElement;

          const updatedSliderCode = iframe.contentDocument?.body?.innerHTML || "";
          setUpdateSlider(updatedSliderCode);
          setCardPosition(null);
        }
      }
    } catch (err) {
      console.error("❌ AI generation failed:", err);
    }

    setLoading(false);
  };

  return (
    <div ref={containerRef} className="mb-5 relative w-full group/frame">
      <div
        className="rounded-xl overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.15)] border border-border hover:border-purple-400/50 transition-all duration-500 relative mx-auto bg-background"
        style={{
          width: `${800 * scale}px`,
          height: `${500 * scale}px`,
        }}
        id="slide-frame"
      >
        <iframe
          ref={iframeRef}
          className="border-0"
          style={{
            width: "800px",
            height: "500px",
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
          sandbox="allow-scripts allow-same-origin allow-modals allow-forms allow-popups"
          title="Slide Preview"
        />

        {cardPosition && (
          <div
            className="fixed z-50 pointer-events-auto"
            style={{
              left: `${cardPosition.x}px`,
              top: `${cardPosition.y}px`,
              transform: "translate(-50%, -50%)",
            }}
          >
            <FloatingActionTool
              position={cardPosition}
              onClose={() => {
                setCardPosition(null);
                if (selectedElRef.current) {
                  selectedElRef.current.classList.remove("editable-selected");
                  selectedElRef.current.removeAttribute("contenteditable");
                  selectedElRef.current = null;
                }
              }}
              loading={loading}
              handleAiChange={(value: string) => handleAiSectionChange(value)}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default SliderFrame;
