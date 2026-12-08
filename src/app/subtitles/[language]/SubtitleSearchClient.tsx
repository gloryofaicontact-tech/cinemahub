"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Film } from "lucide-react";
import MovieCard from "@/components/MovieCard";
import { searchMoviesAction } from "@/app/actions/tmdb";
import type { Movie } from "@/lib/tmdb";

interface SubtitleSearchProps {
  initialTrending: Movie[];
  langName: string;
}

export default function SubtitleSearchClient({ initialTrending, langName }: SubtitleSearchProps) {
  const [query, setQuery] = useState("");

  const { data: results = [], isFetching } = useQuery({
    queryKey: ["subtitle-lang-search", query],
    queryFn: () => searchMoviesAction(query),
    enabled: query.trim().length >= 2,
  });

  const showResults = query.trim().length >= 2;
  const moviesToShow = showResults ? results : initialTrending.slice(0, 10);

  return (
    <>
      {/* Search Input Box */}
      <div className="max-w-xl relative mt-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search for ${langName} subtitles...`}
          className="w-full h-13 pl-12 pr-4 rounded-2xl bg-card text-foreground text-base placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 ring-1 ring-border/50 transition-all shadow-lg shadow-black/10"
        />
      </div>

      <div className="mt-14 pb-12">
        <h2 className="text-xl font-semibold text-foreground mb-5 flex items-center gap-2">
          {showResults ? (
            <><Search className="h-5 w-5 text-primary" /> {langName} subtitles for "{query}"</>
          ) : (
            <><Film className="h-5 w-5 text-primary" /> Popular Movies – Download {langName} Subtitles</>
          )}
        </h2>
        {isFetching ? (
          <p className="text-muted-foreground">Searching...</p>
        ) : moviesToShow.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {moviesToShow.map((movie: any) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">No results found. Try a different search term.</p>
        )}
      </div>
    </>
  );
}
