import { Metadata } from "next";
import MovieRow from "@/components/MovieRow";
import HeroSection from "@/components/HeroSection";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Animation",
  description: "Explore the best animated movies and TV shows.",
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

export default async function AnimationPage() {
  const [popularMovies, popularTV, topRated, latest] = await Promise.all([
    fetchGenre("movie", 16, "popularity.desc"),
    fetchGenre("tv", 16, "popularity.desc"),
    fetchGenre("movie", 16, "vote_average.desc"),
    fetchGenre("movie", 16, "primary_release_date.desc"),
  ]);

  const heroMovie = popularMovies[0];

  return (
    <div className="min-h-screen bg-background">
      <h1 className="sr-only">Animation</h1>
      {heroMovie && <HeroSection movie={heroMovie} asH1={false} />}
      
      <main className="container mx-auto px-0 md:px-4 space-y-10 py-8 text-left">
        <div className="px-4 md:px-0 mb-4">
          <Breadcrumbs items={[{ label: "Animation" }]} />
        </div>
        
        {latest.length > 0 && <MovieRow title="Latest Animation" movies={latest} viewAllHref="/animation/latest" linkPrefix="/movie" />}
        {popularMovies.length > 0 && <MovieRow title="🔥 Trending Movies" movies={popularMovies} viewAllHref="/animation/movies" linkPrefix="/movie" />}
        {popularTV.length > 0 && <MovieRow title="🔥 Trending TV Shows" movies={popularTV} viewAllHref="/animation/tv" linkPrefix="/tv" />}
        {topRated.length > 0 && <MovieRow title="Top Rated Animation" movies={topRated} viewAllHref="/animation/top-rated" linkPrefix="/movie" />}
      </main>
    </div>
  );
}
