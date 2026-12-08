"use server";

import { 
  getPopularPeoplePaginated, 
  getTrendingPeoplePaginated,
  searchMovies,
  searchTV,
  searchPeople,
  getMoviesByLanguagePaginated,
  getTrendingPaginated,
  getPopularPaginated,
  getTopRatedPaginated,
  getUpcomingPaginated,
  getTrendingTVPaginated,
  getPopularTVPaginated,
  getTopRatedTVPaginated,
  getOnAirTVPaginated,
  getAiringTodayTVPaginated,
  getMoviesByGenrePaginated,
  searchMulti
} from "@/lib/tmdb";

export async function fetchPopularPeoplePaginatedAction(page: number) {
  return await getPopularPeoplePaginated(page);
}

export async function fetchTrendingPeoplePaginatedAction(page: number) {
  return await getTrendingPeoplePaginated(page);
}

export async function searchMoviesAction(query: string) {
  return await searchMovies(query);
}

export async function searchTVAction(query: string) {
  return await searchTV(query);
}

export async function searchPeopleAction(query: string) {
  return await searchPeople(query);
}

export async function fetchMoviesByLanguagePaginatedAction(lang: string, page: number) {
  return await getMoviesByLanguagePaginated(lang, page);
}

export async function fetchTrendingPaginatedAction(page: number) { return await getTrendingPaginated(page); }
export async function fetchPopularPaginatedAction(page: number) { return await getPopularPaginated(page); }
export async function fetchTopRatedPaginatedAction(page: number) { return await getTopRatedPaginated(page); }
export async function fetchUpcomingPaginatedAction(page: number) { return await getUpcomingPaginated(page); }

export async function fetchTrendingTVPaginatedAction(page: number) { return await getTrendingTVPaginated(page); }
export async function fetchPopularTVPaginatedAction(page: number) { return await getPopularTVPaginated(page); }
export async function fetchTopRatedTVPaginatedAction(page: number) { return await getTopRatedTVPaginated(page); }
export async function fetchOnAirTVPaginatedAction(page: number) { return await getOnAirTVPaginated(page); }
export async function fetchAiringTodayTVPaginatedAction(page: number) { return await getAiringTodayTVPaginated(page); }

export async function fetchMoviesByGenrePaginatedAction(genreId: number, page: number, sortBy: string) { 
  return await getMoviesByGenrePaginated(genreId, page, sortBy); 
}

export async function searchMultiAction(query: string) {
  return await searchMulti(query);
}

export async function fetchGenreCustomPaginatedAction(type: "movie" | "tv", genreId: number | null, page: number, sortBy: string, language: string | null = null) {
  const TMDB_TOKEN = process.env.TMDB_TOKEN;
  let url = `https://api.themoviedb.org/3/discover/${type}?sort_by=${sortBy}&page=${page}&language=en-US&vote_count.gte=100`;
  if (genreId) url += `&with_genres=${genreId}`;
  if (language) url += `&with_original_language=${language}`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${TMDB_TOKEN}` },
    next: { revalidate: 86400 }
  });
  if (!res.ok) return { movies: [], totalPages: 1, totalResults: 0, page: 1 };
  const data = await res.json();
  const movies = data.results.map((m: any) => ({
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
  return {
    movies,
    totalPages: Math.min(data.total_pages, 500),
    totalResults: data.total_results,
    page: data.page,
  };
}
