import { Metadata } from "next";

import Breadcrumbs from "@/components/Breadcrumbs";
import PeopleClient from "./PeopleClient";

export const metadata: Metadata = {
  title: "Popular & Trending Actors | CinemaHub",
  description: "Discover popular and trending actors and actresses. Browse profiles and filmographies on CinemaHub.",
  alternates: {
    canonical: "/people",
  },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://cinemahub.space/" },
    { "@type": "ListItem", position: 2, name: "People", item: "https://cinemahub.space/people" },
  ],
};

export default function PeoplePage() {
  return (
    <div className="min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <main className="container mx-auto px-4 pt-24 pb-8 text-left">
        <Breadcrumbs items={[{ label: "People" }]} />
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-6 mt-4">People</h1>

        <PeopleClient />
      </main>
    </div>
  );
}
