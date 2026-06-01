import type { Metadata } from "next";
import { HomeContent } from "@/components/home/home-content";
import { getReflectionForHome, getUserNote } from "@/lib/queries";
import { sampleReflection } from "@/lib/sample-data";
import { siteConfig } from "@/lib/site-config";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Today's Reflection",
  description: siteConfig.description,
  openGraph: {
    title: siteConfig.name,
    description: siteConfig.description,
    type: "website",
  },
  alternates: {
    languages: { en: "/", ar: "/?lang=ar" },
  },
};

export default async function HomePage() {
  let reflection = null;
  let usingFallback = false;

  try {
    reflection = await getReflectionForHome();
  } catch {
    usingFallback = true;
  }

  if (!reflection) {
    reflection = sampleReflection;
    usingFallback = true;
  }

  const session = await auth();
  let initialBookmarked = false;
  let initialNote = "";

  if (session?.user && !usingFallback) {
    const [bookmark, note] = await Promise.all([
      prisma.bookmark.findUnique({
        where: {
          userId_reflectionId: { userId: session.user.id, reflectionId: reflection.id },
        },
      }),
      getUserNote(session.user.id, reflection.id),
    ]);
    initialBookmarked = !!bookmark;
    initialNote = note?.content ?? "";
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `${reflection.verse.surahNameEn} ${reflection.verse.surahNumber}:${reflection.verse.ayahNumber}`,
    description: reflection.translation?.textEn,
    inLanguage: ["en", "ar"],
    datePublished: reflection.publishDate?.toISOString(),
    publisher: { "@type": "Organization", name: siteConfig.name },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomeContent
        reflection={reflection}
        isAuthenticated={!!session?.user}
        initialBookmarked={initialBookmarked}
        initialNote={initialNote}
      />
    </>
  );
}
