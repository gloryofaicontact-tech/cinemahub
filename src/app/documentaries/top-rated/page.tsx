import { Metadata } from "next";
import GenreClient from "@/components/GenreClient";

export const metadata: Metadata = {
  title: "Top Rated Documentaries | CinemaHub",
};

export default function TopRatedDocumentariesPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Documentaries", href: "/documentaries" },
    { label: "Top Rated" },
  ];

  return (
    <div className="container mx-auto px-4 py-8 mt-14 text-center">
      <GenreClient genreId={99} title="Top Rated Documentaries" breadcrumbs={breadcrumbs} type="movie" sortBy="vote_average.desc" />
    </div>
  );
}
