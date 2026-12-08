import { Metadata } from "next";
import CategoryClient from "@/components/CategoryClient";

export const metadata: Metadata = {
  title: "Airing Today TV Shows | CinemaHub",
};

export default function AiringTodayTVShowsPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "TV Shows", href: "/tv-shows" },
    { label: "Airing Today" },
  ];

  return (
    <div className="container mx-auto px-4 py-8 mt-14 text-center">
      <CategoryClient category="tv-airing-today" title="Airing Today TV Shows" breadcrumbs={breadcrumbs} linkPrefix="/tv" />
    </div>
  );
}
