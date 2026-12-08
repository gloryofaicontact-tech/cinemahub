"use client";

import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

export const MOVIE_GENRES = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 99, name: "Documentary" },
  { id: 18, name: "Drama" },
  { id: 10751, name: "Family" },
  { id: 14, name: "Fantasy" },
  { id: 36, name: "History" },
  { id: 27, name: "Horror" },
  { id: 10402, name: "Music" },
  { id: 9648, name: "Mystery" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Sci-Fi" },
  { id: 53, name: "Thriller" },
];

export const TV_GENRES = [
  { id: 10759, name: "Action & Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 99, name: "Documentary" },
  { id: 18, name: "Drama" },
  { id: 10751, name: "Family" },
  { id: 10762, name: "Kids" },
  { id: 9648, name: "Mystery" },
  { id: 10764, name: "Reality" },
  { id: 10765, name: "Sci-Fi & Fantasy" },
];

interface GenreFiltersProps {
  type: "movie" | "tv";
  currentGenreId?: number | null;
  onSelectGenre?: (id: number | null) => void;
}

export default function GenreFilters({ type, currentGenreId, onSelectGenre }: GenreFiltersProps) {
  const genres = type === "movie" ? MOVIE_GENRES : TV_GENRES;

  return (
    <div className="w-full mb-8">
      <div className="flex items-center gap-3 mb-3 px-4 md:px-0">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Browse by Category</h3>
      </div>
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="flex w-max space-x-3 p-1 px-4 md:px-0">
          <button
            onClick={() => onSelectGenre && onSelectGenre(null)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              !currentGenreId 
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            All
          </button>
          {genres.map((g) => (
            <button
              key={g.id}
              onClick={() => onSelectGenre && onSelectGenre(g.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                currentGenreId === g.id
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {g.name}
            </button>
          ))}
        </div>
        <ScrollBar orientation="horizontal" className="invisible" />
      </ScrollArea>
    </div>
  );
}
