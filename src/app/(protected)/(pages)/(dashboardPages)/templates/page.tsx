"use client";

import React, { useState } from "react";
import { themes } from "@/lib/constants";
import { Theme } from "@/lib/types";
import { ThemeCard } from "@/components/global/theme-card";
import ThemePreview from "@/components/global/theme-preview";
import { Input } from "@/components/ui/input";
import { Search, LayoutTemplate } from "lucide-react";

const TemplatesPage = () => {
  const [search, setSearch] = useState("");
  const [previewTheme, setPreviewTheme] = useState<Theme | null>(null);
  const [filter, setFilter] = useState<"all" | "dark" | "light">("all");

  const filtered = themes.filter((theme) => {
    const matchesSearch = theme.name.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "all" || theme.type === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="flex flex-col gap-8 relative">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <LayoutTemplate className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-semibold">Templates</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Browse ready-made themes and preview them before generating your presentation
        </p>
      </div>

      {/* Search + Filter bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search themes..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 text-sm">
          {(["all", "dark", "light"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full border font-medium capitalize transition-all ${
                filter === f
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border hover:border-primary/50 text-muted-foreground"
              }`}
            >
              {f === "all" ? "All" : f === "dark" ? "🌙 Dark" : "☀️ Light"}
            </button>
          ))}
        </div>
      </div>

      {/* Theme count */}
      <p className="text-xs text-muted-foreground -mt-4">
        {filtered.length} theme{filtered.length !== 1 ? "s" : ""} available
      </p>

      {/* Theme Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((theme) => (
            <ThemeCard
              key={theme.name}
              theme={theme}
              onPreview={() => setPreviewTheme(theme)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-center">
          <LayoutTemplate className="w-12 h-12 text-muted-foreground/40" />
          <p className="text-muted-foreground font-medium">No themes match your search</p>
          <p className="text-xs text-muted-foreground">Try a different name or filter</p>
        </div>
      )}

      {/* Preview Modal */}
      <ThemePreview
        theme={previewTheme}
        isOpen={!!previewTheme}
        onClose={() => setPreviewTheme(null)}
      />
    </div>
  );
};

export default TemplatesPage;
