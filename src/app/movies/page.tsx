import { Metadata } from "next";

import HeroSection from "@/components/HeroSection";
import MovieRow from "@/components/MovieRow";
import SEOContentBlock from "@/components/SEOContentBlock";
import Breadcrumbs from "@/components/Breadcrumbs";
import CategoryPageWrapper from "@/components/CategoryPageWrapper";
import { getPopular, getTopRated, getUpcoming, getTrending } from "@/lib/tmdb";
import { getPosts } from "@/lib/blog";
import Link from "next/link";

export const revalidate = 86400; // ISR cache for 24 hours

export const metadata: Metadata = {
  title: "Movies – Popular, Top Rated & Upcoming Films | CinemaHub",
  description: "Browse popular, top rated, upcoming, and trending movies on CinemaHub. Watch trailers, check ratings, read reviews, and download subtitles in 50+ languages.",
  alternates: {
    canonical: "/movies",
  },
};

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Movies – CinemaHub",
    description: "Browse popular, top rated, upcoming, and trending movies on CinemaHub.",
    url: "https://cinemahub.space/movies",
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://cinemahub.space/" },
      { "@type": "ListItem", position: 2, name: "Movies", item: "https://cinemahub.space/movies" },
    ],
  },
];

export default async function MoviesPage() {
  const [trending, popular, topRated, upcoming, posts] = await Promise.all([
    getTrending(),
    getPopular(),
    getTopRated(),
    getUpcoming(),
    getPosts(),
  ]).catch(() => [[], [], [], [], []]);

  const heroMovie = trending[0];

  return (
    <div className="min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      <h1 className="sr-only">Movies</h1>
      {heroMovie && <HeroSection movie={heroMovie} asH1={false} />}
      
      <main className="container mx-auto px-0 md:px-4 space-y-10 py-8 text-left">
        <div className="px-4 md:px-0 mb-4">
          <Breadcrumbs items={[{ label: "Movies" }]} />
        </div>
        
        <CategoryPageWrapper type="movie">
          <MovieRow title="🔥 Trending Movies" movies={trending} viewAllHref="/movies/trending" />
          <MovieRow title="🎬 Popular Movies" movies={popular} viewAllHref="/movies/popular" />
          <MovieRow title="⭐ Top Rated Movies" movies={topRated} viewAllHref="/movies/top-rated" />
          <MovieRow title="🎞️ Upcoming Movies" movies={upcoming} viewAllHref="/movies/upcoming" />

          <div className="w-full pt-12">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-foreground flex items-center gap-3">
                <span className="text-2xl md:text-3xl">📰</span> Latest Movie News & Reviews
              </h2>
              <Link href="/blog" className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors bg-primary/10 px-5 py-2.5 rounded-full hover:bg-primary/20 w-max">
                View all articles
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-8">
              {posts?.slice(0, 3).map((post: any) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="group flex flex-col bg-card rounded-2xl overflow-hidden ring-1 ring-border/20 hover:ring-primary/50 hover:shadow-2xl hover:shadow-primary/10 transition-all duration-300 transform hover:-translate-y-1"
                >
                  <div className="relative h-56 w-full bg-muted overflow-hidden shrink-0">
                    {post.imageUrl ? (
                      <img
                        src={post.imageUrl}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">No Image</div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
                    <span className="absolute top-4 right-4 text-xs font-bold px-3 py-1 rounded-full bg-background/80 text-foreground backdrop-blur-md shadow-sm border border-border/50">
                      {post.category}
                    </span>
                  </div>
                  <div className="p-5 flex flex-col flex-1 relative">
                    <div className="absolute -top-6 left-5 bg-primary text-primary-foreground text-[10px] font-bold px-2 py-1 rounded shadow-md z-10">
                      {new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                    <h3 className="font-extrabold text-foreground group-hover:text-primary transition-colors text-lg line-clamp-2 mb-3 mt-2 leading-tight">
                      {post.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-3 mt-auto leading-relaxed">
                      {post.body?.find((b: any) => b._type === 'block')?.children?.map((c: any) => c.text).join('') || ''}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </CategoryPageWrapper>
      </main>
      
      <SEOContentBlock
        title="Discover the Best Movies on CinemaHub"
        paragraphs={[
          "CinemaHub is your ultimate movie discovery platform. Browse thousands of popular, top-rated, and upcoming movies with detailed information including cast, trailers, ratings, and reviews — all powered by the TMDB database.",
          "Whether you're looking for the latest blockbusters, hidden indie gems, or classic films, CinemaHub makes it easy to find your next favorite movie. Download subtitles in over 50 languages for any film and enjoy cinema without language barriers.",
          "Explore movies by genre, language, or trending status. From action and comedy to horror and sci-fi, CinemaHub covers every genre with comprehensive movie data, high-quality posters, and embedded trailers.",
        ]}
      />
    </div>
  );
}
