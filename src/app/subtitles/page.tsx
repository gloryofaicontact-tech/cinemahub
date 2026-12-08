import { Metadata } from "next";

import Breadcrumbs from "@/components/Breadcrumbs";
import SEOContentBlock from "@/components/SEOContentBlock";
import SubtitlesClient from "./SubtitlesClient";
import { getTrending } from "@/lib/tmdb";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Download Movie Subtitles Free – SRT in 50+ Languages | CinemaHub",
  description: "Download free SRT subtitles for movies and TV shows in 50+ languages. English, Spanish, French, Arabic, Korean, Japanese subtitles and more. Compatible with VLC, MPC, PotPlayer.",
  alternates: {
    canonical: "/subtitles",
  },
};

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Download Movie & TV Show Subtitles Free – CinemaHub",
    description: "Download free SRT subtitles for movies and TV shows in 50+ languages. Search any movie or TV show and get subtitles instantly on CinemaHub.",
    url: "https://cinemahub.space/subtitles",
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://cinemahub.space/" },
      { "@type": "ListItem", position: 2, name: "Subtitles", item: "https://cinemahub.space/subtitles" },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "How do I download subtitles on CinemaHub?",
        acceptedAnswer: { "@type": "Answer", text: "Search for any movie or TV show on CinemaHub, navigate to its detail page, and scroll to the subtitles section. Select your language and click download to get the SRT file." },
      },
      {
        "@type": "Question",
        name: "What subtitle formats does CinemaHub support?",
        acceptedAnswer: { "@type": "Answer", text: "CinemaHub provides subtitles in SRT format, which is compatible with all major media players including VLC, MPC-HC, PotPlayer, and Kodi." },
      },
      {
        "@type": "Question",
        name: "Are subtitles on CinemaHub free?",
        acceptedAnswer: { "@type": "Answer", text: "Yes, all subtitles on CinemaHub are completely free to download. No registration or payment required." },
      },
      {
        "@type": "Question",
        name: "How many languages are available for subtitles?",
        acceptedAnswer: { "@type": "Answer", text: "CinemaHub offers subtitles in over 50 languages including English, Spanish, French, German, Japanese, Korean, Arabic, Hindi, and many more." },
      },
    ],
  },
];

export default async function SubtitlesPage() {
  const initialTrending = await getTrending().catch(() => []);

  return (
    <div className="min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="container mx-auto px-4 pt-24 pb-8">
        <Breadcrumbs items={[{ label: "Subtitles" }]} />
        <SubtitlesClient initialTrending={initialTrending} />

        <SEOContentBlock
          title="Download Free Movie Subtitles on CinemaHub"
          paragraphs={[
            "CinemaHub is your go-to platform for downloading free SRT subtitles for movies and TV shows. Whether you're watching the latest blockbuster or a classic film, find subtitles in over 50 languages including English, Spanish, French, German, Japanese, Korean, Arabic, Hindi, Portuguese, and many more.",
            "Our subtitle library covers thousands of movies and TV show episodes, with SRT files that are compatible with all popular media players like VLC Media Player, MPC-HC, PotPlayer, Kodi, Plex, and more. Simply search for your movie, choose your language, and download — no registration required.",
            "Looking for hearing-impaired subtitles (SDH)? CinemaHub also provides accessibility-focused subtitles to ensure everyone can enjoy movies and TV shows without language barriers. Download subtitles for free and enhance your viewing experience today.",
          ]}
        />
      </main>
    </div>
  );
}
