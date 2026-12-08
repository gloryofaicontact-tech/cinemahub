import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Subtitles as SubtitlesIcon } from "lucide-react";

import Breadcrumbs from "@/components/Breadcrumbs";
import SEOContentBlock from "@/components/SEOContentBlock";
import SubtitleSearchClient from "./SubtitleSearchClient";
import { getTrending } from "@/lib/tmdb";
import { languageData } from "@/lib/languages";

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ language: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { language } = await params;
  const langKey = language?.toLowerCase();
  const lang = languageData[langKey];
  
  if (!lang) return {};

  return {
    title: `Download ${lang.name} Subtitles Free – SRT for Movies & TV | CinemaHub`,
    description: `Download free ${lang.name} (${lang.native}) subtitles in SRT format for movies and TV shows. Compatible with VLC, MPC, PotPlayer. Search any movie and get ${lang.name} subtitles instantly.`,
    alternates: {
      canonical: `/subtitles/${langKey}`,
    },
  };
}

export default async function SubtitleLanguagePage({ params }: PageProps) {
  const { language } = await params;
  const langKey = language?.toLowerCase();
  const lang = languageData[langKey];

  if (!lang) notFound();

  const trending = await getTrending().catch(() => []);

  const otherLanguages = Object.entries(languageData)
    .filter(([key]) => key !== langKey)
    .slice(0, 12);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: `Download ${lang.name} Subtitles Free – SRT Files | CinemaHub`,
      description: `Download free ${lang.name} subtitles (SRT) for any movie or TV show. Compatible with VLC, MPC-HC, PotPlayer, and all major media players.`,
      url: `https://cinemahub.space/subtitles/${langKey}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://cinemahub.space/" },
        { "@type": "ListItem", position: 2, name: "Subtitles", item: "https://cinemahub.space/subtitles" },
        { "@type": "ListItem", position: 3, name: `${lang.name} Subtitles`, item: `https://cinemahub.space/subtitles/${langKey}` },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: `How do I download ${lang.name} subtitles?`,
          acceptedAnswer: { "@type": "Answer", text: `Search for any movie or TV show on CinemaHub, go to its detail page, and download ${lang.name} subtitles in SRT format from the subtitles section.` },
        },
        {
          "@type": "Question",
          name: `Are ${lang.name} subtitles free on CinemaHub?`,
          acceptedAnswer: { "@type": "Answer", text: `Yes, all ${lang.name} subtitles on CinemaHub are completely free. No registration required.` },
        },
        {
          "@type": "Question",
          name: `What format are ${lang.name} subtitles in?`,
          acceptedAnswer: { "@type": "Answer", text: `${lang.name} subtitles are provided in SRT format, compatible with VLC, MPC-HC, PotPlayer, Kodi, Plex, and all major media players.` },
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Hero */}
      <section className="relative pt-24 pb-14 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="container mx-auto px-4 relative z-10">
          <Link href="/subtitles" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-5 transition-colors">
            <ArrowLeft className="h-4 w-4" /> All Subtitles
          </Link>
          <div className="flex items-center gap-4 mb-4">
            <span className="text-5xl">{lang.flag}</span>
            <div>
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-semibold tracking-wider uppercase px-3 py-1 rounded-full mb-2">
                <SubtitlesIcon className="h-3.5 w-3.5" />
                Free {lang.name} Subtitles
              </div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight">
                Download {lang.name} Subtitles
              </h1>
            </div>
          </div>
          <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">
            Download free {lang.name} ({lang.native}) SRT subtitles for any movie or TV show. Compatible with VLC, MPC-HC, PotPlayer, and all media players.
          </p>

          <SubtitleSearchClient initialTrending={trending} langName={lang.name} />
        </div>
      </section>

      <main className="container mx-auto px-4 pb-12 space-y-14">
        <div>
          <Breadcrumbs items={[{ label: "Subtitles", href: "/subtitles" }, { label: `${lang.name} Subtitles` }]} />
        </div>

        {/* How to download */}
        <section className="bg-card/60 backdrop-blur-sm rounded-2xl ring-1 ring-border/20 p-6 md:p-8">
          <h2 className="text-xl font-bold text-foreground mb-4">How to Download {lang.name} Subtitles</h2>
          <ol className="space-y-3 text-sm text-muted-foreground list-decimal list-inside leading-relaxed">
            <li>Search for a movie or TV show above, or browse the popular titles listed on this page.</li>
            <li>Click on a movie to go to its detail page on CinemaHub.</li>
            <li>Scroll to the <strong className="text-foreground">Download Subtitles</strong> section and find <strong className="text-foreground">{lang.name}</strong> in the language list.</li>
            <li>Click the download button to get the SRT file. Open it with VLC, MPC-HC, PotPlayer, or any media player.</li>
          </ol>
        </section>

        {/* FAQ */}
        <section>
          <h2 className="text-xl font-bold text-foreground mb-5">{lang.name} Subtitles FAQ</h2>
          <div className="space-y-3">
            {[
              { q: `How do I download ${lang.name} subtitles on CinemaHub?`, a: `Search for any movie or TV show, navigate to its detail page, and scroll to the subtitles section. Select ${lang.name} and click download to get the SRT file.` },
              { q: `Are ${lang.name} subtitles free?`, a: `Yes, all ${lang.name} subtitles on CinemaHub are completely free. No registration or payment required.` },
              { q: `What players support ${lang.name} SRT subtitles?`, a: `SRT files work with all major media players including VLC Media Player, MPC-HC, PotPlayer, Kodi, Plex, and most smart TV apps.` },
              { q: `Can I download ${lang.name} subtitles for TV show episodes?`, a: `Yes! Navigate to any TV show, select a season and episode, and download ${lang.name} subtitles for that specific episode.` },
            ].map((item, i) => (
              <details key={i} className="group bg-card/60 backdrop-blur-sm rounded-xl ring-1 ring-border/20 hover:ring-primary/30 transition-all duration-300">
                <summary className="flex items-center justify-between cursor-pointer p-5 text-foreground font-medium select-none list-none text-base">
                  <span>{item.q}</span>
                  <span className="ml-4 shrink-0 text-primary transition-transform duration-300 group-open:rotate-45 text-xl leading-none">+</span>
                </summary>
                <div className="px-5 pb-5 -mt-1">
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.a}</p>
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* Cross-links to other languages */}
        <section>
          <h2 className="text-xl font-bold text-foreground mb-5">Subtitles in Other Languages</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {otherLanguages.map(([key, l]) => (
              <Link
                key={key}
                href={`/subtitles/${key}`}
                className="bg-card/60 backdrop-blur-sm rounded-xl p-3 ring-1 ring-border/20 hover:ring-primary/30 hover:bg-card transition-all duration-300 text-center group"
              >
                <span className="text-xl block mb-1">{l.flag}</span>
                <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">{l.name}</span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SEOContentBlock
        title={`Free ${lang.name} Subtitles for Movies & TV Shows`}
        paragraphs={[
          `CinemaHub offers free ${lang.name} (${lang.native}) subtitle downloads for thousands of movies and TV show episodes. All subtitles are provided in SRT format, the most widely supported subtitle format compatible with VLC, MPC-HC, PotPlayer, Kodi, Plex, and virtually every media player.`,
          `Whether you're looking for ${lang.name} subtitles for the latest blockbuster, a classic film, or a TV series episode, CinemaHub makes it easy. Simply search for the title, navigate to its page, and download ${lang.name} subtitles with one click — no registration or payment required.`,
          `CinemaHub supports subtitles in over 50 languages. If you need subtitles in a different language, visit our main subtitles page to browse all available languages and find the perfect subtitle file for your movie or TV show.`,
        ]}
      />
    </div>
  );
}
