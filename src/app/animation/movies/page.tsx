import { Metadata } from "next";
import GenreClient from "@/components/GenreClient";

export const metadata: Metadata = {
  title: "Trending Animated Movies | CinemaHub",
};

export default function TrendingAnimationMoviesPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Animation", href: "/animation" },
    { label: "Trending Movies" },
  ];

  return (
    <div className="container mx-auto px-4 py-8 mt-14 text-center">
      <GenreClient genreId={16} title="Trending Animated Movies" breadcrumbs={breadcrumbs} type="movie" sortBy="popularity.desc" />
    </div>
  );
}
