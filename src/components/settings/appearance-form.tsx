
"use client";

import type { ChangeEvent } from 'react';
import { useEffect, useState } from 'react';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { CardDescription } from '@/components/ui/card'; // Re-added as it was used in original thought process
import { Sun, Moon, Laptop } from 'lucide-react';

type Theme = "light" | "dark" | "system";

export function AppearanceForm() {
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState<Theme>('system');

  useEffect(() => {
    setMounted(true);
    const storedTheme = localStorage.getItem("theme") as Theme | null;
    if (storedTheme && ["light", "dark", "system"].includes(storedTheme)) {
      setTheme(storedTheme);
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const root = window.document.documentElement;
    
    const applyTheme = (currentTheme: Theme) => {
      root.classList.remove("light", "dark");
      if (currentTheme === "system") {
        const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        root.classList.add(systemPrefersDark ? "dark" : "light");
      } else {
        root.classList.add(currentTheme);
      }
    };

    applyTheme(theme);
    localStorage.setItem("theme", theme);

    if (theme === "system") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      const handleChange = (e: MediaQueryListEvent) => {
        root.classList.remove("light", "dark");
        root.classList.add(e.matches ? "dark" : "light");
      };
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }
  }, [theme, mounted]);

  if (!mounted) {
    // Return a basic skeleton or null to avoid hydration mismatch.
    // This ensures client-side localStorage/window checks don't run prematurely.
    return (
      <div className="space-y-8">
        <div>
          <div className="h-6 w-20 bg-muted rounded mb-2"></div>
          <div className="h-4 w-48 bg-muted rounded mb-4"></div>
          <div className="grid max-w-md grid-cols-1 gap-4 sm:grid-cols-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-muted rounded-md border-2 border-muted"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
      <div>
        {/* <Label className="text-base font-semibold text-foreground">Theme</Label>
        <CardDescription className="mb-4 text-sm text-muted-foreground">
          Select the theme for the website.
        </CardDescription> */}
        <RadioGroup
          value={theme}
          onValueChange={(value: string) => setTheme(value as Theme)}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          {(["light", "dark", "system"] as Theme[]).map((value) => (
            <div key={value}>
              <RadioGroupItem value={value} id={value} className="peer sr-only" />
              <Label
                htmlFor={value}
                className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-all"
              >
                {value === "light" && <Sun className="w-6 h-6 mb-2" />}
                {value === "dark" && <Moon className="w-6 h-6 mb-2" />}
                {value === "system" && <Laptop className="w-6 h-6 mb-2" />}
                <span className="capitalize font-medium">{value}</span>
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>
       {/* Placeholder for future appearance settings (e.g., Accent Color) */}
    </form>
  );
}
