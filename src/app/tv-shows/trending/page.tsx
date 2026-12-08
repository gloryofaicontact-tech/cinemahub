import { Metadata } from "next";
import CategoryClient from "@/components/CategoryClient";

export const metadata: Metadata = {
  title: "Trending TV Shows | CinemaHub",
};

export default function TrendingTVShowsPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "TV Shows", href: "/tv-shows" },
    { label: "Trending" },
  ];

  return (
    <div className="container mx-auto px-4 py-8 mt-14 text-center">
      <CategoryClient category="tv-trending" title="Trending TV Shows" breadcrumbs={breadcrumbs} linkPrefix="/tv" />
    </div>
  );
}
