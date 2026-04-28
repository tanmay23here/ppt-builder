"use client";

import React, { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Monitor, Moon, Sun, Type, Palette } from "lucide-react";

const themeOptions = [
  {
    value: "light",
    label: "Light",
    icon: Sun,
    desc: "Clean bright interface",
  },
  {
    value: "dark",
    label: "Dark",
    icon: Moon,
    desc: "Easy on the eyes",
  },
  {
    value: "system",
    label: "System",
    icon: Monitor,
    desc: "Follow OS setting",
  },
];

const fontSizeOptions = [
  { value: "small", label: "Small", px: 13 },
  { value: "medium", label: "Medium", px: 15 },
  { value: "large", label: "Large", px: 17 },
  { value: "xl", label: "Extra Large", px: 19 },
];

const AppearanceSettings = () => {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [fontSize, setFontSize] = useState<string>("medium");

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("app-font-size") || "medium";
    setFontSize(saved);
    const opt = fontSizeOptions.find((o) => o.value === saved);
    if (opt) document.documentElement.style.fontSize = opt.px + "px";
  }, []);

  const handleFontSize = (value: string) => {
    setFontSize(value);
    localStorage.setItem("app-font-size", value);
    const opt = fontSizeOptions.find((o) => o.value === value);
    if (opt) document.documentElement.style.fontSize = opt.px + "px";
  };

  if (!mounted) {
    return (
      <Card>
        <CardContent className="py-10 flex items-center justify-center text-muted-foreground text-sm">
          Loading...
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Palette className="w-4 h-4" />
          Appearance
        </CardTitle>
        <CardDescription>
          Customize how the application looks and feels
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Theme Selection */}
        <div className="space-y-3">
          <Label className="flex items-center gap-2 text-sm font-medium">
            <Sun className="w-3.5 h-3.5" />
            Theme
          </Label>
          <p className="text-xs text-muted-foreground">
            Select your preferred application theme
          </p>
          <div className="grid grid-cols-3 gap-3">
            {themeOptions.map((opt) => {
              const Icon = opt.icon;
              const isActive = theme === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => setTheme(opt.value)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 ${
                    isActive
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/40 hover:bg-muted/50"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 ${
                      isActive ? "text-primary" : "text-muted-foreground"
                    }`}
                  />
                  <span
                    className={`text-sm font-semibold ${
                      isActive ? "text-primary" : "text-foreground"
                    }`}
                  >
                    {opt.label}
                  </span>
                  <span className="text-xs text-muted-foreground text-center">
                    {opt.desc}
                  </span>
                  {isActive && (
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <Separator />

        {/* Font Size */}
        <div className="space-y-3">
          <Label className="flex items-center gap-2 text-sm font-medium">
            <Type className="w-3.5 h-3.5" />
            Font Size
          </Label>
          <p className="text-xs text-muted-foreground">
            Adjust the font size throughout the application
          </p>
          <div className="grid grid-cols-4 gap-2">
            {fontSizeOptions.map((opt) => {
              const isActive = fontSize === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => handleFontSize(opt.value)}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-lg border transition-all ${
                    isActive
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-border hover:border-primary/40 text-muted-foreground"
                  }`}
                >
                  <span
                    className="font-bold"
                    style={{ fontSize: opt.px * 0.7 + "px" }}
                  >
                    Aa
                  </span>
                  <span className="text-xs font-medium">{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* Preview */}
          <div className="mt-2 p-4 rounded-lg bg-muted/40 border border-border">
            <p className="text-xs text-muted-foreground mb-2">Preview:</p>
            <p
              className="font-medium leading-relaxed"
              style={{
                fontSize:
                  (fontSizeOptions.find((o) => o.value === fontSize)?.px ||
                    15) + "px",
              }}
            >
              The quick brown fox jumps over the lazy dog
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AppearanceSettings;
