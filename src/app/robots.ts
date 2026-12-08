import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/search*", 
          "/filter*", 
          "/api/*",
        ],
      }
    ],
    sitemap: "https://cinemahub.space/sitemap_index.xml",
  };
}
