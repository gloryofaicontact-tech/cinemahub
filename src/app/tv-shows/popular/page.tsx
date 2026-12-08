import { Metadata } from "next";
import CategoryClient from "@/components/CategoryClient";

export const metadata: Metadata = {
  title: "Popular TV Shows | CinemaHub",
};

export default function PopularTVShowsPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "TV Shows", href: "/tv-shows" },
    { label: "Popular" },
  ];

  return (
    <div className="container mx-auto px-4 py-8 mt-14 text-center">
      <CategoryClient category="tv-popular" title="Popular TV Shows" breadcrumbs={breadcrumbs} linkPrefix="/tv" />
    </div>
  );
}
