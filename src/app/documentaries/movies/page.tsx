import { Metadata } from "next";
import GenreClient from "@/components/GenreClient";

export const metadata: Metadata = {
  title: "Trending Documentary Movies | CinemaHub",
};

export default function TrendingDocumentaryMoviesPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Documentaries", href: "/documentaries" },
    { label: "Trending Movies" },
  ];

  return (
    <div className="container mx-auto px-4 py-8 mt-14 text-center">
      <GenreClient genreId={99} title="Trending Documentary Movies" breadcrumbs={breadcrumbs} type="movie" sortBy="popularity.desc" />
    </div>
  );
}
