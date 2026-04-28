"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Loader2Icon, Sparkles, X } from "lucide-react";

type Props = {
  position: { x: number; y: number } | null;
  onClose: () => void;
  handleAiChange: (prompt: string) => void;
  loading: boolean;
};

function FloatingActionTool({
  position,
  onClose,
  handleAiChange,
  loading,
}: Props) {
  const [userAiPrompt, setUserAiPrompt] = useState<string>("");

  if (!position) return null;

  return (
    <div
      className="absolute z-50 bg-background/95 text-sm p-1.5 rounded-xl shadow-[0_10px_30px_rgba(0,0,0,0.5)] border border-purple-400/30 flex items-center gap-1 animate-in fade-in zoom-in-95 duration-200"
      style={{
        top: position.y + 10,
        left: position.x,
        transform: "translate(-50%)",
        backdropFilter: "blur(16px)",
      }}
    >
      <div className="flex gap-2 items-center bg-input/80 rounded-lg px-3 py-2 border border-border h-10 transition-colors focus-within:border-purple-400/50 focus-within:bg-input">
        <Sparkles size={16} className="text-purple-400 animate-pulse shrink-0" />
        <input
          type="text"
          placeholder="Edit with AI..."
          className="outline-none border-none bg-transparent text-foreground placeholder:text-muted-foreground w-[200px] text-sm"
          onChange={(event) => setUserAiPrompt(event.target.value)}
          disabled={loading}
          value={userAiPrompt}
          onKeyDown={(e) => {
            if (e.key === "Enter" && userAiPrompt.trim() && !loading) {
              handleAiChange(userAiPrompt);
              setUserAiPrompt("");
            }
          }}
          autoFocus
        />
      </div>

      <div className="flex items-center gap-1">
        {userAiPrompt && (
          <Button
            variant="ghost"
            size="icon"
            className="bg-purple-500 hover:bg-purple-600 text-white rounded-lg h-10 w-10 shadow-lg shadow-purple-500/25"
            onClick={() => {
              handleAiChange(userAiPrompt);
              setUserAiPrompt("");
            }}
            disabled={loading}
          >
            {loading ? (
              <Loader2Icon className="animate-spin" size={16} />
            ) : (
              <ArrowRight size={16} />
            )}
          </Button>
        )}

        <Button
          variant="ghost"
          size="icon"
          className="hover:bg-destructive/10 hover:text-destructive text-muted-foreground rounded-lg h-10 w-10"
          onClick={onClose}
          disabled={loading}
        >
          <X size={16} />
        </Button>
      </div>
    </div>
  );
}

export default FloatingActionTool;
