import { Metadata } from "next";
import GenreClient from "@/components/GenreClient";

export const metadata: Metadata = {
  title: "Trending Animated TV Shows | CinemaHub",
};

export default function TrendingAnimationTVShowsPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Animation", href: "/animation" },
    { label: "Trending TV Shows" },
  ];

  return (
    <div className="container mx-auto px-4 py-8 mt-14 text-center">
      <GenreClient genreId={16} title="Trending Animated TV Shows" breadcrumbs={breadcrumbs} type="tv" sortBy="popularity.desc" linkPrefix="/tv" />
    </div>
  );
}
