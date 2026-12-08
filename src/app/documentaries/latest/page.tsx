import { Metadata } from "next";
import GenreClient from "@/components/GenreClient";

export const metadata: Metadata = {
  title: "Latest Documentaries | CinemaHub",
};

export default function LatestDocumentariesPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Documentaries", href: "/documentaries" },
    { label: "Latest" },
  ];

  return (
    <div className="container mx-auto px-4 py-8 mt-14 text-center">
      <GenreClient genreId={99} title="Latest Documentaries" breadcrumbs={breadcrumbs} type="movie" sortBy="primary_release_date.desc" />
    </div>
  );
}
