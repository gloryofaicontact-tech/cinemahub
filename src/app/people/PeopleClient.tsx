"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { User, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchPopularPeoplePaginatedAction, fetchTrendingPeoplePaginatedAction } from "@/app/actions/tmdb";
import type { Person } from "@/lib/tmdb";

const PersonCard = ({ person }: { person: Person }) => {
  const knownFor = person.known_for
    ?.map((kf) => kf.title || kf.name)
    .filter(Boolean)
    .slice(0, 2)
    .join(", ");

  return (
    <Link href={`/person/${person.id}`} className="group bg-card rounded-xl overflow-hidden ring-1 ring-border/30 hover:ring-primary/50 transition-all hover:shadow-lg hover:shadow-primary/5 text-left">
      <div className="aspect-[2/3] bg-muted overflow-hidden">
        {person.profile_path ? (
          <img
            src={person.profile_path}
            alt={person.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <User className="h-16 w-16 text-muted-foreground" />
          </div>
        )}
      </div>
      <div className="p-3 space-y-1">
        <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">{person.name}</h3>
        <p className="text-xs text-muted-foreground">{person.known_for_department}</p>
        {knownFor && (
          <p className="text-xs text-muted-foreground line-clamp-1">Known for: {knownFor}</p>
        )}
      </div>
    </Link>
  );
};

export default function PeopleClient() {
  const [tab, setTab] = useState<"popular" | "trending">("popular");
  const [page, setPage] = useState(1);

  const { data: popularData, isLoading: popularLoading } = useQuery({
    queryKey: ["people-popular", page],
    queryFn: () => fetchPopularPeoplePaginatedAction(page),
    enabled: tab === "popular",
  });

  const { data: trendingData, isLoading: trendingLoading } = useQuery({
    queryKey: ["people-trending", page],
    queryFn: () => fetchTrendingPeoplePaginatedAction(page),
    enabled: tab === "trending",
  });

  const currentData = tab === "popular" ? popularData : trendingData;
  const isLoading = tab === "popular" ? popularLoading : trendingLoading;

  const handleTabChange = (newTab: "popular" | "trending") => {
    setTab(newTab);
    setPage(1);
  };

  return (
    <div className="text-left">
      <div className="flex gap-2 mb-8">
        <Button
          variant={tab === "popular" ? "default" : "outline"}
          onClick={() => handleTabChange("popular")}
          className="gap-2"
        >
          🎬 Popular Actors
        </Button>
        <Button
          variant={tab === "trending" ? "default" : "outline"}
          onClick={() => handleTabChange("trending")}
          className="gap-2"
        >
          🔥 Trending Actors
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 text-left">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="aspect-[2/3] rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 text-left">
            {currentData?.people.map((person) => (
              <PersonCard key={person.id} person={person} />
            ))}
          </div>

          {currentData && (
            <div className="flex items-center justify-center gap-4 mt-10">
              <Button
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="gap-1 h-9"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </Button>
              <span className="text-sm text-muted-foreground font-medium bg-muted/50 px-3 py-1.5 rounded-lg whitespace-nowrap">
                {currentData.page} / {currentData.totalPages.toLocaleString()}
              </span>
              <Button
                variant="outline"
                disabled={page >= currentData.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="gap-1 h-9"
              >
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
