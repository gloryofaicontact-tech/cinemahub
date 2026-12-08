"use client";

import { useState } from "react";
import { Moon, Sun } from "lucide-react";

export function BlogThemeWrapper({ children }: { children: React.ReactNode }) {
  const [isLight, setIsLight] = useState(false);

  const lightVariables = {
    "--background": "210 20% 96%",
    "--foreground": "224 48% 15%",
    "--muted": "210 20% 92%",
    "--muted-foreground": "220 15% 40%",
    "--card": "0 0% 100%",
    "--card-foreground": "224 48% 15%",
    "--popover": "0 0% 100%",
    "--popover-foreground": "224 48% 15%",
    "--border": "220 13% 88%",
    "--primary": "358 90% 47%",
    "--primary-foreground": "0 0% 100%",
    "--secondary": "210 20% 90%",
    "--secondary-foreground": "224 48% 15%",
    "--accent": "358 90% 47%",
    "--accent-foreground": "0 0% 100%",

    "--color-background": "hsl(210 20% 96%)",
    "--color-foreground": "hsl(224 48% 15%)",
    "--color-muted": "hsl(210 20% 92%)",
    "--color-muted-foreground": "hsl(220 15% 40%)",
    "--color-card": "hsl(0 0% 100%)",
    "--color-card-foreground": "hsl(224 48% 15%)",
    "--color-popover": "hsl(0 0% 100%)",
    "--color-popover-foreground": "hsl(224 48% 15%)",
    "--color-border": "hsl(220 13% 88%)",
    "--color-primary": "hsl(358 90% 47%)",
    "--color-primary-foreground": "hsl(0 0% 100%)",
    "--color-secondary": "hsl(210 20% 90%)",
    "--color-secondary-foreground": "hsl(224 48% 15%)",
    "--color-accent": "hsl(358 90% 47%)",
    "--color-accent-foreground": "hsl(0 0% 100%)",
  } as React.CSSProperties;

  return (
    <div
      style={isLight ? lightVariables : undefined}
      className="transition-colors duration-300 bg-background text-foreground"
    >
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsLight(!isLight)}
          className="p-3 rounded-full shadow-lg bg-secondary text-secondary-foreground hover:bg-muted transition-colors flex items-center gap-2 font-semibold border-2 border-border"
          aria-label="Toggle Blog Theme"
        >
          {isLight ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          <span className="hidden md:inline">{isLight ? "Dark Mode" : "Light Mode"}</span>
        </button>
      </div>
      {children}
    </div>
  );
}
