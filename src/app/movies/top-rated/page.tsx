import { Metadata } from "next";
import CategoryClient from "@/components/CategoryClient";

export const metadata: Metadata = {
  title: "Top Rated Movies | CinemaHub",
};

export default function TopRatedMoviesPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Movies", href: "/movies" },
    { label: "Top Rated" },
  ];

  return (
    <div className="container mx-auto px-4 py-8 mt-14 text-center">
      <CategoryClient category="top-rated" title="Top Rated Movies" breadcrumbs={breadcrumbs} linkPrefix="/movie" />
    </div>
  );
}
