import { Metadata } from "next";
import GenreClient from "@/components/GenreClient";

export const metadata: Metadata = {
  title: "Latest Animation | CinemaHub",
};

export default function LatestAnimationPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Animation", href: "/animation" },
    { label: "Latest" },
  ];

  return (
    <div className="container mx-auto px-4 py-8 mt-14 text-center">
      <GenreClient genreId={16} title="Latest Animation" breadcrumbs={breadcrumbs} type="movie" sortBy="primary_release_date.desc" />
    </div>
  );
}
