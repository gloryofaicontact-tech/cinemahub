import { Metadata } from "next";
import Link from "next/link";
import { Subtitles } from "lucide-react";

import HeroSection from "@/components/HeroSection";
import MovieRow from "@/components/MovieRow";
import SEOContentBlock from "@/components/SEOContentBlock";
import { getTrending, getPopular, getTopRated, getTrendingTV, getPopularTV } from "@/lib/tmdb";
import { getPosts } from "@/lib/blog";

export const revalidate = 86400; // ISR cache for 24 hours for the homepage

export const metadata: Metadata = {
  title: "CinemaHub – Discover Movies, Trailers, Ratings & Subtitles",
  description: "Discover trending movies, watch trailers, download subtitles in 50+ languages, and browse detailed movie and TV show information.",
  alternates: {
    canonical: "/",
    languages: {
      "en-US": "/",
      "es-ES": "/languages/spanish",
      "fr-FR": "/languages/french",
      "de-DE": "/languages/german",
      "ko-KR": "/languages/korean",
      "ja-JP": "/languages/japanese",
      "hi-IN": "/languages/hindi",
      "x-default": "/",
    },
  },
};

const homepageJsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "CinemaHub",
    url: "https://cinemahub.space",
    description: "Discover trending movies, watch trailers, download subtitles in 50+ languages, and browse detailed movie and TV show information.",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: "https://cinemahub.space/search?q={search_term_string}",
      },
      "query-input": "required name=search_term_string",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "CinemaHub",
    url: "https://cinemahub.space",
    logo: "https://cinemahub.space/og-image.png",
    sameAs: [],
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "What is CinemaHub?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "CinemaHub is a free movie discovery platform where you can explore trending movies, watch trailers, read reviews, and browse detailed information about thousands of movies and TV shows.",
        },
      },
      {
        "@type": "Question",
        name: "Can I download subtitles on CinemaHub?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes, CinemaHub lets you search and download subtitles in over 50 languages for movies and TV shows, including SRT format subtitles.",
        },
      },
      {
        "@type": "Question",
        name: "Is CinemaHub free to use?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes, CinemaHub is completely free to use. You can browse movies, watch trailers, read reviews, and download subtitles without any subscription or payment.",
        },
      },
      {
        "@type": "Question",
        name: "How do I find movies by genre on CinemaHub?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Navigate to the Genres page where you can filter movies by Action, Comedy, Drama, Horror, Sci-Fi, Thriller, Romance, and many more categories.",
        },
      },
      {
        "@type": "Question",
        name: "Can I browse movies by language?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes, CinemaHub supports browsing movies in 12+ languages including English, Korean, Japanese, Hindi, Spanish, French, German, Chinese, and more.",
        },
      },
    ],
  },
];


export default async function HomePage() {
  const [trending, popular, topRated, trendingTV, popularTV, posts] = await Promise.all([
    getTrending(),
    getPopular(),
    getTopRated(),
    getTrendingTV(),
    getPopularTV(),
    getPosts()
  ]).catch(() => [[], [], [], [], [], []]);

  return (
    <div className="min-h-screen bg-background relative overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homepageJsonLd) }}
      />
      {trending.length > 0 && <HeroSection movies={trending} />}
      <main className="container mx-auto px-4 md:px-6 lg:px-8 space-y-12 py-10 md:py-16">
        

        {/* Latest Reviews (Elevated) */}
        <div className="w-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-foreground flex items-center gap-3">
              <span className="text-2xl md:text-3xl">📝</span> Latest News & Reviews
            </h2>
            <Link href="/blog" className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors bg-primary/10 px-5 py-2.5 rounded-full hover:bg-primary/20 w-max">
              View all articles
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-8">
            {posts.slice(0, 3).map((post: any) => (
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

        {/* TMDB Data Rows (Demoted) */}
        <div className="pt-8 border-t border-border/30">
          <MovieRow title="🔥 Trending Movies" movies={trending} viewAllHref="/movies/trending" />
        </div>
        <MovieRow title="🎬 Popular Movies" movies={popular} viewAllHref="/movies/popular" />
        <MovieRow title="⭐ Top Rated Movies" movies={topRated} viewAllHref="/movies/top-rated" />
        <MovieRow title="🔥 Trending TV Shows" movies={trendingTV} viewAllHref="/tv-shows/trending" linkPrefix="/tv" />
        <MovieRow title="🎬 Popular TV Shows" movies={popularTV} viewAllHref="/tv-shows/popular" linkPrefix="/tv" />

      </main>

      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <span className="inline-block text-xs font-semibold tracking-widest uppercase text-primary mb-2">Got Questions?</span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground">Frequently Asked Questions</h2>
        </div>
        <div className="max-w-3xl mx-auto space-y-4">
          {[
            { q: "What is CinemaHub?", a: "CinemaHub is a free movie discovery platform where you can explore trending movies, watch trailers, read reviews, and browse detailed information about thousands of movies and TV shows." },
            { q: "Can I download subtitles on CinemaHub?", a: "Yes, CinemaHub lets you search and download subtitles in over 50 languages for movies and TV shows, including SRT format subtitles." },
            { q: "Is CinemaHub free to use?", a: "Yes, CinemaHub is completely free. Browse movies, watch trailers, read reviews, and download subtitles without any subscription or payment." },
            { q: "How do I find movies by genre?", a: "Navigate to the Genres page where you can filter movies by Action, Comedy, Drama, Horror, Sci-Fi, Thriller, Romance, and many more categories." },
            { q: "Can I browse movies by language?", a: "Yes, CinemaHub supports browsing movies in 12+ languages including English, Korean, Japanese, Hindi, Spanish, French, German, Chinese, and more." },
          ].map((item, i) => (
            <details key={i} className="group bg-card/60 backdrop-blur-sm rounded-xl ring-1 ring-border/20 hover:ring-primary/30 transition-all duration-300">
              <summary className="flex items-center justify-between cursor-pointer p-5 text-foreground font-medium select-none list-none text-base text-left">
                <span>{item.q}</span>
                <span className="ml-4 shrink-0 text-primary transition-transform duration-300 group-open:rotate-45 text-xl leading-none">+</span>
              </summary>
              <div className="px-5 pb-5 -mt-1 text-left">
                <p className="text-sm text-muted-foreground leading-relaxed">{item.a}</p>
              </div>
            </details>
          ))}
        </div>
      </section>

      <SEOContentBlock
        title="Your Ultimate Movie Discovery Platform"
        paragraphs={[
          "CinemaHub is the go-to destination for movie enthusiasts looking to discover new films, explore trending movies, and find detailed information about their favorite movies and TV shows. Whether you're searching for the latest blockbusters, hidden indie gems, or classic films, CinemaHub has you covered.",
          "Browse movies by genre, language, or popularity. Watch trailers, read community reviews, check ratings, and download subtitles in over 50 languages. From action-packed thrillers to heartwarming dramas, our comprehensive database helps you find exactly what you want to watch next.",
          "Explore top-rated movies, upcoming releases, and trending TV shows all in one place. CinemaHub provides cast information, crew details, watch providers, and similar recommendations to enhance your movie-watching experience.",
          "Finding the perfect movie has never been easier. Our advanced recommendation engine analyzes trending global data to present you with curated lists of the most popular and highly-rated cinema available today. Whether you want to watch high-definition trailers or read deep-dive editorial blog posts, CinemaHub is your central hub for entertainment.",
          "We also pride ourselves on offering an extensive subtitle database. Stop struggling to find the right SRT files for your favorite international films. CinemaHub allows you to instantly download perfectly synced subtitles in Spanish, French, Korean, Japanese, Hindi, and dozens of other languages completely free of charge.",
          "Join thousands of other cinephiles who use our platform daily. Our dynamic genre filtering makes it incredibly simple to switch from terrifying horror movies to family-friendly animated features in a single click. Keep track of release dates, discover where to stream your favorite shows, and stay up to date with the fast-moving world of global cinema."
        ]}
      />

    </div>
  );
}

