"use client";

import { Button } from "@/components/ui/button";
import { useSlideStore } from "@/store/useSlideStore";
import { Home, Play, Share } from "lucide-react";
import Link from "next/link";
import React from "react";
import { toast } from "sonner";
import PresentationMode from "../Presentation/PresentationMode";

type Props = {
  presentationId: string;
};

const Navbar = ({ presentationId }: Props) => {
  const { currentTheme } = useSlideStore();

  const [isPresentationMode, setIsPresentationMode] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(
      `${window.location.origin}/share/${presentationId}`
    );

    toast.success("Success", {
      description: "Link copied to clipboard!",
    });
  };

  return (
    <nav
      className="fixed top-0 right-0 left-0 z-50 w-full h-20 flex justify-between items-center py-4 px-7 border-b glass-card backdrop-blur-xl border-purple-400/10"
      style={{
        backgroundColor: `${currentTheme.navbarColor ||currentTheme.backgroundColor}CC`,
        color: currentTheme.accentColor,
      }}
    >
      <Link href={"/dashboard"} passHref>
        <Button
          variant={"outline"}
          className="flex items-center gap-2 glass hover:glass-strong hover:border-purple-400/30 transition-all duration-300 hover-lift"
          style={{
            backgroundColor: currentTheme.backgroundColor,
          }}
        >
          <Home className="w-4 h-4" />
          <span className="hidden sm:inline">Return Home</span>
        </Button>
      </Link>

      <Link
        href={"/presentation/templete-market"}
        className="text-lg font-semibold hidden sm:block bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent"
      >
        Presentation Editor
      </Link>

      <div className="flex items-center gap-3">
        <Button
          style={{
            backgroundColor: currentTheme.backgroundColor,
          }}
          variant={"outline"}
          className="glass hover:glass-strong hover:border-purple-400/30 transition-all duration-300"
          onClick={handleCopy}
        >
          <Share className="w-4 h-4 sm:mr-2" />
          <span className="hidden sm:inline">Share</span>
        </Button>

        {/* TODO: Add lemonsqueezy to sell template */}
        {/* <SellTemplate /> */}

        <Button
          variant={"default"}
          className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transition-all duration-300 shadow-glow hover:shadow-glow-lg"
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
