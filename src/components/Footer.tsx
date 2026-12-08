import Link from "next/link";
import { Film } from "lucide-react";

const Footer = () => (
  <footer className="bg-card/50 border-t border-border/50 mt-16">
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
        {/* Brand */}
        <div className="col-span-2 md:col-span-1">
          <h3 className="text-xl font-bold mb-3">
            <span className="text-primary">Cinema</span>
            <span className="text-foreground">Hub</span>
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Your ultimate destination to discover trending movies, TV shows, trailers, ratings, and download subtitles in 50+ languages.
          </p>
        </div>

        {/* Movies */}
        <div>
          <h4 className="font-semibold text-foreground mb-3 text-sm">Movies</h4>
          <div className="space-y-2">
            <Link href="/trending" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Trending Movies</Link>
            <Link href="/popular" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Popular Movies</Link>
            <Link href="/top-rated" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Top Rated Movies</Link>
            <Link href="/upcoming" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Upcoming Movies</Link>
            <Link href="/genres" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Browse by Genre</Link>
          </div>
        </div>

        {/* TV Shows */}
        <div>
          <h4 className="font-semibold text-foreground mb-3 text-sm">TV Shows</h4>
          <div className="space-y-2">
            <Link href="/tv-shows" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">All TV Shows</Link>
            <Link href="/tv-shows/trending" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Trending TV Shows</Link>
            <Link href="/tv-shows/popular" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Popular TV Shows</Link>
            <Link href="/tv-shows/top-rated" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Top Rated TV Shows</Link>
            <Link href="/tv-shows/on-air" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Currently On Air</Link>
          </div>
        </div>

        {/* Explore */}
        <div>
          <h4 className="font-semibold text-foreground mb-3 text-sm">Explore</h4>
          <div className="space-y-2">
            <Link href="/animation" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Animation</Link>
            <Link href="/documentaries" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Documentaries</Link>
            <Link href="/languages" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">By Language</Link>
            <Link href="/people" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Popular People</Link>
            <Link href="/search" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Search</Link>
            <Link href="/subtitles" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Download Subtitles</Link>
            <Link href="/blog" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">News & Reviews</Link>
          </div>
        </div>

        {/* Company */}
        <div>
          <h4 className="font-semibold text-foreground mb-3 text-sm">Company</h4>
          <div className="space-y-2">
            <Link href="/about" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">About Us</Link>
            <Link href="/contact" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Contact</Link>
            <Link href="/privacy-policy" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-border/50 mt-8 pt-6">
        <div className="flex flex-wrap justify-center gap-3 mb-3">
          {[
            { href: "/sitemap.xml", label: "Sitemap Index" },
            { href: "/sitemap-movies-1.xml", label: "Movies Sitemap" },
            { href: "/sitemap-tv-1.xml", label: "TV Sitemap" },
            { href: "/sitemap-actors-1.xml", label: "Actors Sitemap" },
            { href: "/sitemap-genres.xml", label: "Genres Sitemap" },
            { href: "/sitemap-subtitles.xml", label: "Subtitles Sitemap" },
          ].map((s) => (
            <a key={s.href} href={s.href} className="text-[10px] text-muted-foreground/50 hover:text-muted-foreground transition-colors">{s.label}</a>
          ))}
        </div>
        <p className="text-xs text-muted-foreground text-center">&copy; {new Date().getFullYear()} CinemaHub. All rights reserved.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
