"use client";

import { useState } from "react";
import GenreFilters, { MOVIE_GENRES, TV_GENRES } from "@/components/GenreFilters";
import LanguageFilters, { LANGUAGES } from "@/components/LanguageFilters";
import GenreClient from "@/components/GenreClient";

interface CategoryPageWrapperProps {
  type: "movie" | "tv";
  children: React.ReactNode;
}

export default function CategoryPageWrapper({ type, children }: CategoryPageWrapperProps) {
  const [selectedGenreId, setSelectedGenreId] = useState<number | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);

  const genres = type === "movie" ? MOVIE_GENRES : TV_GENRES;
  const selectedGenre = genres.find((g) => g.id === selectedGenreId);
  const selectedLangObj = LANGUAGES.find((l) => l.code === selectedLanguage);

  const titleParts = [];
  if (selectedLangObj) titleParts.push(selectedLangObj.name);
  if (selectedGenre) titleParts.push(selectedGenre.name);
  if (titleParts.length === 0) titleParts.push("Filtered");
  
  const dynamicTitle = `${titleParts.join(" ")} ${type === "movie" ? "Movies" : "TV Shows"}`;

  return (
    <>
      <GenreFilters 
        type={type} 
        currentGenreId={selectedGenreId} 
        onSelectGenre={(id) => setSelectedGenreId(id)} 
      />
      <LanguageFilters
        currentLanguage={selectedLanguage}
        onSelectLanguage={(code) => setSelectedLanguage(code)}
      />
      
      {selectedGenreId || selectedLanguage ? (
        <div className="pt-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <GenreClient 
            genreId={selectedGenreId} 
            title={dynamicTitle} 
            breadcrumbs={[]} 
            type={type} 
            sortBy="popularity.desc"
            language={selectedLanguage}
            linkPrefix={type === "movie" ? "/movie" : "/tv"} 
            asH1={false}
          />
        </div>
      ) : (
        <div className="animate-in fade-in duration-500">
          {children}
        </div>
      )}
    </>
  );
}
