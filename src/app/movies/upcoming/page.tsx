import { Metadata } from "next";
import CategoryClient from "@/components/CategoryClient";

export const metadata: Metadata = {
  title: "Upcoming Movies | CinemaHub",
};

export default function UpcomingMoviesPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Movies", href: "/movies" },
    { label: "Upcoming" },
  ];

  return (
    <div className="container mx-auto px-4 py-8 mt-14 text-center">
      <CategoryClient category="upcoming" title="Upcoming Movies" breadcrumbs={breadcrumbs} linkPrefix="/movie" />
    </div>
  );
}
