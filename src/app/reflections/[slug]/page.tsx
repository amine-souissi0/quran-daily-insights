import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReflectionDetail } from "@/components/reflection/reflection-detail";
import { getReflectionBySlug, getUserNote } from "@/lib/queries";
import { siteConfig } from "@/lib/site-config";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const reflection = await getReflectionBySlug(slug);

  if (!reflection) {
    return { title: "Reflection Not Found" };
  }

  const title = `${reflection.verse.surahNameEn} ${reflection.verse.surahNumber}:${reflection.verse.ayahNumber}`;
  const description = reflection.translation?.textEn?.slice(0, 160) || siteConfig.description;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      images: [`/api/og?slug=${slug}`],
    },
    alternates: {
      languages: { en: `/reflections/${slug}`, ar: `/reflections/${slug}?lang=ar` },
    },
  };
}

export default async function ReflectionDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const reflection = await getReflectionBySlug(slug);

  if (!reflection || reflection.reviewStatus !== "PUBLISHED") {
    notFound();
  }

  const session = await auth();
  let initialBookmarked = false;
  let initialNote = "";

  if (session?.user) {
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
    datePublished: reflection.publishedAt?.toISOString(),
    publisher: { "@type": "Organization", name: siteConfig.name },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ReflectionDetail
        reflection={reflection}
        isAuthenticated={!!session?.user}
        initialBookmarked={initialBookmarked}
        initialNote={initialNote}
      />
    </>
  );
}
