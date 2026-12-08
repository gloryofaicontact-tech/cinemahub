"use client";

import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

export const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "ko", name: "Korean" },
  { code: "ja", name: "Japanese" },
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "hi", name: "Hindi" },
  { code: "zh", name: "Mandarin" },
  { code: "it", name: "Italian" },
  { code: "de", name: "German" },
];

interface LanguageFiltersProps {
  currentLanguage?: string | null;
  onSelectLanguage?: (code: string | null) => void;
}

export default function LanguageFilters({ currentLanguage, onSelectLanguage }: LanguageFiltersProps) {
  return (
    <div className="w-full mb-8">
      <div className="flex items-center gap-3 mb-3 px-4 md:px-0">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Browse by Language</h3>
      </div>
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="flex w-max space-x-3 p-1 px-4 md:px-0">
          <button
            onClick={() => onSelectLanguage && onSelectLanguage(null)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              !currentLanguage 
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            All
          </button>
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              onClick={() => onSelectLanguage && onSelectLanguage(lang.code)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                currentLanguage === lang.code
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {lang.name}
            </button>
          ))}
        </div>
        <ScrollBar orientation="horizontal" className="invisible" />
      </ScrollArea>
    </div>
  );
}
