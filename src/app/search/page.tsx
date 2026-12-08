import { Metadata } from "next";
import { Suspense } from "react";
import SearchClient from "./SearchClient";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Search Movies, TV Shows & Actors – CinemaHub",
  description: "Search thousands of movies, TV shows, and actors on CinemaHub. Find trailers, ratings, subtitles, and more.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function SearchPage() {
  return (
    <div className="min-h-screen bg-background text-left">
      <main className="container mx-auto px-4 pt-24 pb-8">
        <Suspense fallback={<div className="flex justify-center items-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>}>
          <SearchClient />
        </Suspense>
      </main>
    </div>
  );
}
