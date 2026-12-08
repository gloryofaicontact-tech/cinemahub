import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star, Calendar, Clock, Play, User } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import MovieRow from "@/components/MovieRow";
import SubtitlesSection from "@/components/SubtitlesSection";

import { extractIdFromSlug, slugify } from "@/lib/slugs";
import { getTVDetails, getTVEpisodeDetails, getSimilarTV, type TVShowFull } from "@/lib/tmdb";

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ slug: string; sN: string; eN: string }>;
}

const pad = (n: number) => String(n).padStart(2, "0");

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, sN, eN } = await params;
  const showId = extractIdFromSlug(slug);
  const sNum = Number(sN);
  const eNum = Number(eN);
  
  if (!showId || isNaN(sNum) || isNaN(eNum)) return {};

  try {
    const [show, episode] = await Promise.all([
      getTVDetails(showId),
      getTVEpisodeDetails(showId, sNum, eNum)
    ]);
    
    const showSlug = slugify(show.title, showId);
    const episodeLabel = `S${pad(sNum)}E${pad(eNum)}`;

    return {
      title: `${show.title} ${episodeLabel} – ${episode.name} | CinemaHub`,
      description: `Watch ${show.title} ${episodeLabel} "${episode.name}". Episode details, cast, trailer, and subtitles on CinemaHub.`,
      openGraph: {
        images: episode.still_path || show.backdrop_path ? [episode.still_path || show.backdrop_path!] : [],
        type: "video.episode",
      },
      alternates: {
        canonical: `/tv/${showSlug}/season/${sNum}/episode/${eNum}`,
      },
    };
  } catch (error) {
    return { title: 'TV Episode Not Found | CinemaHub' };
  }
}

export default async function TVEpisodePage({ params }: PageProps) {
  const { slug, sN, eN } = await params;
  const showId = extractIdFromSlug(slug);
  const sNum = Number(sN);
  const eNum = Number(eN);

  if (!showId || isNaN(sNum) || isNaN(eNum)) notFound();

  try {
    const [show, episode, similar] = await Promise.all([
      getTVDetails(showId),
      getTVEpisodeDetails(showId, sNum, eNum),
      getSimilarTV(showId).catch(() => [])
    ]);

    if (!show || !episode) notFound();

    const showSlug = slugify(show.title, showId);
    const episodeLabel = `S${pad(sNum)}E${pad(eNum)}`;

    const trailer = episode.videos?.results?.find(
      (v: any) => v.type === "Trailer" && v.site === "YouTube"
    ) || episode.videos?.results?.find((v: any) => v.site === "YouTube");

    const allCast = [
      ...(episode.credits?.cast || []),
      ...(episode.credits?.guest_stars || []),
    ];

    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "TVEpisode",
      name: episode.name,
      episodeNumber: episode.episode_number,
      partOfSeason: {
        "@type": "TVSeason",
        seasonNumber: sNum,
        partOfSeries: {
          "@type": "TVSeries",
          name: show?.title,
        },
      },
      datePublished: episode.air_date || undefined,
      description: episode.overview,
      image: episode.still_path || undefined,
      aggregateRating: episode.vote_average > 0 ? {
        "@type": "AggregateRating",
        ratingValue: episode.vote_average.toFixed(1),
        bestRating: "10",
        ratingCount: episode.vote_count || 1,
      } : undefined,
      ...(trailer ? { video: { "@type": "VideoObject", name: `${show?.title} ${episodeLabel} Trailer`, description: `Trailer for ${show?.title} ${episodeLabel} "${episode.name}". ${episode.overview?.slice(0, 150) || ""}`, embedUrl: `https://www.youtube.com/embed/${trailer.key}`, thumbnailUrl: `https://img.youtube.com/vi/${trailer.key}/hqdefault.jpg`, uploadDate: episode.air_date || new Date().toISOString().split("T")[0], contentUrl: `https://www.youtube.com/watch?v=${trailer.key}` } } : {}),
    };

    return (
      <div className="min-h-screen bg-background">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify([jsonLd]) }}
        />

        <main className="container mx-auto px-4 pt-24 pb-12 space-y-8">
          {/* Breadcrumb */}
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <Link href="/tv-shows" className="hover:text-foreground transition-colors">TV Shows</Link>
            <span>/</span>
            <Link href={`/tv/${showSlug}`} className="hover:text-foreground transition-colors">{show.title}</Link>
            <span>/</span>
            <Link href={`/tv/${showSlug}/season/${sNum}`} className="hover:text-foreground transition-colors">Season {sNum}</Link>
            <span>/</span>
            <span className="text-foreground">{episodeLabel}</span>
          </div>

          {/* Still Image */}
          {episode.still_path && (
            <div className="max-w-4xl rounded-xl overflow-hidden ring-1 ring-border/30">
              <img
                src={episode.still_path}
                alt={`${episodeLabel} – ${episode.name}`}
                className="w-full object-cover"
              />
            </div>
          )}

          {/* Episode Info */}
          <div className="space-y-4 max-w-3xl">
            <div className="flex items-center gap-3 flex-wrap">
              <Badge className="font-mono text-sm">{episodeLabel}</Badge>
              {episode.vote_average > 0 && (
                <span className="flex items-center gap-1.5 text-sm">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-semibold text-foreground">{episode.vote_average.toFixed(1)}</span>
                  <span className="text-muted-foreground">/ 10</span>
                </span>
              )}
              {episode.air_date && (
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  {new Date(episode.air_date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                </span>
              )}
              {episode.runtime ? (
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  {episode.runtime} min
                </span>
              ) : null}
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-foreground">{episode.name}</h1>
            <p className="text-lg text-muted-foreground font-medium">
              {show?.title} – Season {sNum}
            </p>
            <p className="text-muted-foreground leading-relaxed">{episode.overview}</p>

            {trailer && (
              <a href={`https://www.youtube.com/watch?v=${trailer.key}`} target="_blank" rel="noopener noreferrer">
                <Button className="gap-2 mt-2">
                  <Play className="h-4 w-4" /> Watch Trailer
                </Button>
              </a>
            )}
          </div>

          {/* Trailer embed */}
          {trailer && (
            <div className="max-w-4xl">
              <h2 className="text-2xl font-bold text-foreground mb-4">Trailer</h2>
              <div className="aspect-video rounded-xl overflow-hidden ring-1 ring-border/30">
                <iframe
                  src={`https://www.youtube.com/embed/${trailer.key}`}
                  title={`${episodeLabel} Trailer`}
                  className="w-full h-full"
                  allowFullScreen
                  loading="lazy"
                />
              </div>
            </div>
          )}

          {/* Cast */}
          {allCast.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-4">Cast</h2>
              <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
                {allCast.map((member: any, i: number) => (
                  <Link
                    key={`${member.id}-${i}`}
                    href={`/person/${slugify(member.name, member.id)}`}
                    className="flex-shrink-0 w-[100px] text-center space-y-2 group"
                  >
                    {member.profile_path ? (
                      <img
                        src={member.profile_path}
                        alt={member.name}
                        className="w-16 h-16 rounded-full mx-auto object-cover ring-2 ring-transparent group-hover:ring-primary/50 transition-all"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full mx-auto bg-muted flex items-center justify-center ring-2 ring-transparent group-hover:ring-primary/50 transition-all">
                        <User className="h-6 w-6 text-muted-foreground" />
                      </div>
                    )}
                    <p className="text-xs font-medium text-foreground group-hover:text-primary transition-colors line-clamp-1">{member.name}</p>
                    <p className="text-[10px] text-muted-foreground line-clamp-1">{member.character}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Subtitles */}
          {show?.imdb_id && <SubtitlesSection imdbId={show.imdb_id} seasonNumber={sNum} episodeNumber={eNum} showName={show?.title} />}

          {/* Similar Shows */}
          {similar.length > 0 && (
            <div className="pt-4">
              <MovieRow title="Similar TV Shows" movies={similar} linkPrefix="/tv" />
            </div>
          )}
        </main>
      </div>
    );
  } catch (error) {
    notFound();
  }
}
