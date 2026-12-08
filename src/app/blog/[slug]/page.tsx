import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Clock, Calendar, ArrowLeft, Film, ChevronRight } from "lucide-react";
import { getPostBySlug, getPostComments } from "@/lib/blog";
import { getMovieDetails, posterUrl, backdropUrl } from "@/lib/tmdb";
import { slugify } from "@/lib/slugs";
import { PortableText } from "@portabletext/react";
import { RichTextComponents } from "@/components/RichTextComponents";
import CommentSection from "@/components/CommentSection";
import { BlogThemeWrapper } from "@/components/BlogThemeWrapper";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  
  if (!post) return {};

  return {
    title: post.seoTitle || `${post.title} - CinemaHub Blog`,
    description: post.seoDescription || post.excerpt || post.title,
    openGraph: {
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt || post.title,
      images: post.imageUrl ? [post.imageUrl] : [],
      type: 'article',
      publishedTime: post.publishedAt,
      authors: post.author?.name ? [post.author.name] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt || post.title,
      images: post.imageUrl ? [post.imageUrl] : [],
    },
    alternates: {
      canonical: `https://cinemahub.space/blog/${post.slug}`,
    }
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  
  if (!post) {
    notFound();
  }

  // Fetch TMDB data for related movies
  const relatedMovies = post.relatedMovieIds && post.relatedMovieIds.length > 0 
    ? await Promise.all(post.relatedMovieIds.map((id: number) => getMovieDetails(id).catch(() => null)))
    : [];

  const validMovies = relatedMovies.filter(Boolean);

  // Fetch comments
  const comments = post._id ? await getPostComments(post._id) : [];

  // JSON-LD Structured Data for SEO
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `https://cinemahub.space/blog/${post.slug}`
    },
    "headline": post.seoTitle || post.title,
    "description": post.seoDescription || post.excerpt || post.title,
    "image": post.imageUrl,
    "author": {
      "@type": "Person",
      "name": post.author?.name || "CinemaHub Team"
    },
    "publisher": {
      "@type": "Organization",
      "name": "CinemaHub",
      "logo": {
        "@type": "ImageObject",
        "url": "https://cinemahub.space/og-image.png"
      }
    },
    "datePublished": post.publishedAt,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      <main className="min-h-screen pb-16">
        <BlogThemeWrapper>
        
        {/* Hero Image Section */}
        {post.imageUrl ? (
          <header className="relative w-full h-[50vh] md:h-[60vh] lg:h-[70vh] max-h-[800px] bg-muted mb-8">
            <img 
              src={post.imageUrl} 
              alt={post.title} 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
            
            <div className="absolute inset-x-0 bottom-0 pb-12 pt-32">
              <div className="container mx-auto px-4 max-w-6xl">
                <div className="inline-block px-3 py-1 mb-4 text-xs font-semibold tracking-wider text-primary uppercase bg-primary/10 rounded-full">
                  {post.category}
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground mb-6 leading-tight drop-shadow-md max-w-4xl">
                  {post.title}
                </h1>
                <div className="flex items-center gap-6 text-sm text-muted-foreground font-medium">
                  <span className="flex items-center gap-2 bg-background/50 backdrop-blur-md px-3 py-1.5 rounded-full">
                    <Calendar className="w-4 h-4" /> 
                    {new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </span>
                  {post.readTime && (
                    <span className="flex items-center gap-2 bg-background/50 backdrop-blur-md px-3 py-1.5 rounded-full">
                      <Clock className="w-4 h-4" /> 
                      {post.readTime}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </header>
        ) : (
          <header className="pt-24 pb-12 container mx-auto px-4 max-w-6xl">
            <div className="mb-8 text-center max-w-4xl mx-auto">
              <div className="inline-block px-3 py-1 mb-6 text-xs font-semibold tracking-wider text-primary uppercase bg-primary/10 rounded-full">
                {post.category}
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground mb-6 leading-tight">
                {post.title}
              </h1>
              <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
                <span className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" /> 
                  {new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </span>
                {post.readTime && (
                  <span className="flex items-center gap-2">
                    <Clock className="w-4 h-4" /> 
                    {post.readTime}
                  </span>
                )}
              </div>
            </div>
          </header>
        )}

        <div className="container mx-auto px-4 max-w-4xl">
          
          {/* Breadcrumb Navigation (SEO) */}
          <nav className="flex text-sm text-muted-foreground mb-8" aria-label="Breadcrumb">
            <ol className="inline-flex items-center space-x-1 md:space-x-3">
              <li className="inline-flex items-center">
                <Link href="/" className="hover:text-primary transition-colors">Home</Link>
              </li>
              <li>
                <div className="flex items-center">
                  <ChevronRight className="w-4 h-4 mx-1" />
                  <Link href="/blog" className="hover:text-primary transition-colors">Blog</Link>
                </div>
              </li>
              <li>
                <div className="flex items-center">
                  <ChevronRight className="w-4 h-4 mx-1" />
                  <span className="text-foreground font-medium truncate max-w-[150px] md:max-w-xs">{post.title}</span>
                </div>
              </li>
            </ol>
          </nav>

          {/* Main Article Content */}
          <article className="mx-auto">
            <div className="max-w-none text-muted-foreground leading-relaxed mb-16">
              <PortableText value={post.body} components={RichTextComponents} />
            </div>

            {/* Featured Movies at Bottom */}
            {validMovies.length > 0 && (
              <div className="mt-16 pt-10 border-t border-border/40">
                <h3 className="text-3xl font-bold text-foreground mb-8">
                  More From The Hub
                </h3>
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {validMovies.map((movie: any, index: number) => (
                    <Link
                      key={`${movie.id}-${index}`}
                      href={`/movie/${slugify(movie.title, movie.id)}`}
                      className="group flex flex-col gap-4"
                    >
                      <div className="w-full aspect-[16/9] bg-muted overflow-hidden">
                        {movie.backdrop_path || movie.poster_path ? (
                          <img 
                            src={movie.backdrop_path ? backdropUrl(movie.backdrop_path, "w500") : posterUrl(movie.poster_path, "w500")} 
                            alt={movie.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-sm text-muted-foreground">No Image</div>
                        )}
                      </div>
                      <div className="flex flex-col">
                        <h4 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors leading-snug mb-2">
                          {movie.title}
                        </h4>
                        <div className="text-sm text-muted-foreground/80 font-medium tracking-wide">
                          {movie.release_date ? movie.release_date.split('-')[0] : 'Unknown'}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Comments Section */}
            {post._id && (
              <CommentSection postId={post._id} initialComments={comments} />
            )}
          </article>
        </div>
        </BlogThemeWrapper>
      </main>
    </>
  );
}
