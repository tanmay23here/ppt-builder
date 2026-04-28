"use client";
import { Button } from "@/components/ui/button";
import { useSlideStore } from "@/store/useSlideStore";
import { Home, Play, Share2, Download, Trash2, Loader2 } from "lucide-react";
import Link from "next/link";
import React, { useState } from "react";
import { toast } from "sonner";
import PresentationMode from "./PresentationMode";
import { deleteProject } from "@/actions/project";
import { useRouter } from "next/navigation";
import PptxGenJS from "pptxgenjs";

type Props = {
  presentationId: string;
};

const Navbar = ({ presentationId }: Props) => {
  const { currentTheme, slides, project } = useSlideStore();
  const [isPresentationMode, setIsPresentationMode] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const router = useRouter();

  const downloadPPT = () => {
    if (!slides || slides.length === 0) {
      toast.error("No slides to export");
      return;
    }

    setIsExporting(true);
    toast.loading("Preparing .PPTX export...", { id: "ppt-download" });

    setTimeout(() => {
      try {
        const pptx = new PptxGenJS();
        pptx.author = "Preslider AI";
        pptx.title = project?.title || "Presentation";
        pptx.subject = "AI Generated Presentation";
        pptx.layout = "LAYOUT_16x9";

        const bgColor = (currentTheme.backgroundColor || "#000000").replace("#", "");
        const textColor = (currentTheme.accentColor || "#ffffff").replace("#", "");

        slides.forEach((slide: any, i: number) => {
          const pptSlide = pptx.addSlide();
          pptSlide.background = { color: bgColor };

          // Try to extract the rendered HTML from the slide content
          // For HTML-based slides (code property), parse the HTML
          const slideCode: string | undefined =
            typeof slide === "object" && slide !== null && "code" in slide
              ? (slide as any).code
              : undefined;

          if (slideCode) {
            // HTML-based slide (from PPT Generator logic)
            const tempDiv = document.createElement("div");
            tempDiv.innerHTML = slideCode;

            const titleElement = tempDiv.querySelector(
              "h1, h2, .text-4xl, .text-5xl, .text-3xl, .text-2xl"
            );
            const titleText = titleElement?.textContent?.trim() || `Slide ${i + 1}`;

            if (titleText) {
              pptSlide.addText(titleText, {
                x: 0.5, y: 0.5, w: "90%", h: 1.2,
                fontSize: 28, bold: true, color: textColor, align: "center",
              });
            }

            const contentTexts: string[] = [];
            const contentElements = tempDiv.querySelectorAll("p, li, h3, h4, h5, h6");
            contentElements.forEach((el) => {
              const text = el.textContent?.trim();
              if (text && text !== titleText && text.length > 5 && text.length < 300) {
                if (!contentTexts.includes(text)) contentTexts.push(text);
              }
            });

            if (contentTexts.length > 0) {
              pptSlide.addText(contentTexts.slice(0, 6).join("\n\n"), {
                x: 0.5, y: 2.0, w: "90%", h: 3.5,
                fontSize: 14, color: textColor, valign: "top",
              });
            }

            const images = tempDiv.querySelectorAll("img");
            images.forEach((img, imgIdx) => {
              const imgSrc = img.getAttribute("src");
              if (imgSrc && imgIdx < 2) {
                try {
                  pptSlide.addImage({
                    path: imgSrc,
                    x: imgIdx === 0 ? 5.5 : 0.5,
                    y: imgIdx === 0 ? 1.5 : 4.5,
                    w: 3.5, h: 2.5,
                    sizing: { type: "contain", w: 3.5, h: 2.5 },
                  });
                } catch {
                  // Skip images that can't be embedded (e.g. cross-origin)
                }
              }
            });

            tempDiv.remove();
          } else {
            // JSON-based slide (native DnD editor) — extract text from content tree
            const extractText = (content: any): string[] => {
              const texts: string[] = [];
              if (!content) return texts;
              if (typeof content === "string" && content.trim()) texts.push(content.trim());
              if (Array.isArray(content)) {
                content.forEach((c) => texts.push(...extractText(c)));
              } else if (typeof content === "object") {
                if (content.content) texts.push(...extractText(content.content));
              }
              return texts;
            };

            const allTexts = extractText((slide as any).content);
            if (allTexts.length > 0) {
              pptSlide.addText(allTexts[0], {
                x: 0.5, y: 0.5, w: "90%", h: 1.2,
                fontSize: 24, bold: true, color: textColor, align: "center",
              });
              if (allTexts.length > 1) {
                pptSlide.addText(allTexts.slice(1, 7).join("\n\n"), {
                  x: 0.5, y: 2.0, w: "90%", h: 3.5,
                  fontSize: 14, color: textColor, valign: "top",
                });
              }
            }
          }
        });

        const cleanTitle = (project?.title || "Presentation")
          .replace(/[^a-zA-Z0-9\s-]/g, "")
          .replace(/\s+/g, "_")
          .substring(0, 50);
        const timestamp = new Date().toISOString().split("T")[0];
        pptx.writeFile({ fileName: `${cleanTitle}_${timestamp}.pptx` });

        toast.success("PowerPoint exported successfully!", { id: "ppt-download" });
      } catch (error) {
        console.error("Error generating PPT:", error);
        toast.error("Export failed. Please try again.", { id: "ppt-download" });
      } finally {
        setIsExporting(false);
      }
    }, 0);
  };

  const handleDelete = async () => {
    try {
      const res = await deleteProject(presentationId);
      if (res.status === 200) {
        toast.success("Project deleted successfully");
        router.push("/dashboard");
      } else {
        toast.error("Failed to delete project");
      }
    } catch (error) {
      toast.error("An error occurred while deleting the project");
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(
      `${window.location.origin}/share/${presentationId}`
    );
    toast.success("Link Copied", {
      description: "The link has been copied to your clipboard",
    });
  };

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 w-full h-20 flex justify-between items-center py-4 px-7 border-b"
      style={{
        backgroundColor:
          currentTheme.navbarColor || currentTheme.backgroundColor,
        color: currentTheme.accentColor,
      }}
    >
      <Link href={"/dashboard"} passHref>
        <Button
          variant={"outline"}
          className={`flex items-center gap-2`}
          style={{
            backgroundColor: currentTheme.backgroundColor,
          }}
        >
          <Home className="w-4 h-4" />
          <span className="hidden sm:inline">Return Home</span>
        </Button>
      </Link>
      <Link
        href={"/presentation/template-market"}
        className="text-lg font-semibold hidden sm:block"
      >
        Presentation Editor
      </Link>
      <div className="flex items-center gap-4">
        {/* Export PPTX Button */}
        <Button
          style={{ backgroundColor: currentTheme.backgroundColor }}
          onClick={downloadPPT}
          variant={"outline"}
          title="Export as PowerPoint (.pptx)"
          disabled={isExporting}
        >
          {isExporting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          <span className="hidden sm:inline ml-2">
            {isExporting ? "Exporting..." : "Export .PPTX"}
          </span>
        </Button>
        <Button
          style={{
            backgroundColor: currentTheme.backgroundColor,
            color: "red",
          }}
          onClick={handleDelete}
          variant={"outline"}
          title="Delete Project"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
        <Button
          style={{ backgroundColor: currentTheme.backgroundColor }}
          onClick={handleCopy}
          variant={"outline"}
        >
          <Share2 className="w-4 h-4" />
        </Button>
        <Button
          variant={"default"}
          className="flex items-center gap-2"
          onClick={() => setIsPresentationMode(true)}
        >
          <Play className="w-4 h-4" />
          <span className="hidden sm:inline">Present</span>
        </Button>
      </div>
      {isPresentationMode && (
        <PresentationMode onClose={() => setIsPresentationMode(false)} />
      )}
    </nav>
  );
};

export default Navbar;


