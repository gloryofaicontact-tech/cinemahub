"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Search as SearchIcon, Film, Tv, Users } from "lucide-react";

import Breadcrumbs from "@/components/Breadcrumbs";
import MovieCard from "@/components/MovieCard";
import { Skeleton } from "@/components/ui/skeleton";
import { searchMoviesAction, searchTVAction, searchPeopleAction } from "@/app/actions/tmdb";
import type { Movie, Person } from "@/lib/tmdb";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { slugify } from "@/lib/slugs";

export default function SearchClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const initialQuery = searchParams.get("q") || "";
  const initialTab = searchParams.get("tab") || "movies";
  
  const [query, setQuery] = useState(initialQuery);
  const [tab, setTab] = useState(initialTab);

  const { data: movieResults = [], isLoading: moviesLoading } = useQuery({
    queryKey: ["search-movies", initialQuery],
    queryFn: () => searchMoviesAction(initialQuery),
    enabled: initialTab === "movies" && initialQuery.length > 0,
  });

  const { data: tvResults = [], isLoading: tvLoading } = useQuery({
    queryKey: ["search-tv", initialQuery],
    queryFn: () => searchTVAction(initialQuery),
    enabled: initialTab === "tv" && initialQuery.length > 0,
  });

  const { data: peopleResults = [], isLoading: peopleLoading } = useQuery({
    queryKey: ["search-people", initialQuery],
    queryFn: () => searchPeopleAction(initialQuery),
    enabled: initialTab === "people" && initialQuery.length > 0,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}&tab=${tab}`);
    }
  };

  const handleTabChange = (value: string) => {
    setTab(value);
    if (initialQuery) {
      router.push(`/search?q=${encodeURIComponent(initialQuery)}&tab=${value}`);
    }
  };

  useEffect(() => {
    setQuery(initialQuery);
    setTab(initialTab);
  }, [initialQuery, initialTab]);

  const GridSkeleton = () => (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="aspect-[2/3] rounded-xl" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );

  return (
    <>
      <Breadcrumbs items={[{ label: "Search" }]} />
      <h1 className="text-3xl font-bold text-foreground mb-6">Search Movies, TV Shows & Actors</h1>
      
      <form onSubmit={handleSearch} className="relative max-w-xl mb-8">
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search movies, TV shows, people..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full h-12 pl-12 pr-4 rounded-xl bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 text-base ring-1 ring-border/50 transition-all"
        />
      </form>

      {initialQuery && (
        <Tabs value={tab} onValueChange={handleTabChange}>
          <TabsList className="mb-6">
            <TabsTrigger value="movies" className="gap-2">
              <Film className="h-4 w-4" /> Movies {movieResults.length > 0 && `(${movieResults.length})`}
            </TabsTrigger>
            <TabsTrigger value="tv" className="gap-2">
              <Tv className="h-4 w-4" /> TV Shows {tvResults.length > 0 && `(${tvResults.length})`}
            </TabsTrigger>
            <TabsTrigger value="people" className="gap-2">
              <Users className="h-4 w-4" /> People {peopleResults.length > 0 && `(${peopleResults.length})`}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="movies">
            {moviesLoading && <GridSkeleton />}
            {!moviesLoading && movieResults.length === 0 && (
              <p className="text-muted-foreground text-center py-12">No movies found for "{initialQuery}"</p>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5 text-left">
              {movieResults.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="tv">
            {tvLoading && <GridSkeleton />}
            {!tvLoading && tvResults.length === 0 && (
              <p className="text-muted-foreground text-center py-12">No TV shows found for "{initialQuery}"</p>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5 text-left">
              {tvResults.map((show) => (
                <MovieCard key={show.id} movie={show} linkPrefix="/tv" />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="people">
            {peopleLoading && <GridSkeleton />}
            {!peopleLoading && peopleResults.length === 0 && (
              <p className="text-muted-foreground text-center py-12">No people found for "{initialQuery}"</p>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5 text-left">
              {peopleResults.map((person) => (
                <Link
                  key={person.id}
                  href={`/person/${person.id}`}
                  className="group space-y-2"
                >
                  <div className="aspect-[2/3] rounded-xl overflow-hidden bg-muted">
                    {person.profile_path ? (
                      <img
                        src={person.profile_path}
                        alt={person.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Users className="h-12 w-12 text-muted-foreground/50" />
                      </div>
                    )}
                  </div>
                  <h3 className="font-medium text-foreground text-sm group-hover:text-primary transition-colors truncate">
                    {person.name}
                  </h3>
                  <p className="text-xs text-muted-foreground truncate">
                    {person.known_for_department}
                  </p>
                </Link>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      )}
    </>
  );
}
