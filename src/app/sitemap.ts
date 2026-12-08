import { MetadataRoute } from "next";
import { getPosts } from "@/lib/blog";
import { slugify } from "@/lib/slugs";

// Cache for 24 hours to balance data freshness and server load
export const revalidate = 86400; 

const DOMAIN = "https://cinemahub.space";
const BASE = "https://api.themoviedb.org/3";

// High-speed parallel fetcher with aggressive caching and retry for sitemaps
async function tmdbFetch(path: string, retries = 2): Promise<any> {
    const token = process.env.TMDB_TOKEN;
    if (!token) return { results: [] };
    
    try {
        const res = await fetch(`${BASE}${path}`, {
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            next: { revalidate: 86400 } // Cache this explicitly for 24h
        });
        if (!res.ok) {
            if (res.status === 429 && retries > 0) {
                // simple wait and retry
                await new Promise(r => setTimeout(r, 2000));
                return tmdbFetch(path, retries - 1);
            }
            return { results: [] };
        }
        return res.json();
    } catch {
        return { results: [] };
    }
}

export async function generateSitemaps() {
    // Generate 16 sitemaps:
    // id: 0 = Static Routes & Blog
    // id: 1-5 = Popular Movies (Pages 1-250) -> 5,000 movies
    // id: 6-10 = Top Rated Movies (Pages 1-250) -> 5,000 movies
    // id: 11-15 = Popular TV (Pages 1-250) -> 5,000 tv shows
    return Array.from({ length: 16 }, (_, i) => ({ id: i }));
}

export default async function sitemap({ id }: { id: number }): Promise<MetadataRoute.Sitemap> {
    const result: MetadataRoute.Sitemap = [];

    if (id === 0) {
        // 1. Static Routes (Fast)
        const staticRoutes = [
            "", "/movies", "/tv-shows", "/genres", "/trending", "/popular", "/top-rated", "/upcoming",
            "/animation", "/documentaries", "/languages", "/people", "/subtitles",
            "/about", "/contact", "/privacy-policy", "/terms", "/blog"
        ];
        staticRoutes.forEach(route => {
            result.push({
                url: `${DOMAIN}${route}`,
                lastModified: new Date(),
                changeFrequency: "weekly",
                priority: route === "" ? 1.0 : 0.8,
            });
        });

        // 2. Blog (Instant)
        try {
            const blogPosts = await getPosts();
            blogPosts.forEach(post => {
                result.push({
                    url: `${DOMAIN}/blog/${post.slug}`,
                    lastModified: new Date(post.publishedAt),
                    changeFrequency: "monthly",
                    priority: 0.6,
                });
            });
        } catch (e) {
            console.error("[Sitemap Blog Error]", e);
        }
        return result;
    }

    // 3. Dynamic TMDB Discovery
    let endpoint = "";
    let type = "";
    let startPage = 1;
    let endPage = 50; // 50 pages * 20 items = 1000 items per sitemap

    if (id >= 1 && id <= 5) {
        endpoint = "/movie/popular";
        type = "movie";
        startPage = (id - 1) * 50 + 1;
        endPage = id * 50;
    } else if (id >= 6 && id <= 10) {
        endpoint = "/movie/top_rated";
        type = "movie";
        startPage = (id - 6) * 50 + 1;
        endPage = (id - 5) * 50;
    } else if (id >= 11 && id <= 15) {
        endpoint = "/tv/popular";
        type = "tv";
        startPage = (id - 11) * 50 + 1;
        endPage = (id - 10) * 50;
    } else {
        return [];
    }

    try {
        // Fetch pages in small chunks to avoid TMDB rate limits
        const pages = Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i);
        const chunkSize = 5;
        const items = [];
        
        for (let i = 0; i < pages.length; i += chunkSize) {
            const chunk = pages.slice(i, i + chunkSize);
            const responses = await Promise.all(
                chunk.map(page => tmdbFetch(`${endpoint}?page=${page}`))
            );
            
            for (const data of responses) {
                if (data && data.results) {
                    items.push(...data.results);
                }
            }
            // Tiny delay between chunks to be safe with rate limits
            await new Promise(r => setTimeout(r, 200));
        }

        const seen = new Set();
        items.forEach(item => {
            const key = `${type}-${item.id}`;
            if (!item.id || seen.has(key)) return;
            seen.add(key);
            const title = item.title || item.name || item.original_name || "item";
            result.push({
                url: `${DOMAIN}/${type}/${slugify(title, item.id)}`,
                lastModified: new Date(),
                changeFrequency: "monthly",
                priority: 0.7,
            });
        });
    } catch (e) {
        console.error(`[Sitemap Error] ID: ${id}`, e);
    }

    return result;
}
