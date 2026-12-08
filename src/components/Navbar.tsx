"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, Menu, X, Film, Tv, Users, Subtitles, Library, BookOpen, Sparkles } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { searchMultiAction } from "@/app/actions/tmdb";
import { posterUrl, profileUrl } from "@/lib/tmdb";
import { trackSearch } from "@/lib/analytics";
import { slugify } from "@/lib/slugs";

const Navbar = () => {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  // Handle scroll effect for navbar
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const { data: suggestions = [], isFetching } = useQuery({
    queryKey: ["search-suggestions", debouncedQuery],
    queryFn: () => searchMultiAction(debouncedQuery),
    enabled: debouncedQuery.length > 2,
  });

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      trackSearch(query.trim(), 0);
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      setQuery("");
      setMenuOpen(false);
      setSearchFocused(false);
    }
  };

  const navLinks = [
    { to: "/movies", label: "Movies", icon: Film },
    { to: "/tv-shows", label: "TV Shows", icon: Tv },
    { to: "/animation", label: "Animation", icon: Sparkles },
    { to: "/documentaries", label: "Docs", icon: BookOpen },
    { to: "/people", label: "People", icon: Users },
    { to: "/subtitles", label: "Subtitles", icon: Subtitles },
    { to: "/blog", label: "Blog", icon: Library },
  ];

  const isActive = (path: string) => pathname === path;

  return (
    <nav 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-in-out backdrop-blur-2xl border-b ${
        scrolled 
          ? "bg-background/95 border-border/50 shadow-md py-1.5" 
          : "bg-background/80 border-border/20 py-3"
      }`}
    >
      <div className="container mx-auto px-4 h-12 flex items-center justify-between gap-4">
        {/* Logo with Hover Animation */}
        <Link 
          href="/" 
          className="shrink-0 flex items-center gap-0.5 group cursor-pointer transition-transform duration-300 ease-out hover:scale-[1.03] active:scale-95"
          aria-label="Home"
        >
          <span className="text-2xl font-extrabold tracking-tight text-primary transition-colors group-hover:text-primary/90">Cinema</span>
          <span className="text-2xl font-light tracking-tight text-foreground group-hover:text-foreground/90">Hub</span>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden lg:flex items-center gap-1.5 flex-1 justify-center">
          <Link
            href="/"
            className={`relative px-4 py-2 text-sm font-medium rounded-full transition-all duration-300 flex items-center gap-2 ${
              isActive("/") 
                ? "text-primary bg-primary/10 shadow-sm" 
                : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
            }`}
          >
            Home
          </Link>

          {navLinks.map((link) => {
            const active = isActive(link.to) || pathname.startsWith(link.to);
            return (
              <Link
                key={link.to}
                href={link.to}
                className={`relative px-4 py-2 text-sm font-medium rounded-full transition-all duration-300 flex items-center gap-2 group ${
                  active 
                    ? "text-primary bg-primary/10 shadow-sm" 
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Search Bar */}
        <div className="hidden md:flex items-center shrink-0">
          <form onSubmit={handleSearch} className="relative group">
            <Search className={`absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors duration-300 ${searchFocused ? "text-primary" : "text-muted-foreground group-hover:text-foreground"}`} />
            <input
              type="text"
              placeholder="Search..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
              className={`h-9 pl-9 pr-4 rounded-full bg-muted/60 text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-background border border-transparent focus:border-border/50 transition-all duration-300 ease-out shadow-inner ${
                searchFocused ? "w-64 lg:w-80 shadow-md" : "w-44 lg:w-56"
              }`}
            />
            
            {/* Search Suggestions Dropdown */}
            {searchFocused && debouncedQuery.length > 2 && (
              <div className="absolute top-full right-0 mt-3 w-[320px] bg-background/95 backdrop-blur-xl border border-border/60 rounded-2xl shadow-2xl py-2 animate-in fade-in zoom-in-95 slide-in-from-top-2 duration-200 z-50 overflow-hidden">
                {isFetching ? (
                  <div className="px-4 py-6 flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
                    <div className="w-5 h-5 border-2 border-primary/40 border-t-primary rounded-full animate-spin"></div>
                    Searching...
                  </div>
                ) : suggestions.length === 0 ? (
                  <div className="px-4 py-6 text-sm text-muted-foreground text-center">No results found for <span className="text-foreground font-medium">"{debouncedQuery}"</span></div>
                ) : (
                  <div className="flex flex-col max-h-[60vh] overflow-y-auto custom-scrollbar">
                    {suggestions.map((item) => {
                      const link = item.media_type === "movie" 
                        ? `/movie/${slugify(item.title, item.id)}` 
                        : item.media_type === "tv"
                        ? `/tv/${slugify(item.title, item.id)}`
                        : `/person/${slugify(item.title, item.id)}`;
                        
                      const image = item.media_type === "person" 
                        ? profileUrl(item.profile_path, "w45") 
                        : posterUrl(item.poster_path, "w92");

                      return (
                        <Link
                          key={`${item.media_type}-${item.id}`}
                          href={link}
                          className="flex items-center gap-3 px-4 py-2 hover:bg-muted transition-colors group/item"
                          onClick={() => {
                            setSearchFocused(false);
                            setQuery("");
                          }}
                        >
                          <div className="w-10 h-14 rounded-md bg-muted overflow-hidden shrink-0 shadow-sm transition-transform duration-300 group-hover/item:scale-105">
                            {image && image !== "/placeholder.svg" ? (
                              <img src={image} alt={item.title} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-muted/80">
                                {item.media_type === "person" ? <Users className="h-4 w-4 text-muted-foreground" /> : <Film className="h-4 w-4 text-muted-foreground" />}
                              </div>
                            )}
                          </div>
                          <div className="flex flex-col overflow-hidden justify-center">
                            <span className="text-sm font-medium truncate text-foreground group-hover/item:text-primary transition-colors">{item.title}</span>
                            <span className="text-xs text-muted-foreground capitalize flex items-center gap-1 mt-0.5">
                              <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary/50"></span>
                              {item.media_type === "movie" && `Movie • ${item.release_date?.substring(0, 4) || 'TBA'}`}
                              {item.media_type === "tv" && `TV Show • ${item.release_date?.substring(0, 4) || 'TBA'}`}
                              {item.media_type === "person" && `Person • ${item.known_for_department || 'Cast'}`}
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
                <div className="border-t border-border/40 mt-1 p-2">
                  <button 
                    type="submit" 
                    className="w-full text-center px-4 py-2 text-sm text-primary bg-primary/5 hover:bg-primary/10 rounded-xl transition-colors font-medium"
                    onClick={(e) => {
                      e.preventDefault();
                      handleSearch(e as any);
                    }}
                  >
                    View all results
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          className="lg:hidden text-foreground p-2 rounded-full hover:bg-muted/80 active:scale-95 transition-all duration-200"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu overlay */}
      {menuOpen && (
        <div className="lg:hidden bg-background/95 backdrop-blur-2xl border-t border-border/40 animate-in slide-in-from-top-2 duration-300 shadow-xl pb-6">
          <div className="container mx-auto px-4 py-4 space-y-2 max-h-[calc(100vh-4rem)] overflow-y-auto">
            {/* Mobile Search */}
            <form onSubmit={handleSearch} className="relative mb-6 group">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
              <input
                type="text"
                placeholder="Search movies, shows, people..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
                className="w-full h-11 pl-11 pr-4 rounded-full bg-muted/60 text-foreground text-base placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 shadow-inner transition-shadow"
              />
              
              {/* Mobile Suggestions (Simplified) */}
              {searchFocused && debouncedQuery.length > 2 && (
                <div className="absolute top-full left-0 right-0 mt-3 bg-card border border-border/60 rounded-2xl shadow-2xl py-2 z-50 max-h-[55vh] overflow-y-auto">
                  {isFetching ? (
                    <div className="px-4 py-6 flex justify-center text-sm text-muted-foreground">
                      <div className="w-5 h-5 border-2 border-primary/40 border-t-primary rounded-full animate-spin"></div>
                    </div>
                  ) : suggestions.length === 0 ? (
                    <div className="px-4 py-4 text-sm text-muted-foreground text-center">No results found.</div>
                  ) : (
                    <div className="flex flex-col">
                      {suggestions.slice(0, 5).map((item) => {
                        const link = item.media_type === "movie" 
                          ? `/movie/${slugify(item.title, item.id)}` 
                          : item.media_type === "tv"
                          ? `/tv/${slugify(item.title, item.id)}`
                          : `/person/${slugify(item.title, item.id)}`;
                          
                        const image = item.media_type === "person" 
                          ? profileUrl((item.profile_path as string) || null, "w45") 
                          : posterUrl((item.poster_path as string) || null, "w92");

                        return (
                          <Link
                            key={`m-${item.media_type}-${item.id}`}
                            href={link}
                            className="flex items-center gap-4 px-4 py-3 hover:bg-muted/50 transition-colors"
                            onClick={() => {
                              setSearchFocused(false);
                              setMenuOpen(false);
                              setQuery("");
                            }}
                          >
                            <div className="w-12 h-16 rounded-md bg-muted overflow-hidden shrink-0 shadow-sm">
                              {image && image !== "/placeholder.svg" ? (
                                <img src={image} alt={item.title} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center bg-muted">
                                  {item.media_type === "person" ? <Users className="h-5 w-5 text-muted-foreground" /> : <Film className="h-5 w-5 text-muted-foreground" />}
                                </div>
                              )}
                            </div>
                            <div className="flex flex-col overflow-hidden">
                              <span className="text-base font-medium truncate text-foreground">{item.title}</span>
                              <span className="text-sm text-muted-foreground capitalize mt-0.5">
                                {item.media_type}
                              </span>
                            </div>
                          </Link>
                        );
                      })}
                      <button 
                        type="submit" 
                        className="w-[calc(100%-2rem)] mx-auto mt-2 py-3 text-sm text-primary bg-primary/5 rounded-xl font-medium"
                        onClick={(e) => {
                          e.preventDefault();
                          handleSearch(e as any);
                        }}
                      >
                        View all results
                      </button>
                    </div>
                  )}
                </div>
              )}
            </form>

            <div className="space-y-1.5">
              <Link 
                href="/" 
                className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl text-base font-medium transition-all ${
                  isActive("/") 
                    ? "text-primary bg-primary/10 shadow-sm" 
                    : "text-foreground hover:bg-muted/60"
                }`}
              >
                Home
              </Link>

              {navLinks.map((link) => {
                const active = isActive(link.to) || pathname.startsWith(link.to);
                const Icon = link.icon;
                return (
                  <Link
                    key={link.to}
                    href={link.to}
                    className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl text-base font-medium transition-all ${
                      active 
                        ? "text-primary bg-primary/10 shadow-sm" 
                        : "text-foreground hover:bg-muted/60"
                    }`}
                  >
                    <Icon className={`h-5 w-5 ${active ? "text-primary" : "text-muted-foreground"}`} />
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
