"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/contexts/ThemeContext";
import { cn } from "@/lib/utils";

export function GemModeToggle() {
  const { preference, resolvedTheme, cycleTheme } = useTheme();

  const label =
    preference === "light"
      ? "Theme: Warm Ivory (click for Dark)"
      : preference === "dark"
        ? "Theme: Dark Obsidian (click for System)"
        : `Theme: System (${resolvedTheme}, click for Light)`;

  return (
    <button
      type="button"
      onClick={cycleTheme}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex items-center justify-center gap-1 min-h-[44px] min-w-[44px] px-2 rounded-btn text-current hover:text-theme-accent transition-colors"
      )}
    >
      {preference === "light" ? (
        <Sun className="w-4 h-4" />
      ) : preference === "dark" ? (
        <Moon className="w-4 h-4" />
      ) : (
        <Monitor className="w-4 h-4" />
      )}
    </button>
  );
}
