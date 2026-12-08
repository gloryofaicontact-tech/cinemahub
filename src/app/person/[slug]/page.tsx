import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, MapPin, ExternalLink, Image as ImageIcon, User } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import MovieRow from "@/components/MovieRow";
import ExpandableBio from "@/components/ExpandableBio";

import { slugify, extractIdFromSlug } from "@/lib/slugs";
import { getPersonDetails, imageUrl } from "@/lib/tmdb";

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const personId = extractIdFromSlug(slug);
  
  if (!personId) return {};

  try {
    const person = await getPersonDetails(personId);
    return {
      title: `${person.name} – Actor Profile, Movies & Photos | CinemaHub`,
      description: `Discover ${person.name}'s biography, filmography, photos and more on CinemaHub.`,
      openGraph: {
        images: person.profile_path ? [person.profile_path] : [],
        type: "profile",
      },
      alternates: {
        canonical: `/person/${slugify(person.name, personId)}`,
      },
    };
  } catch (error) {
    return { title: 'Person Not Found | CinemaHub' };
  }
}

export default async function PersonDetailsPage({ params }: PageProps) {
  const { slug } = await params;
  const personId = extractIdFromSlug(slug);

  if (!personId) notFound();

  try {
    const person = await getPersonDetails(personId);
    if (!person) notFound();

    const age = person.birthday
      ? Math.floor((Date.now() - new Date(person.birthday).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
      : null;

    const personJsonLd = {
      "@context": "https://schema.org",
      "@type": "Person",
      name: person.name,
      image: person.profile_path || undefined,
      birthDate: person.birthday || undefined,
      deathDate: person.deathday || undefined,
      birthPlace: person.place_of_birth || undefined,
      description: person.biography?.slice(0, 300) || undefined,
      jobTitle: person.known_for_department || undefined,
      sameAs: [
        person.imdb_id ? `https://www.imdb.com/name/${person.imdb_id}` : undefined,
        `https://en.wikipedia.org/wiki/${encodeURIComponent(person.name.replace(/ /g, "_"))}`,
      ].filter(Boolean),
    };

    const breadcrumbJsonLd = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://cinemahub.space/" },
        { "@type": "ListItem", position: 2, name: "People", item: "https://cinemahub.space/people" },
        { "@type": "ListItem", position: 3, name: person.name, item: `https://cinemahub.space/person/${slugify(person.name, personId)}` },
      ],
    };

    return (
      <div className="min-h-screen bg-background">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify([personJsonLd, breadcrumbJsonLd]) }}
        />

        <div className="pt-24 pb-8 container mx-auto px-4">
          <Link href="/people" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors group">
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" /> Back to People
          </Link>

          <div className="flex flex-col md:flex-row gap-8">
            {/* Profile Image */}
            <div className="shrink-0 w-full md:w-[280px]">
              {person.profile_path ? (
                <img
                  src={person.profile_path}
                  alt={person.name}
                  className="w-full rounded-xl shadow-2xl shadow-primary/10"
                />
              ) : (
                <div className="w-full aspect-[2/3] rounded-xl bg-muted flex items-center justify-center">
                  <User className="h-20 w-20 text-muted-foreground" />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 space-y-5">
              <h1 className="text-3xl md:text-4xl font-bold text-foreground">{person.name}</h1>

              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">{person.known_for_department}</Badge>
                {person.birthday && (
                  <Badge variant="outline" className="gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(person.birthday).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                    {age !== null && !person.deathday && ` (${age} years)`}
                  </Badge>
                )}
                {person.deathday && (
                  <Badge variant="outline" className="gap-1 text-muted-foreground">
                    † {new Date(person.deathday).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                  </Badge>
                )}
                {person.place_of_birth && (
                  <Badge variant="outline" className="gap-1">
                    <MapPin className="h-3 w-3" />
                    {person.place_of_birth}
                  </Badge>
                )}
              </div>

              {/* External Links */}
              <div className="flex flex-wrap gap-3">
                {person.imdb_id && (
                  <a
                    href={`https://www.imdb.com/name/${person.imdb_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-card rounded-xl px-4 py-3 ring-1 ring-border/30 hover:ring-yellow-500/50 hover:bg-yellow-500/5 transition-all flex items-center gap-2 group"
                  >
                    <span className="text-sm font-bold text-yellow-400">IMDb</span>
                    <ExternalLink className="h-3 w-3 text-muted-foreground group-hover:text-yellow-400 transition-colors" />
                  </a>
                )}
                <a
                  href={`https://en.wikipedia.org/wiki/${encodeURIComponent(person.name.replace(/ /g, "_"))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-card rounded-xl px-4 py-3 ring-1 ring-border/30 hover:ring-primary/50 hover:bg-primary/5 transition-all flex items-center gap-2 group"
                >
                  <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">Wikipedia</span>
                  <ExternalLink className="h-3 w-3 text-muted-foreground group-hover:text-primary transition-colors" />
                </a>
              </div>

              {/* Biography */}
              {person.biography && <ExpandableBio text={person.biography} />}

              {/* Also Known As */}
              {person.also_known_as && person.also_known_as.length > 0 && (
                <div>
                  <h2 className="text-sm font-semibold text-muted-foreground mb-1">Also Known As</h2>
                  <p className="text-sm text-muted-foreground">{person.also_known_as.slice(0, 5).join(", ")}</p>
                </div>
              )}
            </div>
          </div>

          {/* Photo Gallery */}
          {person.images && person.images.length > 0 && (
            <div className="mt-12">
              <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-primary" /> Photos
              </h2>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
                {person.images.map((img: any, idx: number) => (
                  <a
                    key={idx}
                    href={imageUrl(img.file_path, "original")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl overflow-hidden bg-card ring-1 ring-border/30 hover:ring-primary/50 transition-all group"
                  >
                    <img
                      src={imageUrl(img.file_path, "w185")}
                      alt={`${person.name} photo ${idx + 1}`}
                      className="w-full aspect-[2/3] object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Movie Credits */}
          {person.movie_credits && person.movie_credits.length > 0 && (
            <div className="mt-12">
              <MovieRow title={`${person.name}'s Movies`} movies={person.movie_credits} />
            </div>
          )}

          {/* TV Credits */}
          {person.tv_credits && person.tv_credits.length > 0 && (
            <div className="mt-12">
              <MovieRow title={`${person.name}'s TV Shows`} movies={person.tv_credits} linkPrefix="/tv" />
            </div>
          )}
        </div>
      </div>
    );
  } catch (error) {
    notFound();
  }
}
