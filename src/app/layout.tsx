import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Script from "next/script";

const montserrat = Montserrat({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://cinemahub.space"),
  title: {
    default: "CinemaHub – Discover Movies, Trailers & Ratings",
    template: "%s | CinemaHub",
  },
  description: "CinemaHub is your ultimate movie discovery platform. Explore trending movies, watch HD trailers, download free SRT subtitles in 50+ languages, and read detailed film reviews and cast information.",
  keywords: [
    "download free movie subtitles in multiple languages",
    "watch latest HD movie trailers online",
    "trending movies and tv shows ratings",
    "download srt subtitles for free",
    "discover new movies and tv series",
    "detailed movie reviews and cast information",
    "free subtitle download for movies and tv shows",
    "movie discovery platform and database",
    "find where to watch trending movies",
    "cinema hub movie information"
  ],
  authors: [{ name: "CinemaHub Team" }],
  creator: "CinemaHub",
  publisher: "CinemaHub",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://cinemahub.space",
    siteName: "CinemaHub",
    title: "CinemaHub – Discover Movies, Trailers & Ratings",
    description: "CinemaHub is your ultimate movie discovery platform. Explore trending movies, watch HD trailers, download free SRT subtitles in 50+ languages, and read detailed film reviews and cast information.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "CinemaHub – Movie Discovery Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CinemaHub – Discover Movies, Trailers & Ratings",
    description: "CinemaHub is your ultimate movie discovery platform. Explore trending movies, watch HD trailers, download free SRT subtitles in 50+ languages, and read detailed film reviews and cast information.",
    images: ["/og-image.jpg"],
    creator: "@cinemahub",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  category: "entertainment",
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export const viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
};

const searchBoxJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  url: "https://cinemahub.space",
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: "https://cinemahub.space/search?q={search_term_string}",
    },
    "query-input": "required name=search_term_string",
  },
};

import AIChatbot from "@/components/AIChatbot";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" style={{ colorScheme: "dark" }}>
      <body className={`${montserrat.className} min-h-screen bg-background text-foreground flex flex-col`}>
        <Script
          id="bitdefender-hydration-fix"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                const attributesToRemove = ['bis_skin_checked', 'bis_register'];
                const removeAttributes = (node) => {
                  if (node.nodeType === 1) {
                    attributesToRemove.forEach(attr => {
                      if (node.hasAttribute(attr)) node.removeAttribute(attr);
                    });
                    const children = node.querySelectorAll('*');
                    for (let i = 0; i < children.length; i++) {
                      attributesToRemove.forEach(attr => {
                        if (children[i].hasAttribute(attr)) children[i].removeAttribute(attr);
                      });
                    }
                  }
                };

                const observer = new MutationObserver((mutations) => {
                  for (let i = 0; i < mutations.length; i++) {
                    const mutation = mutations[i];
                    if (mutation.type === 'attributes' && attributesToRemove.includes(mutation.attributeName)) {
                      mutation.target.removeAttribute(mutation.attributeName);
                    }
                    if (mutation.type === 'childList') {
                      for (let j = 0; j < mutation.addedNodes.length; j++) {
                        removeAttributes(mutation.addedNodes[j]);
                      }
                    }
                  }
                });

                observer.observe(document.documentElement, {
                  attributes: true,
                  childList: true,
                  subtree: true,
                  attributeFilter: attributesToRemove
                });

                removeAttributes(document.documentElement);
              })();
            `,
          }}
        />
        {/* Adsterra Popunder – fires once per session after page load */}
        {/* <Script
          id="adsterra-popunder"
          src="https://pl29114340.effectivecpmnetwork.com/2f/09/ef/2f09efb0530f3db35e561c47256a390a.js"
          strategy="afterInteractive"
        /> */}
        {/* Adsterra Social Bar – sticky bottom bar, persistent revenue across all pages */}
        {/* <Script
          id="adsterra-social-bar"
          src="https://pl29172010.effectivecpmnetwork.com/ec/19/76/ec1976d263b24d8e57bf55846e13b320.js"
          strategy="afterInteractive"
        /> */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(searchBoxJsonLd) }}
        />
        <link rel="preconnect" href="https://image.tmdb.org" crossOrigin="anonymous" />
        <Providers>
          <Navbar />
          <main className="flex-1">
            {children}
          </main>
          <Footer />
          {/* <AIChatbot /> */}
        </Providers>
      </body>
    </html>
  );
}

