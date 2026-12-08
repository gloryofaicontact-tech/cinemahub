import { Metadata } from "next";
import Link from "next/link";
import { Clock, Calendar, ChevronRight } from "lucide-react";
import { getPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "News & Reviews - CinemaHub",
  description: "Read the latest movie reviews, industry news, and curated features from the CinemaHub team.",
  alternates: {
    canonical: "/blog",
  },
};

export default async function BlogIndex() {
  const allPosts = await getPosts();

  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 text-foreground">News & Reviews</h1>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Deep dives into your favorite films, curated lists, and the latest news from the world of cinema.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {allPosts.map(post => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex flex-col bg-card/60 backdrop-blur-sm rounded-3xl overflow-hidden ring-1 ring-border/20 hover:ring-primary/40 hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500"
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
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">No Image</div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-card/90 via-card/20 to-transparent" />
                <span className="absolute top-4 left-4 text-xs font-semibold px-3 py-1 rounded-full bg-background/80 backdrop-blur-md text-foreground">
                  {post.category}
                </span>
              </div>
              
              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                  <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {post.readTime}</span>
                </div>
                
                <h2 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-3">
                  {post.title}
                </h2>
                
                <p className="text-sm text-muted-foreground line-clamp-3 mb-6 flex-1">
                  {post.body?.find((b: any) => b._type === 'block')?.children?.map((c: any) => c.text).join('') || ''}
                </p>
                
                <div className="flex items-center text-sm font-semibold text-primary mt-auto group-hover:translate-x-1 transition-transform">
                  Read Article <ChevronRight className="w-4 h-4 ml-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
