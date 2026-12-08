import { Metadata } from "next";
import CategoryClient from "@/components/CategoryClient";

export const metadata: Metadata = {
  title: "On Air TV Shows | CinemaHub",
};

export default function OnAirTVShowsPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "TV Shows", href: "/tv-shows" },
    { label: "On Air" },
  ];

  return (
    <div className="container mx-auto px-4 py-8 mt-14 text-center">
      <CategoryClient category="tv-on-air" title="On Air TV Shows" breadcrumbs={breadcrumbs} linkPrefix="/tv" />
    </div>
  );
}
