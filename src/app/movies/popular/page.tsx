import { Metadata } from "next";
import CategoryClient from "@/components/CategoryClient";

export const metadata: Metadata = {
  title: "Popular Movies | CinemaHub",
};

export default function PopularMoviesPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Movies", href: "/movies" },
    { label: "Popular" },
  ];

  return (
    <div className="container mx-auto px-4 py-8 mt-14 text-center">
      <CategoryClient category="popular" title="Popular Movies" breadcrumbs={breadcrumbs} linkPrefix="/movie" />
    </div>
  );
}
