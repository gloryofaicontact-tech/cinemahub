import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star, Clock, Calendar, ArrowLeft, Play, User, Image as ImageIcon, Tag, Library, ExternalLink, ThumbsUp } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import MovieRow from "@/components/MovieRow";
import WatchProviders from "@/components/WatchProviders";
import ReviewSection from "@/components/ReviewSection";
import SubtitlesSection from "@/components/SubtitlesSection";
import Breadcrumbs from "@/components/Breadcrumbs";
import { getBlogPostsForMovie } from "@/lib/blog";

import { slugify, extractIdFromSlug } from "@/lib/slugs";
import { getMovieDetails, getSimilarMovies, imageUrl, getPopular } from "@/lib/tmdb";
import { trackTrailerPlay } from "@/lib/analytics"; 

export const revalidate = 86400; // Cache for 24 hours to balance freshness and API load

interface PageProps {
  params: Promise<{ slug: string }>;
}




export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const movieId = extractIdFromSlug(slug);
  
  if (!movieId) return {};

  try {
    const movie = await getMovieDetails(movieId);
    const year = movie.release_date ? new Date(movie.release_date).getFullYear() : "";

    return {
      title: `${movie.title}${year ? ` (${year})` : ""} – Download Subtitles, Watch Trailer & Cast | CinemaHub`,
      description: `Download ${movie.title} subtitles in 50+ languages (SRT). Watch trailer, browse cast, read reviews, and explore ratings on CinemaHub.`,
      openGraph: {
        images: movie.poster_path ? [movie.poster_path] : [],
        type: "video.movie",
      },
      alternates: {
        canonical: `/movie/${slugify(movie.title, movieId)}`,
      },
    };
  } catch (error) {
    return { title: 'Movie Not Found | CinemaHub' };
  }
}

export default async function MovieDetailsPage({ params }: PageProps) {
  const { slug } = await params;
  const movieId = extractIdFromSlug(slug);

  if (!movieId) notFound();

  try {
    const [movie, similar, relatedBlogPosts] = await Promise.all([
      getMovieDetails(movieId),
      getSimilarMovies(movieId).catch(() => []),
      getBlogPostsForMovie(movieId)
    ]);

    if (!movie) notFound();

    const year = movie.release_date ? new Date(movie.release_date).getFullYear() : "";
    const trailer = movie.videos?.results?.find((v: any) => v.type === "Trailer" && v.site === "YouTube");

    const movieJsonLd = {
      "@context": "https://schema.org",
      "@type": "Movie",
      name: movie.title,
      image: movie.poster_path || undefined,
      datePublished: movie.release_date || undefined,
      description: movie.overview,
      genre: movie.genres?.map((g: any) => g.name),
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: movie.vote_average.toFixed(1),
        bestRating: "10",
        ratingCount: movie.vote_count || 1000,
      },
      actor: movie.credits?.cast?.slice(0, 10).map((c: any) => ({ "@type": "Person", name: c.name })),
      ...(trailer ? { trailer: { "@type": "VideoObject", name: `${movie.title} Trailer`, description: `Official trailer for ${movie.title}. ${movie.overview?.slice(0, 150) || ""}`, embedUrl: `https://www.youtube.com/embed/${trailer.key}`, thumbnailUrl: `https://img.youtube.com/vi/${trailer.key}/hqdefault.jpg`, uploadDate: movie.release_date || new Date().toISOString().split("T")[0], contentUrl: `https://www.youtube.com/watch?v=${trailer.key}` } } : {}),
      subtitleLanguage: ["en", "es", "fr", "de", "it", "pt", "ru", "ja", "ko", "zh", "ar", "hi", "tr", "pl", "nl", "sv"],
    };

    const breadcrumbJsonLd = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://cinemahub.space/" },
        { "@type": "ListItem", position: 2, name: "Movies", item: "https://cinemahub.space/movies" },
        { "@type": "ListItem", position: 3, name: movie.title, item: `https://cinemahub.space/movie/${slugify(movie.title, movieId)}` },
      ],
    };

    return (
      <div className="min-h-screen bg-background">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify([movieJsonLd, breadcrumbJsonLd]) }}
        />

        <div className="relative w-full h-[50vh] md:h-[60vh]">
          <img src={movie.backdrop_path || "/placeholder.svg"} alt={movie.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent" />
        </div>

        <main className="container mx-auto px-4 -mt-32 relative z-10 pb-8">
          <Breadcrumbs items={[{ label: "Movies", href: "/movies" }, { label: movie.title }]} />

          <div className="flex flex-col md:flex-row gap-8">
            <div className="shrink-0 w-full md:w-[300px]">
              <img src={movie.poster_path || "/placeholder.svg"} alt={movie.title} className="w-full rounded-xl shadow-2xl shadow-primary/10" />
            </div>

            <div className="flex-1 space-y-5">
              <h1 className="text-3xl md:text-4xl font-bold text-foreground">{movie.title}</h1>

              {/* Rating Block */}
              <div className="flex flex-wrap items-stretch gap-3">
                <div className="bg-card rounded-xl px-4 py-3 ring-1 ring-border/30 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                    <span className="text-xl font-bold text-foreground">{movie.vote_average.toFixed(1)}</span>
                    <span className="text-sm text-muted-foreground">/ 10</span>
                  </div>
                  <p className="text-xs text-muted-foreground">TMDB Rating</p>
                </div>

                <div className="bg-card rounded-xl px-4 py-3 ring-1 ring-border/30 flex flex-col justify-center">
                  <div className="flex items-center gap-1.5">
                    <ThumbsUp className="h-4 w-4 text-primary" />
                    <span className="text-sm font-semibold text-foreground">{(movie.vote_count ?? 0).toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Votes</p>
                </div>

                {movie.imdb_id && (
                  <a
                    href={`https://www.imdb.com/title/${movie.imdb_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-card rounded-xl px-4 py-3 ring-1 ring-border/30 hover:ring-yellow-500/50 hover:bg-yellow-500/5 transition-all flex flex-col justify-center group"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-yellow-400">IMDb</span>
                      <ExternalLink className="h-3 w-3 text-muted-foreground group-hover:text-yellow-400 transition-colors" />
                    </div>
                    <p className="text-xs text-muted-foreground group-hover:text-yellow-400/70 transition-colors">View on IMDb →</p>
                  </a>
                )}

                {year && (
                  <div className="bg-card rounded-xl px-4 py-3 ring-1 ring-border/30 flex flex-col justify-center">
                    <div className="flex items-center gap-1 text-foreground">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-semibold">{year}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Release Year</p>
                  </div>
                )}

                {movie.runtime && (
                  <div className="bg-card rounded-xl px-4 py-3 ring-1 ring-border/30 flex flex-col justify-center">
                    <div className="flex items-center gap-1 text-foreground">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-semibold">{movie.runtime} min</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Runtime</p>
                  </div>
                )}
              </div>

              {movie.genres && movie.genres.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {movie.genres.map((g: any) => (
                    <Badge key={g.id} variant="secondary" className="bg-muted/60 border-border/50">{g.name}</Badge>
                  ))}
                </div>
              )}

              <div>
                <h2 className="text-lg font-semibold text-foreground mb-2">Overview</h2>
                <p className="text-muted-foreground leading-relaxed">{movie.overview}</p>
              </div>

              {/* Where to Watch */}
              {movie.watchProviders && <WatchProviders data={movie.watchProviders} />}

              {/* Subtitles (Elevated) */}
              {movie.imdb_id && <SubtitlesSection imdbId={movie.imdb_id} />}
              
              {/* Internal link to subtitles page */}
              <Link href="/subtitles" className="block mt-4 mb-8">
                <div className="bg-card/60 backdrop-blur-sm rounded-xl ring-1 ring-border/20 hover:ring-primary/30 p-4 flex items-center gap-3 transition-all duration-300 group">
                  <span className="text-xl">🌐</span>
                  <p className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                    Looking for subtitles in another language? <span className="text-primary font-medium">Browse all subtitles in 50+ Languages →</span>
                  </p>
                </div>
              </Link>

              {/* Related Blog Posts (Elevated) */}
              {relatedBlogPosts.length > 0 && (
                <div className="mt-8 mb-8">
                  <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
                    <Library className="h-5 w-5 text-primary" /> Featured News & Reviews
                  </h2>
                  <div className="grid gap-6 md:grid-cols-2">
                    {relatedBlogPosts.map(post => (
                      <Link
                        key={post.slug}
                        href={`/blog/${post.slug}`}
                        className="group flex flex-col bg-card rounded-2xl overflow-hidden ring-1 ring-border/20 hover:ring-primary/40 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300"
                      >
                        <div className="relative h-32 w-full bg-muted overflow-hidden shrink-0">
                          {post.imageUrl ? (
                            <img
                              src={post.imageUrl}
                              alt={post.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              loading="lazy"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">No Image</div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-card/80 to-transparent" />
                          <span className="absolute bottom-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/90 text-primary-foreground">
                            {post.category}
                          </span>
                        </div>
                        <div className="p-4 flex flex-col flex-1">
                          <h3 className="font-bold text-foreground group-hover:text-primary transition-colors text-sm line-clamp-2 mb-2">
                            {post.title}
                          </h3>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Collection */}
              {movie.belongs_to_collection && (
                <div>
                  <h2 className="text-lg font-semibold text-foreground mb-2 flex items-center gap-2">
                    <Library className="h-4 w-4 text-primary" /> Part of Collection
                  </h2>
                  <Link
                    href={`/collection/${movie.belongs_to_collection.id}`}
                    className="inline-flex items-center gap-3 bg-card rounded-xl px-4 py-3 ring-1 ring-border/30 hover:ring-primary/50 transition-all"
                  >
                    {movie.belongs_to_collection.poster_path && (
                      <img
                        src={movie.belongs_to_collection.poster_path}
                        alt={movie.belongs_to_collection.name}
                        className="h-16 w-11 rounded-lg object-cover"
                      />
                    )}
                    <div>
                      <p className="text-sm font-medium text-foreground">{movie.belongs_to_collection.name}</p>
                      <p className="text-xs text-primary">View full collection →</p>
                    </div>
                  </Link>
                </div>
              )}

              {/* Keywords */}
              {movie.keywords && movie.keywords.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-foreground mb-2 flex items-center gap-2">
                    <Tag className="h-4 w-4 text-primary" /> Keywords
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {movie.keywords.map((kw: any) => (
                      <Badge key={kw.id} variant="outline" className="text-xs bg-muted/30">
                        {kw.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {trailer && (
                <div>
                  <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Play className="h-4 w-4 text-primary fill-primary" /> Trailer
                  </h2>
                  <div className="aspect-video rounded-xl overflow-hidden bg-card max-w-2xl ring-1 ring-border/50">
                    <iframe
                      src={`https://www.youtube.com/embed/${trailer.key}`}
                      title={trailer.name}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    />
                  </div>
                </div>
              )}

              {/* Cast */}
              {movie.credits?.cast && movie.credits.cast.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-foreground mb-3">Cast</h2>
                  <div className="flex flex-wrap gap-3">
                    {movie.credits.cast.map((member: any) => (
                      <Link
                        key={member.id}
                        href={`/person/${slugify(member.name, member.id)}`}
                        className="flex items-center gap-3 bg-card rounded-xl px-4 py-3 ring-1 ring-border/30 hover:ring-primary/50 hover:bg-primary/5 transition-all group"
                      >
                        <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center overflow-hidden">
                          {member.profile_path ? (
                            <img src={member.profile_path} alt={member.name} className="w-full h-full object-cover" loading="lazy" />
                          ) : (
                            <User className="h-5 w-5 text-muted-foreground" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">{member.name}</p>
                          <p className="text-xs text-muted-foreground">{member.character}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Images Gallery */}
          {movie.images && movie.images.length > 0 && (
            <div className="mt-12">
              <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-primary" /> Images
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {movie.images.map((img: any, idx: number) => (
                  <a
                    key={idx}
                    href={imageUrl(img.file_path, "original")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl overflow-hidden bg-card ring-1 ring-border/30 hover:ring-primary/50 transition-all group"
                  >
                    <img
                      src={imageUrl(img.file_path, "w780")}
                      alt={`${movie.title} image ${idx + 1}`}
                      className="w-full h-full object-cover aspect-video transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Reviews */}
          {movie.reviews && movie.reviews.length > 0 && (
            <ReviewSection reviews={movie.reviews} />
          )}

          {similar.length > 0 && (
            <div className="mt-12">
              <MovieRow title="Recommended Movies" movies={similar} />
            </div>
          )}
        </main>
      </div>
    );
  } catch (error) {
    console.error(`[Movie Details Error] Failed to fetch movie ${movieId}:`, error);
    notFound();
  }
}
