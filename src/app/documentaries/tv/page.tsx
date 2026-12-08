import { Metadata } from "next";
import GenreClient from "@/components/GenreClient";

export const metadata: Metadata = {
  title: "Trending Documentary TV Shows | CinemaHub",
};

export default function TrendingDocumentaryTVShowsPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Documentaries", href: "/documentaries" },
    { label: "Trending TV Shows" },
  ];

  return (
    <div className="container mx-auto px-4 py-8 mt-14 text-center">
      <GenreClient genreId={99} title="Trending Documentary TV Shows" breadcrumbs={breadcrumbs} type="tv" sortBy="popularity.desc" linkPrefix="/tv" />
    </div>
  );
}
