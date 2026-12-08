import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star, Clock, Calendar, ArrowLeft, Play, User, Image as ImageIcon, Tag, ExternalLink, ThumbsUp, Library } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import MovieRow from "@/components/MovieRow";
import WatchProviders from "@/components/WatchProviders";
import ReviewSection from "@/components/ReviewSection";
import SubtitlesSection from "@/components/SubtitlesSection";
import Breadcrumbs from "@/components/Breadcrumbs";
import { getBlogPostsForMovie } from "@/lib/blog";

import { slugify, extractIdFromSlug } from "@/lib/slugs";
import { getTVDetails, getSimilarTV, imageUrl, getPopularTV } from "@/lib/tmdb";

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ slug: string }>;
}



export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const showId = extractIdFromSlug(slug);
  
  if (!showId) return {};

  try {
    const show = await getTVDetails(showId);
    const year = show.release_date ? new Date(show.release_date).getFullYear() : "";

    return {
      title: `${show.title}${year ? ` (${year})` : ""} – Download Subtitles, Watch Trailer & Cast | CinemaHub`,
      description: `Download ${show.title} subtitles in 50+ languages (SRT). Watch trailer, browse cast, read reviews, and explore ratings on CinemaHub.`,
      openGraph: {
        images: show.backdrop_path || show.poster_path ? [show.backdrop_path || show.poster_path!] : [],
        type: "video.tv_show",
      },
      alternates: {
        canonical: `/tv/${slugify(show.title, showId)}`,
      },
    };
  } catch (error) {
    return { title: 'TV Show Not Found | CinemaHub' };
  }
}

export default async function TVDetailsPage({ params }: PageProps) {
  const { slug } = await params;
  const showId = extractIdFromSlug(slug);

  if (!showId) notFound();

  try {
    const [show, similar, relatedBlogPosts] = await Promise.all([
      getTVDetails(showId),
      getSimilarTV(showId).catch(() => []),
      getBlogPostsForMovie(showId)
    ]);

    if (!show) notFound();

    const year = show.release_date ? new Date(show.release_date).getFullYear() : "";
    const trailer = show.videos?.results?.find((v: any) => v.type === "Trailer" && v.site === "YouTube");

    const tvJsonLd = {
      "@context": "https://schema.org",
      "@type": "TVSeries",
      name: show.title,
      image: show.poster_path || undefined,
      datePublished: show.release_date || undefined,
      description: show.overview,
      genre: show.genres?.map((g: any) => g.name),
      aggregateRating: show.vote_average > 0 ? {
        "@type": "AggregateRating",
        ratingValue: show.vote_average.toFixed(1),
        bestRating: "10",
        ratingCount: show.vote_count || 1000,
      } : undefined,
      actor: show.credits?.cast?.slice(0, 10).map((c: any) => ({
        "@type": "Person",
        name: c.name,
      })),
      ...(trailer ? { trailer: { "@type": "VideoObject", name: `${show.title} Trailer`, description: `Official trailer for ${show.title}. ${show.overview?.slice(0, 150) || ""}`, embedUrl: `https://www.youtube.com/embed/${trailer.key}`, thumbnailUrl: `https://img.youtube.com/vi/${trailer.key}/hqdefault.jpg`, uploadDate: show.release_date || new Date().toISOString().split("T")[0], contentUrl: `https://www.youtube.com/watch?v=${trailer.key}` } } : {}),
      subtitleLanguage: ["en", "es", "fr", "de", "it", "pt", "ru", "ja", "ko", "zh", "ar", "hi", "tr", "pl", "nl", "sv"],
    };

    const breadcrumbJsonLd = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://cinemahub.space/" },
        { "@type": "ListItem", position: 2, name: "TV Shows", item: "https://cinemahub.space/tv-shows" },
        { "@type": "ListItem", position: 3, name: show.title, item: `https://cinemahub.space/tv/${slugify(show.title, showId)}` },
      ],
    };

    return (
      <div className="min-h-screen bg-background">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify([tvJsonLd, breadcrumbJsonLd]) }}
        />

        {/* Backdrop */}
        <div className="relative w-full h-[50vh] md:h-[60vh]">
          <img
            src={show.backdrop_path || show.poster_path || "/placeholder.svg"}
            alt={show.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/80 to-transparent" />
        </div>

        <div className="container mx-auto px-4 -mt-48 relative z-10">
          <div className="flex flex-col md:flex-row gap-8">
            <div className="flex-shrink-0 w-[200px] md:w-[250px]">
              <img
                src={show.poster_path || "/placeholder.svg"}
                alt={show.title}
                className="rounded-xl shadow-2xl w-full"
              />
            </div>

            <div className="flex-1 space-y-4">
              <Breadcrumbs items={[{ label: "TV Shows", href: "/tv-shows" }, { label: show.title }]} />

              <h1 className="text-3xl md:text-4xl font-bold text-foreground">
                {show.title} {year && <span className="text-muted-foreground font-normal">({year})</span>}
              </h1>

              <div className="flex flex-wrap items-stretch gap-3">
                <div className="bg-card rounded-xl px-4 py-3 ring-1 ring-border/30 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                    <span className="text-xl font-bold text-foreground">{show.vote_average.toFixed(1)}</span>
                    <span className="text-sm text-muted-foreground">/ 10</span>
                  </div>
                  <p className="text-xs text-muted-foreground">TMDB Rating</p>
                </div>

                <div className="bg-card rounded-xl px-4 py-3 ring-1 ring-border/30 flex flex-col justify-center">
                  <div className="flex items-center gap-1.5">
                    <ThumbsUp className="h-4 w-4 text-primary" />
                    <span className="text-sm font-semibold text-foreground">{(show.vote_count ?? 0).toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Votes</p>
                </div>

                {show.imdb_id && (
                  <a
                    href={`https://www.imdb.com/title/${show.imdb_id}`}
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

                {show.runtime ? (
                  <div className="bg-card rounded-xl px-4 py-3 ring-1 ring-border/30 flex flex-col justify-center">
                    <div className="flex items-center gap-1 text-foreground">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-semibold">{show.runtime} min</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Episode</p>
                  </div>
                ) : null}

                {show.release_date && (
                  <div className="bg-card rounded-xl px-4 py-3 ring-1 ring-border/30 flex flex-col justify-center">
                    <div className="flex items-center gap-1 text-foreground">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-semibold">{new Date(show.release_date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">First Aired</p>
                  </div>
                )}
              </div>

              {show.genres && (
                <div className="flex gap-2 flex-wrap">
                  {show.genres.map((g: any) => (
                    <Badge key={g.id} variant="secondary">{g.name}</Badge>
                  ))}
                </div>
              )}

              <p className="text-muted-foreground leading-relaxed max-w-2xl">{show.overview}</p>

              {/* Where to Watch */}
              {show.watchProviders && <WatchProviders data={show.watchProviders} />}

              {/* Subtitles (Elevated) */}
              {show.imdb_id && <SubtitlesSection imdbId={show.imdb_id} />}
              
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

              {/* Keywords */}
              {show.keywords && show.keywords.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-foreground mb-2 flex items-center gap-2">
                    <Tag className="h-4 w-4 text-primary" /> Keywords
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {show.keywords.map((kw: any) => (
                      <Badge key={kw.id} variant="outline" className="text-xs bg-muted/30">
                        {kw.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {trailer && (
                <a href={`https://www.youtube.com/watch?v=${trailer.key}`} target="_blank" rel="noopener noreferrer">
                  <Button className="gap-2">
                    <Play className="h-4 w-4" /> Watch Trailer
                  </Button>
                </a>
              )}
            </div>
          </div>

          {/* Cast */}
          {show.credits?.cast && show.credits.cast.length > 0 && (
            <div className="mt-12">
              <h2 className="text-2xl font-bold text-foreground mb-4">Cast</h2>
              <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
                {show.credits.cast.map((member: any) => (
                  <Link
                    key={member.id}
                    href={`/person/${slugify(member.name, member.id)}`}
                    className="flex-shrink-0 w-[120px] text-center space-y-2 group"
                  >
                    {member.profile_path ? (
                      <img src={member.profile_path} alt={member.name} className="w-20 h-20 rounded-full mx-auto object-cover ring-2 ring-transparent group-hover:ring-primary/50 transition-all" loading="lazy" />
                    ) : (
                      <div className="w-20 h-20 rounded-full mx-auto bg-muted flex items-center justify-center ring-2 ring-transparent group-hover:ring-primary/50 transition-all">
                        <User className="h-8 w-8 text-muted-foreground" />
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors line-clamp-1">{member.name}</p>
                      <p className="text-xs text-muted-foreground line-clamp-1">{member.character}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Images Gallery */}
          {show.images && show.images.length > 0 && (
            <div className="mt-12">
              <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-primary" /> Images
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {show.images.map((img: any, idx: number) => (
                  <a
                    key={idx}
                    href={imageUrl(img.file_path, "original")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl overflow-hidden bg-card ring-1 ring-border/30 hover:ring-primary/50 transition-all group"
                  >
                    <img
                      src={imageUrl(img.file_path, "w780")}
                      alt={`${show.title} image ${idx + 1}`}
                      className="w-full h-full object-cover aspect-video transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Reviews */}
          {show.reviews && show.reviews.length > 0 && (
            <ReviewSection reviews={show.reviews} />
          )}

          {/* Seasons */}
          {show.seasons && show.seasons.length > 0 && (
            <div className="mt-12">
              <h2 className="text-2xl font-bold text-foreground mb-4">
                Seasons {show.number_of_seasons && <span className="text-muted-foreground font-normal text-lg">({show.number_of_seasons})</span>}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {show.seasons.map((season: any) => (
                  <Link
                    key={season.id}
                    href={`/tv/${slugify(show.title, showId)}/season/${season.season_number}`}
                    className="group bg-card rounded-xl ring-1 ring-border/30 hover:ring-primary/50 overflow-hidden transition-all"
                  >
                    <div className="aspect-[2/3] overflow-hidden bg-muted">
                      <img
                        src={season.poster_path || "/placeholder.svg"}
                        alt={season.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-3 space-y-1">
                      <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                        {season.name}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {season.episode_count} Episodes
                        {season.air_date && ` • ${new Date(season.air_date).getFullYear()}`}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {similar.length > 0 && (
            <div className="mt-12 pb-8">
              <MovieRow title="Similar TV Shows" movies={similar} linkPrefix="/tv" />
            </div>
          )}
        </div>
      </div>
    );
  } catch (error) {
    notFound();
  }
}
