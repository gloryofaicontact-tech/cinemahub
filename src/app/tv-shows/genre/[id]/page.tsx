import { Metadata } from "next";
import GenreClient from "@/components/GenreClient";
import GenreFilters, { TV_GENRES } from "@/components/GenreFilters";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const genreId = parseInt(id);
  const genre = TV_GENRES.find((g) => g.id === genreId);
  
  return {
    title: `${genre ? genre.name : "Genre"} TV Shows | CinemaHub`,
    description: `Browse the best ${genre ? genre.name.toLowerCase() : ""} TV shows on CinemaHub.`,
  };
}

export default async function TVGenrePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const genreId = parseInt(id);
  const genre = TV_GENRES.find((g) => g.id === genreId);
  const genreName = genre ? genre.name : "Genre";

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "TV Shows", href: "/tv-shows" },
    { label: genreName },
  ];

  return (
    <div className="container mx-auto px-0 md:px-4 py-8 mt-6">
      <GenreFilters type="tv" currentGenreId={genreId} />
      
      <div className="mt-8 px-4 md:px-0 text-center">
        <GenreClient 
          genreId={genreId} 
          title={`${genreName} TV Shows`} 
          breadcrumbs={breadcrumbs} 
          type="tv" 
          sortBy="popularity.desc" 
          linkPrefix="/tv" 
        />
      </div>
    </div>
  );
}
