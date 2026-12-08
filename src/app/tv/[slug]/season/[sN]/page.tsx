import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Star, Clock } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { extractIdFromSlug, slugify } from "@/lib/slugs";
import { getTVDetails, getTVSeasonDetails, type TVShowFull } from "@/lib/tmdb";

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ slug: string; sN: string }>;
}

const pad = (n: number) => String(n).padStart(2, "0");

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, sN } = await params;
  const showId = extractIdFromSlug(slug);
  const sNum = Number(sN);
  
  if (!showId || isNaN(sNum)) return {};

  try {
    const [show, season] = await Promise.all([
      getTVDetails(showId),
      getTVSeasonDetails(showId, sNum)
    ]);
    
    const showSlug = slugify(show.title, showId);

    return {
      title: `${show.title} – ${season.name} | CinemaHub`,
      description: `Browse all ${season.episodes.length} episodes of ${show.title} ${season.name}. Air dates, ratings, and episode guides on CinemaHub.`,
      openGraph: {
        images: season.poster_path ? [season.poster_path] : [],
        type: "website",
      },
      alternates: {
        canonical: `/tv/${showSlug}/season/${sNum}`,
      },
    };
  } catch (error) {
    return { title: 'TV Season Not Found | CinemaHub' };
  }
}

export default async function TVSeasonPage({ params }: PageProps) {
  const { slug, sN } = await params;
  const showId = extractIdFromSlug(slug);
  const sNum = Number(sN);

  if (!showId || isNaN(sNum)) notFound();

  try {
    const [show, season] = await Promise.all([
      getTVDetails(showId),
      getTVSeasonDetails(showId, sNum)
    ]);

    if (!show || !season) notFound();

    const showSlug = slugify(show.title, showId);

    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 pt-24 pb-12 space-y-8">
          {/* Breadcrumb */}
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <Link href="/tv-shows" className="hover:text-foreground transition-colors">TV Shows</Link>
            <span>/</span>
            <Link href={`/tv/${showSlug}`} className="hover:text-foreground transition-colors">{show.title}</Link>
            <span>/</span>
            <span className="text-foreground">{season.name}</span>
          </div>

          {/* Header */}
          <div className="flex flex-col sm:flex-row gap-6">
            {season.poster_path && (
              <img
                src={season.poster_path}
                alt={season.name}
                className="w-[160px] rounded-xl shadow-lg flex-shrink-0"
              />
            )}
            <div className="space-y-3">
              <h1 className="text-3xl md:text-4xl font-bold text-foreground">
                {show.title} – {season.name}
              </h1>
              {season.air_date && (
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(season.air_date).getFullYear()}</span>
                </div>
              )}
              <Badge variant="secondary">{season.episodes.length} Episodes</Badge>
              {season.overview && (
                <p className="text-muted-foreground max-w-2xl leading-relaxed">{season.overview}</p>
              )}
            </div>
          </div>

          {/* Episodes Grid */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-foreground">Episodes</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {season.episodes.map((ep: any) => (
                <Link
                  key={ep.id}
                  href={`/tv/${showSlug}/season/${sNum}/episode/${ep.episode_number}`}
                  className="group bg-card rounded-xl ring-1 ring-border/30 hover:ring-primary/50 overflow-hidden transition-all flex flex-col sm:flex-row"
                >
                  <div className="sm:w-[220px] flex-shrink-0 aspect-video sm:aspect-auto overflow-hidden bg-muted">
                    {ep.still_path ? (
                      <img
                        src={ep.still_path}
                        alt={ep.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full min-h-[120px] flex items-center justify-center text-muted-foreground text-sm">
                        No Image
                      </div>
                    )}
                  </div>
                  <div className="p-4 flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs font-mono">
                        S{pad(sNum)}E{pad(ep.episode_number)}
                      </Badge>
                      {ep.vote_average > 0 && (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          {ep.vote_average.toFixed(1)}
                        </span>
                      )}
                    </div>
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                      {ep.name}
                    </h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">{ep.overview}</p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      {ep.air_date && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(ep.air_date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                        </span>
                      )}
                      {ep.runtime ? (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {ep.runtime}m
                        </span>
                      ) : null}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    notFound();
  }
}
