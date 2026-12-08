"use client";

import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

import Breadcrumbs from "@/components/Breadcrumbs";
import MovieCard from "@/components/MovieCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { fetchGenreCustomPaginatedAction } from "@/app/actions/tmdb";

interface GenreClientProps {
  genreId: number | null;
  title: string;
  breadcrumbs: { label: string; href?: string }[];
  type?: "movie" | "tv";
  sortBy?: string;
  language?: string | null;
  linkPrefix?: string;
  asH1?: boolean;
}

export default function GenreClient({ genreId, title, breadcrumbs, type = "movie", sortBy = "popularity.desc", language = null, linkPrefix = "/movie", asH1 = true }: GenreClientProps) {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["genre", genreId, type, sortBy, language, page],
    queryFn: () => fetchGenreCustomPaginatedAction(type, genreId, page, sortBy, language),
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
      <div className="flex items-center justify-between mb-6 mt-4">
        {asH1 ? (
          <h1 className="text-3xl font-bold text-foreground text-left">{title}</h1>
        ) : (
          <h2 className="text-3xl font-bold text-foreground text-left">{title}</h2>
        )}
        {data && (
          <p className="text-sm text-muted-foreground text-right hidden sm:block">
            {data.totalResults.toLocaleString()} results · Page {data.page} of {totalPages.toLocaleString()}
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
          {data?.movies?.map((movie: any) => (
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
