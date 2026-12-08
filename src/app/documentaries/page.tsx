import { Metadata } from "next";
import MovieRow from "@/components/MovieRow";
import HeroSection from "@/components/HeroSection";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Documentaries",
  description: "Explore the best documentary movies and TV shows.",
};

const TMDB_TOKEN = process.env.TMDB_TOKEN;

async function fetchGenre(type: "movie" | "tv", genreId: number, sortBy: string = "popularity.desc") {
  const res = await fetch(`https://api.themoviedb.org/3/discover/${type}?with_genres=${genreId}&sort_by=${sortBy}&language=en-US&vote_count.gte=100`, {
    headers: { Authorization: `Bearer ${TMDB_TOKEN}` },
    next: { revalidate: 86400 }
  });
  if (!res.ok) return [];
  const data = await res.json();
  return data.results.map((m: any) => ({
    id: m.id,
    title: m.title || m.name,
    overview: m.overview,
    poster_path: m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : null,
    backdrop_path: m.backdrop_path ? `https://image.tmdb.org/t/p/w1280${m.backdrop_path}` : null,
    release_date: m.release_date || m.first_air_date || "",
    vote_average: m.vote_average,
    vote_count: m.vote_count,
    genre_ids: m.genre_ids,
  }));
}

export default async function DocumentariesPage() {
  const [popularMovies, popularTV, topRated, latest] = await Promise.all([
    fetchGenre("movie", 99, "popularity.desc"),
    fetchGenre("tv", 99, "popularity.desc"),
    fetchGenre("movie", 99, "vote_average.desc"),
    fetchGenre("movie", 99, "primary_release_date.desc"),
  ]);

  const heroMovie = popularMovies[0];

  return (
    <div className="min-h-screen bg-background">
      <h1 className="sr-only">Documentaries</h1>
      {heroMovie && <HeroSection movie={heroMovie} asH1={false} />}
      
      <main className="container mx-auto px-0 md:px-4 space-y-10 py-8 text-left">
        <div className="px-4 md:px-0 mb-4">
          <Breadcrumbs items={[{ label: "Documentaries" }]} />
        </div>
        
        {latest.length > 0 && <MovieRow title="Latest Documentaries" movies={latest} viewAllHref="/documentaries/latest" linkPrefix="/movie" />}
        {popularMovies.length > 0 && <MovieRow title="🔥 Trending Movies" movies={popularMovies} viewAllHref="/documentaries/movies" linkPrefix="/movie" />}
        {popularTV.length > 0 && <MovieRow title="🔥 Trending TV Shows" movies={popularTV} viewAllHref="/documentaries/tv" linkPrefix="/tv" />}
        {topRated.length > 0 && <MovieRow title="Top Rated Documentaries" movies={topRated} viewAllHref="/documentaries/top-rated" linkPrefix="/movie" />}
      </main>
    </div>
  );
}
