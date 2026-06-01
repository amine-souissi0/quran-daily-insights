import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getReflectionBySlug } from "@/lib/queries";
import { siteConfig } from "@/lib/site-config";
import { formatDate } from "@/lib/utils";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const reflection = await getReflectionBySlug(slug);

  if (!reflection) {
    return { title: `Share — ${slug}` };
  }

  const title = `${reflection.verse.surahNameEn} ${reflection.verse.surahNumber}:${reflection.verse.ayahNumber}`;

  return {
    title: `Share — ${title}`,
    openGraph: {
      title: siteConfig.name,
      description: reflection.translation?.textEn?.slice(0, 160) || siteConfig.description,
      images: [`/api/og?slug=${slug}`],
    },
  };
}

export default async function SharePage({ params }: PageProps) {
  const { slug } = await params;
  const reflection = await getReflectionBySlug(slug);

  if (!reflection || reflection.reviewStatus !== "PUBLISHED") {
    notFound();
  }

  const { verse, translation } = reflection;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-800 to-emerald-950 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-2xl">
        <div className="mb-4 text-center">
          <p className="text-sm font-medium text-emerald-600">{siteConfig.name}</p>
          <h1 className="mt-2 text-2xl font-bold text-emerald-950">
            {verse.surahNameEn} {verse.surahNumber}:{verse.ayahNumber}
          </h1>
          {reflection.publishDate && (
            <p className="mt-1 text-xs text-emerald-500">{formatDate(reflection.publishDate)}</p>
          )}
        </div>
        <div className="rounded-xl bg-emerald-50 p-6 text-center">
          <p className="font-arabic text-2xl leading-loose text-emerald-950" dir="rtl">
            {verse.arabicText}
          </p>
          {translation && (
            <p className="mt-4 text-sm italic text-emerald-700">&ldquo;{translation.textEn}&rdquo;</p>
          )}
        </div>
        <p className="mt-4 text-center text-xs text-emerald-500">
          Scholarly accuracy over engagement metrics
        </p>
      </div>
    </div>
  );
}
