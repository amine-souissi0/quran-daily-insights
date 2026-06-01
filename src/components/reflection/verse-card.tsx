"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, verseReference } from "@/lib/utils";
import type { ReflectionWithDetails } from "@/types";
import { Calendar, Share2 } from "lucide-react";
import { useLocale } from "@/components/layout/locale-provider";

interface VerseCardProps {
  reflection: ReflectionWithDetails;
  showShare?: boolean;
}

export function VerseCard({ reflection, showShare = true }: VerseCardProps) {
  const { locale, isRtl } = useLocale();
  const { verse, translation } = reflection;

  return (
    <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50 to-white">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <Badge variant="secondary" className="mb-2">
              {isRtl ? verse.surahNameAr : verse.surahNameEn} ·{" "}
              {verseReference(verse.surahNumber, verse.ayahNumber)}
            </Badge>
            {reflection.publishDate && (
              <p className="flex items-center gap-1 text-sm text-emerald-600">
                <Calendar className="h-4 w-4" />
                {formatDate(reflection.publishDate, locale)}
              </p>
            )}
          </div>
          {showShare && (
            <Link
              href={`/share/${reflection.slug}`}
              className="flex items-center gap-1 text-sm text-emerald-700 hover:text-emerald-900"
            >
              <Share2 className="h-4 w-4" />
              {isRtl ? "مشاركة" : "Share"}
            </Link>
          )}
        </div>
        <CardTitle className="sr-only">
          {isRtl ? verse.surahNameAr : verse.surahNameEn}{" "}
          {verseReference(verse.surahNumber, verse.ayahNumber)}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <blockquote
          className="text-center font-arabic text-3xl leading-loose text-emerald-950 md:text-4xl"
          dir="rtl"
          lang="ar"
        >
          {verse.arabicText}
        </blockquote>
        {translation && (
          <p className="text-center text-lg leading-relaxed text-emerald-800 italic">
            &ldquo;{isRtl && translation.textAr ? translation.textAr : translation.textEn}&rdquo;
            <span className="mt-1 block text-sm not-italic text-emerald-600">
              — {translation.translator}
            </span>
          </p>
        )}
      </CardContent>
    </Card>
  );
}
