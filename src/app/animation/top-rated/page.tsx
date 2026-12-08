import { Metadata } from "next";
import GenreClient from "@/components/GenreClient";

export const metadata: Metadata = {
  title: "Top Rated Animation | CinemaHub",
};

export default function TopRatedAnimationPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Animation", href: "/animation" },
    { label: "Top Rated" },
  ];

  return (
    <div className="container mx-auto px-4 py-8 mt-14 text-center">
      <GenreClient genreId={16} title="Top Rated Animation" breadcrumbs={breadcrumbs} type="movie" sortBy="vote_average.desc" />
    </div>
  );
}
