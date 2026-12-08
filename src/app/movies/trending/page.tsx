import { Metadata } from "next";
import CategoryClient from "@/components/CategoryClient";

export const metadata: Metadata = {
  title: "Trending Movies | CinemaHub",
};

export default function TrendingMoviesPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Movies", href: "/movies" },
    { label: "Trending" },
  ];

  return (
    <div className="container mx-auto px-4 py-8 mt-14 text-center">
      <CategoryClient category="trending" title="Trending Movies" breadcrumbs={breadcrumbs} linkPrefix="/movie" />
    </div>
  );
}
