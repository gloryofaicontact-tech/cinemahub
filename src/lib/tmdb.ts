const BASE_URL = "https://api.tmdb.org/3";
const IMG_BASE = "https://image.tmdb.org/t/p";

// Server-side only — never expose via NEXT_PUBLIC_ prefix.
const getToken = () => process.env.TMDB_TOKEN || "";

const getHeaders = () => ({
  Authorization: `Bearer ${getToken()}`,
  "Content-Type": "application/json",
});

class MemoryCache {
  private cache = new Map<string, { data: any; expiry: number }>();
  private readonly ttlMs = 5 * 60 * 1000; // 5 minutes TTL

  get<T>(key: string): T | null {
    const item = this.cache.get(key);
    if (!item || Date.now() > item.expiry) return null;
    return item.data as T;
  }

  getStale<T>(key: string): T | null {
    return (this.cache.get(key)?.data as T) || null;
  }

  set(key: string, data: any) {
    this.cache.set(key, { data, expiry: Date.now() + this.ttlMs });
    // Prevent unbounded memory growth (keep max 1000 items to avoid RAM pressure from large TMDB payloads)
    if (this.cache.size > 1000) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) this.cache.delete(firstKey);
    }
  }
}

const apiCache = new MemoryCache();

async function tmdbFetch<T>(path: string, retries = 3): Promise<T> {
  const cached = apiCache.get<T>(path);
  if (cached) return cached;

  try {
    const headers = getHeaders();
    const tokenPreview = headers.Authorization?.slice(0, 20) || "MISSING";
    if (!headers.Authorization || headers.Authorization === "Bearer ") {
      console.error(`[TMDB Error] Missing Authorization token for ${path}`);
    } else {
      console.log(`[TMDB Debug] Fetching ${path} with token: ${tokenPreview}...`);
    }

    const res = await fetch(`${BASE_URL}${path}`, {
      headers: headers,
      next: { revalidate: 86400 }, // Cache TMDB response for 24 hours at the Edge/Server
    });

    if (res.status === 429 && retries > 0) {
      const retryAfter = res.headers.get("retry-after");
      let waitTime = (4 - retries) * 2000;
      if (retryAfter) {
        const parsed = parseInt(retryAfter) * 1000;
        if (!isNaN(parsed)) waitTime = parsed;
      }
      
      console.warn(`[TMDB Rate Limit] 429 Too Many Requests for ${path}. Retrying in ${waitTime}ms...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
      return tmdbFetch<T>(path, retries - 1);
    }

    if (!res.ok) {
      const errorBody = await res.text().catch(() => "N/A");
      console.error(`[TMDB API Error] ${res.status} ${res.statusText} on ${path}. Body: ${errorBody}`);
      throw new Error(`TMDB error: ${res.status} on ${path}`);
    }
    
    const data = await res.json();
    apiCache.set(path, data);
    return data;
  } catch (error) {
    // Graceful Fallback: Serve stale data if available
    const staleData = apiCache.getStale<T>(path);
    if (staleData) {
      console.warn(`[TMDB Fallback] Serving stale data for ${path} due to error:`, error);
      return staleData;
    }
    throw error;
  }
}

// ---------- Types ----------

export interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  runtime?: number;
  genres?: Genre[];
  videos?: { results: Video[] };
  credits?: { cast: CastMember[] };
  reviews?: Review[];
  images?: MovieImage[];
  keywords?: Keyword[];
  belongs_to_collection?: CollectionInfo | null;
  watchProviders?: WatchProviderData | null;
  imdb_id?: string | null;
}

export interface Genre {
  id: number;
  name: string;
}

export interface Video {
  key: string;
  name: string;
  type: string;
  site: string;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export interface Review {
  id: string;
  author: string;
  author_details: {
    name: string;
    username: string;
    avatar_path: string | null;
    rating: number | null;
  };
  content: string;
  created_at: string;
  url: string;
}

export interface MovieImage {
  file_path: string;
  width: number;
  height: number;
  aspect_ratio: number;
  vote_average: number;
}

export interface Keyword {
  id: number;
  name: string;
}

export interface CollectionInfo {
  id: number;
  name: string;
  poster_path: string | null;
  backdrop_path: string | null;
}

export interface WatchProvider {
  provider_id: number;
  provider_name: string;
  logo_path: string;
}

export interface WatchProviderData {
  link?: string;
  flatrate?: WatchProvider[];
  rent?: WatchProvider[];
  buy?: WatchProvider[];
  free?: WatchProvider[];
  ads?: WatchProvider[];
}

export const providerLogoUrl = (path: string, size = "w92") =>
  `${IMG_BASE}/${size}${path}`;

export interface Person {
  id: number;
  name: string;
  profile_path: string | null;
  known_for_department: string;
  popularity: number;
  known_for: Array<{
    id: number;
    title?: string;
    name?: string;
    media_type: string;
    poster_path: string | null;
  }>;
}

// ---------- Image helpers ----------

export const backdropUrl = (path: string | null, size = "w1280") =>
  path ? `${IMG_BASE}/${size}${path}` : "/placeholder.svg";

export const profileUrl = (path: string | null | undefined, size: string = "w185") => {
  if (!path) return "/placeholder.svg";
  return `${IMG_BASE}/${size}${path}`;
};

export const posterUrl = (path: string | null | undefined, size: string = "w500") => {
  if (!path) return "/placeholder.svg";
  return `${IMG_BASE}/${size}${path}`;
};

export const imageUrl = (path: string, size = "w780") =>
  `${IMG_BASE}/${size}${path}`;

// ---------- List endpoints ----------

interface TmdbListResponse {
  page: number;
  total_pages: number;
  total_results: number;
  results: Array<{
    id: number;
    title?: string;
    name?: string;
    overview: string;
    poster_path: string | null;
    backdrop_path: string | null;
    release_date?: string;
    first_air_date?: string;
    vote_average: number;
    vote_count: number;
    genre_ids: number[];
  }>;
}

const mapMovies = (data: TmdbListResponse): Movie[] =>
  data.results.map((m) => ({
    id: m.id,
    title: m.title || m.name || "",
    overview: m.overview,
    poster_path: posterUrl(m.poster_path),
    backdrop_path: backdropUrl(m.backdrop_path),
    release_date: m.release_date || m.first_air_date || "",
    vote_average: m.vote_average,
    vote_count: m.vote_count,
    genre_ids: m.genre_ids,
  }));

export const getTrending = async (): Promise<Movie[]> =>
  mapMovies(await tmdbFetch<TmdbListResponse>("/trending/movie/week"));

export const getPopular = async (): Promise<Movie[]> =>
  mapMovies(await tmdbFetch<TmdbListResponse>("/movie/popular"));

export const getTopRated = async (): Promise<Movie[]> =>
  mapMovies(await tmdbFetch<TmdbListResponse>("/movie/top_rated"));

export const getUpcoming = async (): Promise<Movie[]> =>
  mapMovies(await tmdbFetch<TmdbListResponse>("/movie/upcoming"));

// Paginated versions
export interface PaginatedResult {
  movies: Movie[];
  page: number;
  totalPages: number;
  totalResults: number;
}

const paginateEndpoint = async (path: string, page: number): Promise<PaginatedResult> => {
  const separator = path.includes("?") ? "&" : "?";
  const data = await tmdbFetch<TmdbListResponse>(`${path}${separator}page=${page}`);
  return {
    movies: mapMovies(data),
    page: data.page,
    totalPages: Math.min(data.total_pages, 500),
    totalResults: data.total_results,
  };
};

export const getTrendingPaginated = (page = 1) => paginateEndpoint("/trending/movie/week", page);
export const getPopularPaginated = (page = 1) => paginateEndpoint("/movie/popular", page);
export const getTopRatedPaginated = (page = 1) => paginateEndpoint("/movie/top_rated", page);
export const getUpcomingPaginated = (page = 1) => paginateEndpoint("/movie/upcoming", page);

export const searchMovies = async (query: string): Promise<Movie[]> =>
  mapMovies(
    await tmdbFetch<TmdbListResponse>(
      `/search/movie?query=${encodeURIComponent(query)}`
    )
  );

export const searchTV = async (query: string): Promise<Movie[]> =>
  mapMovies(
    await tmdbFetch<TmdbListResponse>(
      `/search/tv?query=${encodeURIComponent(query)}`
    )
  );

export const searchPeople = async (query: string): Promise<Person[]> =>
  mapPeople(
    await tmdbFetch<TmdbPersonListResponse>(
      `/search/person?query=${encodeURIComponent(query)}`
    )
  );

export interface MultiSearchResult {
  id: number;
  title: string;
  media_type: "movie" | "tv" | "person";
  poster_path: string | null;
  profile_path?: string | null;
  release_date?: string;
  vote_average?: number;
  known_for_department?: string;
}

export const searchMulti = async (query: string): Promise<MultiSearchResult[]> => {
  const data = await tmdbFetch<{ results: any[] }>(
    `/search/multi?query=${encodeURIComponent(query)}&page=1`
  );
  return (data.results || [])
    .filter((r) => r.media_type !== "person" || r.profile_path)
    .slice(0, 8)
    .map((r) => ({
      id: r.id,
      title: r.title || r.name || "",
      media_type: r.media_type,
      poster_path: r.poster_path || null,
      profile_path: r.profile_path || null,
      release_date: r.release_date || r.first_air_date || "",
      vote_average: r.vote_average,
      known_for_department: r.known_for_department,
    }));
};

export const getMoviesByGenrePaginated = async (
  genreId: number,
  page = 1,
  sortBy = "popularity.desc"
): Promise<PaginatedResult> => {
  const data = await tmdbFetch<TmdbListResponse>(
    `/discover/movie?with_genres=${genreId}&sort_by=${sortBy}&page=${page}`
  );
  return {
    movies: mapMovies(data),
    page: data.page,
    totalPages: Math.min(data.total_pages, 500),
    totalResults: data.total_results,
  };
};

export const getMoviesByGenre = async (genreId: number): Promise<Movie[]> =>
  (await getMoviesByGenrePaginated(genreId)).movies;

// ---------- Detail endpoints ----------

interface TmdbMovieDetail {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  runtime: number;
  genres: Genre[];
  belongs_to_collection: CollectionInfo | null;
  imdb_id: string | null;
}

interface TmdbCreditsResponse {
  cast: Array<{
    id: number;
    name: string;
    character: string;
    profile_path: string | null;
  }>;
}

interface TmdbVideosResponse {
  results: Video[];
}

interface TmdbReviewsResponse {
  results: Review[];
}

interface TmdbImagesResponse {
  backdrops: MovieImage[];
  posters: MovieImage[];
}

interface TmdbKeywordsResponse {
  keywords?: Keyword[];
  results?: Keyword[];
}

interface TmdbWatchProvidersResponse {
  results: Record<string, WatchProviderData>;
}

const extractWatchProviders = (data: TmdbWatchProvidersResponse): WatchProviderData | null => {
  // Try US first, then fallback to first available region
  const region = data.results?.US || data.results?.GB || Object.values(data.results || {})[0];
  return region || null;
};

export const getMovieDetails = async (id: number): Promise<Movie> => {
  const detail = await tmdbFetch<any>(`/movie/${id}?append_to_response=credits,videos,reviews,images,keywords,watch/providers`);

  return {
    ...detail,
    genre_ids: detail.genres?.map((g: any) => g.id) || [],
    poster_path: posterUrl(detail.poster_path),
    backdrop_path: backdropUrl(detail.backdrop_path),
    belongs_to_collection: detail.belongs_to_collection
      ? {
          ...detail.belongs_to_collection,
          poster_path: posterUrl(detail.belongs_to_collection.poster_path),
          backdrop_path: backdropUrl(detail.belongs_to_collection.backdrop_path),
        }
      : null,
    credits: {
      cast: (detail.credits?.cast || []).slice(0, 10).map((c: any) => ({
        ...c,
        profile_path: profileUrl(c.profile_path),
      })),
    },
    videos: { results: detail.videos?.results || [] },
    reviews: (detail.reviews?.results || []).slice(0, 5),
    images: [...(detail.images?.backdrops || []).slice(0, 12)],
    keywords: detail.keywords?.keywords || detail.keywords?.results || [],
    watchProviders: extractWatchProviders({ results: detail['watch/providers']?.results || {} }),
  };
};

export const getSimilarMovies = async (id: number): Promise<Movie[]> =>
  mapMovies(
    await tmdbFetch<TmdbListResponse>(`/movie/${id}/recommendations`)
  );

// ---------- Genres ----------

interface TmdbGenreResponse {
  genres: Genre[];
}

export const getGenres = async (): Promise<Genre[]> =>
  (await tmdbFetch<TmdbGenreResponse>("/genre/movie/list")).genres;

// ---------- TV Shows ----------

export const getTrendingTV = async (): Promise<Movie[]> =>
  mapMovies(await tmdbFetch<TmdbListResponse>("/trending/tv/week"));

export const getPopularTV = async (): Promise<Movie[]> =>
  mapMovies(await tmdbFetch<TmdbListResponse>("/tv/popular"));

export const getTopRatedTV = async (): Promise<Movie[]> =>
  mapMovies(await tmdbFetch<TmdbListResponse>("/tv/top_rated"));

export const getOnAirTV = async (): Promise<Movie[]> =>
  mapMovies(await tmdbFetch<TmdbListResponse>("/tv/on_the_air"));

export const getAiringTodayTV = async (): Promise<Movie[]> =>
  mapMovies(await tmdbFetch<TmdbListResponse>("/tv/airing_today"));

export const getTrendingTVPaginated = (page = 1) => paginateEndpoint("/trending/tv/week", page);
export const getPopularTVPaginated = (page = 1) => paginateEndpoint("/tv/popular", page);
export const getTopRatedTVPaginated = (page = 1) => paginateEndpoint("/tv/top_rated", page);
export const getOnAirTVPaginated = (page = 1) => paginateEndpoint("/tv/on_the_air", page);
export const getAiringTodayTVPaginated = (page = 1) => paginateEndpoint("/tv/airing_today", page);

// TV Season / Episode types
export interface TVSeason {
  id: number;
  season_number: number;
  name: string;
  overview: string;
  poster_path: string | null;
  air_date: string | null;
  episode_count: number;
}

export interface TVEpisode {
  id: number;
  episode_number: number;
  season_number: number;
  name: string;
  overview: string;
  still_path: string | null;
  air_date: string | null;
  vote_average: number;
  vote_count: number;
  runtime: number | null;
  crew?: Array<{ id: number; name: string; job: string; profile_path: string | null }>;
  guest_stars?: CastMember[];
}

export interface TVSeasonDetail {
  id: number;
  season_number: number;
  name: string;
  overview: string;
  poster_path: string | null;
  air_date: string | null;
  episodes: TVEpisode[];
}

export interface TVEpisodeDetail extends TVEpisode {
  videos?: { results: Video[] };
  credits?: { cast: CastMember[]; guest_stars: CastMember[] };
  images?: { stills: MovieImage[] };
}

export interface TVShowFull extends Movie {
  seasons?: TVSeason[];
  number_of_seasons?: number;
  number_of_episodes?: number;
}

export const getTVDetails = async (id: number): Promise<TVShowFull> => {
  const detail = await tmdbFetch<any>(`/tv/${id}?append_to_response=credits,videos,reviews,images,keywords,watch/providers,external_ids`);

  const seasons: TVSeason[] = (detail.seasons || []).map((s: any) => ({
    id: s.id,
    season_number: s.season_number,
    name: s.name,
    overview: s.overview || "",
    poster_path: posterUrl(s.poster_path),
    air_date: s.air_date || null,
    episode_count: s.episode_count,
  }));

  return {
    id: detail.id,
    title: detail.name || "",
    overview: detail.overview,
    poster_path: posterUrl(detail.poster_path),
    backdrop_path: backdropUrl(detail.backdrop_path),
    release_date: detail.first_air_date || "",
    vote_average: detail.vote_average,
    vote_count: detail.vote_count || 0,
    genre_ids: (detail.genres || []).map((g: Genre) => g.id),
    runtime: detail.episode_run_time?.[0] || 0,
    genres: detail.genres,
    credits: {
      cast: (detail.credits?.cast || []).slice(0, 10).map((c: any) => ({
        ...c,
        profile_path: profileUrl(c.profile_path),
      })),
    },
    videos: { results: detail.videos?.results || [] },
    reviews: (detail.reviews?.results || []).slice(0, 5),
    images: [...(detail.images?.backdrops || []).slice(0, 12)],
    keywords: detail.keywords?.results || detail.keywords?.keywords || [],
    watchProviders: extractWatchProviders({ results: detail['watch/providers']?.results || {} }),
    imdb_id: detail.external_ids?.imdb_id || null,
    seasons,
    number_of_seasons: detail.number_of_seasons,
    number_of_episodes: detail.number_of_episodes,
  };
};

export const getTVSeasonDetails = async (tvId: number, seasonNumber: number): Promise<TVSeasonDetail> => {
  const data = await tmdbFetch<any>(`/tv/${tvId}/season/${seasonNumber}`);
  return {
    id: data.id,
    season_number: data.season_number,
    name: data.name,
    overview: data.overview || "",
    poster_path: posterUrl(data.poster_path),
    air_date: data.air_date || null,
    episodes: (data.episodes || []).map((ep: any) => ({
      id: ep.id,
      episode_number: ep.episode_number,
      season_number: ep.season_number,
      name: ep.name,
      overview: ep.overview || "",
      still_path: ep.still_path ? `${IMG_BASE}/w500${ep.still_path}` : null,
      air_date: ep.air_date || null,
      vote_average: ep.vote_average || 0,
      vote_count: ep.vote_count || 0,
      runtime: ep.runtime || null,
      guest_stars: (ep.guest_stars || []).slice(0, 5).map((c: any) => ({
        ...c,
        profile_path: profileUrl(c.profile_path),
      })),
    })),
  };
};

export const getTVEpisodeDetails = async (
  tvId: number,
  seasonNumber: number,
  episodeNumber: number
): Promise<TVEpisodeDetail> => {
  const [ep, videos, credits, images] = await Promise.all([
    tmdbFetch<any>(`/tv/${tvId}/season/${seasonNumber}/episode/${episodeNumber}`),
    tmdbFetch<TmdbVideosResponse>(`/tv/${tvId}/season/${seasonNumber}/episode/${episodeNumber}/videos`),
    tmdbFetch<any>(`/tv/${tvId}/season/${seasonNumber}/episode/${episodeNumber}/credits`),
    tmdbFetch<{ stills: MovieImage[] }>(`/tv/${tvId}/season/${seasonNumber}/episode/${episodeNumber}/images`),
  ]);

  return {
    id: ep.id,
    episode_number: ep.episode_number,
    season_number: ep.season_number,
    name: ep.name,
    overview: ep.overview || "",
    still_path: ep.still_path ? `${IMG_BASE}/w780${ep.still_path}` : null,
    air_date: ep.air_date || null,
    vote_average: ep.vote_average || 0,
    vote_count: ep.vote_count || 0,
    runtime: ep.runtime || null,
    videos: { results: videos.results || [] },
    credits: {
      cast: (credits.cast || []).slice(0, 15).map((c: any) => ({
        ...c,
        profile_path: profileUrl(c.profile_path),
      })),
      guest_stars: (credits.guest_stars || []).slice(0, 10).map((c: any) => ({
        ...c,
        profile_path: profileUrl(c.profile_path),
      })),
    },
    images: { stills: (images.stills || []).slice(0, 8) },
  };
};

export const getSimilarTV = async (id: number): Promise<Movie[]> =>
  mapMovies(await tmdbFetch<TmdbListResponse>(`/tv/${id}/recommendations`));

// ---------- Animation & Documentaries ----------

export const getAnimationMovies = async (): Promise<Movie[]> =>
  mapMovies(await tmdbFetch<TmdbListResponse>("/discover/movie?with_genres=16&sort_by=popularity.desc"));

export const getAnimationTV = async (): Promise<Movie[]> =>
  mapMovies(await tmdbFetch<TmdbListResponse>("/discover/tv?with_genres=16&sort_by=popularity.desc"));

export const getAnimationMoviesPaginated = (page = 1) =>
  paginateEndpoint("/discover/movie?with_genres=16&sort_by=popularity.desc", page);

export const getAnimationTVPaginated = (page = 1) =>
  paginateEndpoint("/discover/tv?with_genres=16&sort_by=popularity.desc", page);

export const getDocumentaryMovies = async (): Promise<Movie[]> =>
  mapMovies(await tmdbFetch<TmdbListResponse>("/discover/movie?with_genres=99&sort_by=popularity.desc"));

export const getDocumentaryTV = async (): Promise<Movie[]> =>
  mapMovies(await tmdbFetch<TmdbListResponse>("/discover/tv?with_genres=99&sort_by=popularity.desc"));

export const getDocumentaryMoviesPaginated = (page = 1) =>
  paginateEndpoint("/discover/movie?with_genres=99&sort_by=popularity.desc", page);

export const getDocumentaryTVPaginated = (page = 1) =>
  paginateEndpoint("/discover/tv?with_genres=99&sort_by=popularity.desc", page);

// ---------- Language-based discovery ----------

export const getMoviesByLanguage = async (lang: string): Promise<Movie[]> =>
  mapMovies(await tmdbFetch<TmdbListResponse>(`/discover/movie?with_original_language=${lang}&sort_by=popularity.desc`));

export const getMoviesByLanguagePaginated = (lang: string, page = 1) =>
  paginateEndpoint(`/discover/movie?with_original_language=${lang}&sort_by=popularity.desc`, page);

// ---------- People / Actors ----------

interface TmdbPersonListResponse {
  page: number;
  total_pages: number;
  total_results: number;
  results: Person[];
}

export interface PaginatedPersonResult {
  people: Person[];
  page: number;
  totalPages: number;
  totalResults: number;
}

const mapPeople = (data: TmdbPersonListResponse): Person[] =>
  data.results.map((p) => ({
    ...p,
    profile_path: p.profile_path ? `${IMG_BASE}/w185${p.profile_path}` : null,
    known_for: (p.known_for || []).map((kf) => ({
      ...kf,
      poster_path: kf.poster_path ? posterUrl(kf.poster_path) : null,
    })),
  }));

export const getPopularPeople = async (): Promise<Person[]> =>
  mapPeople(await tmdbFetch<TmdbPersonListResponse>("/person/popular"));

export const getTrendingPeople = async (): Promise<Person[]> =>
  mapPeople(await tmdbFetch<TmdbPersonListResponse>("/trending/person/week"));

export const getPopularPeoplePaginated = async (page = 1): Promise<PaginatedPersonResult> => {
  const data = await tmdbFetch<TmdbPersonListResponse>(`/person/popular?page=${page}`);
  return {
    people: mapPeople(data),
    page: data.page,
    totalPages: Math.min(data.total_pages, 500),
    totalResults: data.total_results,
  };
};

export const getTrendingPeoplePaginated = async (page = 1): Promise<PaginatedPersonResult> => {
  const data = await tmdbFetch<TmdbPersonListResponse>(`/trending/person/week?page=${page}`);
  return {
    people: mapPeople(data),
    page: data.page,
    totalPages: Math.min(data.total_pages, 500),
    totalResults: data.total_results,
  };
};

// ---------- Collections ----------

interface TmdbCollectionDetail {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  parts: Array<{
    id: number;
    title: string;
    overview: string;
    poster_path: string | null;
    backdrop_path: string | null;
    release_date: string;
    vote_average: number;
    vote_count: number;
    genre_ids: number[];
  }>;
}

export interface CollectionDetail {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  parts: Movie[];
}

export const getCollectionDetails = async (id: number): Promise<CollectionDetail> => {
  const data = await tmdbFetch<TmdbCollectionDetail>(`/collection/${id}`);
  return {
    id: data.id,
    name: data.name,
    overview: data.overview,
    poster_path: posterUrl(data.poster_path),
    backdrop_path: backdropUrl(data.backdrop_path),
    parts: data.parts.map((m) => ({
      id: m.id,
      title: m.title,
      overview: m.overview,
      poster_path: posterUrl(m.poster_path),
      backdrop_path: backdropUrl(m.backdrop_path),
      release_date: m.release_date || "",
      vote_average: m.vote_average,
      vote_count: m.vote_count || 0,
      genre_ids: m.genre_ids,
    })),
  };
};

// ---------- Person Details ----------

export interface PersonDetail {
  id: number;
  name: string;
  biography: string;
  birthday: string | null;
  deathday: string | null;
  place_of_birth: string | null;
  profile_path: string | null;
  known_for_department: string;
  also_known_as: string[];
  homepage: string | null;
  imdb_id: string | null;
  popularity: number;
  gender: number;
  images: Array<{ file_path: string; width: number; height: number }>;
  movie_credits: Movie[];
  tv_credits: Movie[];
}

export const getPersonDetails = async (id: number): Promise<PersonDetail> => {
  const [detail, images, movieCredits, tvCredits] = await Promise.all([
    tmdbFetch<any>(`/person/${id}`),
    tmdbFetch<{ profiles: Array<{ file_path: string; width: number; height: number }> }>(`/person/${id}/images`),
    tmdbFetch<{ cast: any[] }>(`/person/${id}/movie_credits`),
    tmdbFetch<{ cast: any[] }>(`/person/${id}/tv_credits`),
  ]);

  return {
    id: detail.id,
    name: detail.name,
    biography: detail.biography || "",
    birthday: detail.birthday,
    deathday: detail.deathday,
    place_of_birth: detail.place_of_birth,
    profile_path: profileUrl(detail.profile_path) ? `${IMG_BASE}/h632${detail.profile_path}` : null,
    known_for_department: detail.known_for_department || "",
    also_known_as: detail.also_known_as || [],
    homepage: detail.homepage,
    imdb_id: detail.imdb_id,
    popularity: detail.popularity,
    gender: detail.gender,
    images: (images.profiles || []).slice(0, 12),
    movie_credits: movieCredits.cast
      .sort((a: any, b: any) => (b.vote_count || 0) - (a.vote_count || 0))
      .slice(0, 20)
      .map((m: any) => ({
        id: m.id,
        title: m.title || "",
        overview: m.overview || "",
        poster_path: posterUrl(m.poster_path),
        backdrop_path: backdropUrl(m.backdrop_path),
        release_date: m.release_date || "",
        vote_average: m.vote_average || 0,
        vote_count: m.vote_count || 0,
        genre_ids: m.genre_ids || [],
      })),
    tv_credits: tvCredits.cast
      .sort((a: any, b: any) => (b.vote_count || 0) - (a.vote_count || 0))
      .slice(0, 20)
      .map((m: any) => ({
        id: m.id,
        title: m.name || "",
        overview: m.overview || "",
        poster_path: posterUrl(m.poster_path),
        backdrop_path: backdropUrl(m.backdrop_path),
        release_date: m.first_air_date || "",
        vote_average: m.vote_average || 0,
        vote_count: m.vote_count || 0,
        genre_ids: m.genre_ids || [],
      })),
  };
};
