"use client";

import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { useLocale } from "@/components/layout/locale-provider";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate, verseReference } from "@/lib/utils";
import { Calendar } from "lucide-react";

interface ReflectionListItem {
  slug: string;
  publishDate: Date | null;
  verse: {
    surahNumber: number;
    ayahNumber: number;
    surahNameEn: string;
    surahNameAr: string;
    arabicText: string;
  };
  translation?: { textEn: string } | null;
}

export function ReflectionsList({ reflections }: { reflections: ReflectionListItem[] }) {
  const { locale, isRtl } = useLocale();

  return (
    <div dir={isRtl ? "rtl" : "ltr"}>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="mb-2 text-3xl font-bold text-emerald-950">
          {isRtl ? "التأملات اليومية" : "Daily Reflections"}
        </h1>
        <p className="mb-8 text-emerald-700">
          {isRtl
            ? "أرشيف التأملات القرآنية المنشورة بعد المراجعة العلمية"
            : "Archive of published Quran reflections, reviewed for scholarly accuracy"}
        </p>

        {reflections.length === 0 && (
          <p className="text-center text-emerald-600">
            {isRtl ? "لا توجد تأملات منشورة بعد." : "No reflections published yet."}
          </p>
        )}

        <div className="space-y-4">
          {reflections.map((r) => (
            <Link key={r.slug} href={`/reflections/${r.slug}`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardContent className="p-6">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="secondary">
                      {isRtl ? r.verse.surahNameAr : r.verse.surahNameEn}{" "}
                      {verseReference(r.verse.surahNumber, r.verse.ayahNumber)}
                    </Badge>
                    {r.publishDate && (
                      <span className="flex items-center gap-1 text-sm text-emerald-600">
                        <Calendar className="h-4 w-4" />
                        {formatDate(r.publishDate, locale)}
                      </span>
                    )}
                  </div>
                  <p className="font-arabic mb-2 text-xl" dir="rtl">
                    {r.verse.arabicText}
                  </p>
                  {r.translation && (
                    <p className="text-emerald-700 italic">{r.translation.textEn}</p>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
