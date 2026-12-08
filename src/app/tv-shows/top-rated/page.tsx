import { Metadata } from "next";
import CategoryClient from "@/components/CategoryClient";

export const metadata: Metadata = {
  title: "Top Rated TV Shows | CinemaHub",
};

export default function TopRatedTVShowsPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "TV Shows", href: "/tv-shows" },
    { label: "Top Rated" },
  ];

  return (
    <div className="container mx-auto px-4 py-8 mt-14 text-center">
      <CategoryClient category="tv-top-rated" title="Top Rated TV Shows" breadcrumbs={breadcrumbs} linkPrefix="/tv" />
    </div>
  );
}
