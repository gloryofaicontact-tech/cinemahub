"use client";

import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

import Breadcrumbs from "@/components/Breadcrumbs";
import MovieCard from "@/components/MovieCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  fetchTrendingPaginatedAction,
  fetchPopularPaginatedAction,
  fetchTopRatedPaginatedAction,
  fetchUpcomingPaginatedAction,
  fetchTrendingTVPaginatedAction,
  fetchPopularTVPaginatedAction,
  fetchTopRatedTVPaginatedAction,
  fetchOnAirTVPaginatedAction,
  fetchAiringTodayTVPaginatedAction,
} from "@/app/actions/tmdb";

export type CategoryKey =
  | "trending"
  | "popular"
  | "top-rated"
  | "upcoming"
  | "tv-trending"
  | "tv-popular"
  | "tv-top-rated"
  | "tv-on-air"
  | "tv-airing-today";

const fetchers = {
  trending: fetchTrendingPaginatedAction,
  popular: fetchPopularPaginatedAction,
  "top-rated": fetchTopRatedPaginatedAction,
  upcoming: fetchUpcomingPaginatedAction,
  "tv-trending": fetchTrendingTVPaginatedAction,
  "tv-popular": fetchPopularTVPaginatedAction,
  "tv-top-rated": fetchTopRatedTVPaginatedAction,
  "tv-on-air": fetchOnAirTVPaginatedAction,
  "tv-airing-today": fetchAiringTodayTVPaginatedAction,
};

interface CategoryClientProps {
  category: CategoryKey;
  title: string;
  breadcrumbs: { label: string; href?: string }[];
  linkPrefix?: string;
}

export default function CategoryClient({ category, title, breadcrumbs, linkPrefix = "/movie" }: CategoryClientProps) {
  const [page, setPage] = useState(1);
  const fetcher = fetchers[category];

  const { data, isLoading } = useQuery({
    queryKey: ["category", category, page],
    queryFn: () => fetcher(page),
    placeholderData: keepPreviousData,
  });

  const totalPages = data?.totalPages || 1;

  const getPageNumbers = () => {
    const pages: (number | "...")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page > 3) pages.push("...");
      for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i);
      if (page < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <>
      <Breadcrumbs items={breadcrumbs} />
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-foreground text-left">{title}</h1>
        {data && (
          <p className="text-sm text-muted-foreground text-right">
            {data.totalResults.toLocaleString()} {linkPrefix === "/tv" ? "shows" : "movies"} · Page {data.page} of {totalPages.toLocaleString()}
          </p>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="space-y-2 text-left">
              <Skeleton className="aspect-[2/3] rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5">
          {data?.movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} linkPrefix={linkPrefix} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-1.5 mt-10 flex-wrap">
          <Button variant="outline" size="icon" className="h-9 w-9" disabled={page <= 1} onClick={() => setPage(1)}>
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" className="h-9 w-9" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          {getPageNumbers().map((p, i) =>
            p === "..." ? (
              <span key={`e${i}`} className="px-2 text-muted-foreground">…</span>
            ) : (
              <Button key={p} variant={p === page ? "default" : "outline"} size="icon" className="h-9 w-9" onClick={() => setPage(p as number)}>
                {p}
              </Button>
            )
          )}
          <Button variant="outline" size="icon" className="h-9 w-9" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" className="h-9 w-9" disabled={page >= totalPages} onClick={() => setPage(totalPages)}>
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </>
  );
}
