"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { useLocale } from "@/components/layout/locale-provider";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { verseReference } from "@/lib/utils";
import { Bookmark } from "lucide-react";

export default function BookmarksPage() {
  const { isRtl } = useLocale();
  const [bookmarks, setBookmarks] = useState<Array<{
    reflection: {
      slug: string;
      verse: { surahNameEn: string; surahNameAr: string; surahNumber: number; ayahNumber: number; arabicText: string };
      translation?: { textEn: string } | null;
    };
  }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/bookmarks")
      .then((r) => (r.ok ? r.json() : { bookmarks: [] }))
      .then((data) => setBookmarks(data.bookmarks || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div dir={isRtl ? "rtl" : "ltr"}>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="mb-8 flex items-center gap-2 text-3xl font-bold text-emerald-950">
          <Bookmark className="h-8 w-8" />
          {isRtl ? "المحفوظات" : "Bookmarks"}
        </h1>

        {loading && <p className="text-emerald-600">{isRtl ? "جاري التحميل..." : "Loading..."}</p>}

        {!loading && bookmarks.length === 0 && (
          <p className="text-center text-emerald-600">
            {isRtl ? (
              <>لا توجد محفوظات. <Link href="/login" className="underline">سجّل الدخول</Link> لحفظ التأملات.</>
            ) : (
              <>No bookmarks yet. <Link href="/login" className="underline">Sign in</Link> to save reflections.</>
            )}
          </p>
        )}

        <div className="space-y-4">
          {bookmarks.map((b) => (
            <Link key={b.reflection.slug} href={`/reflections/${b.reflection.slug}`}>
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <Badge variant="secondary" className="mb-2">
                    {isRtl ? b.reflection.verse.surahNameAr : b.reflection.verse.surahNameEn}{" "}
                    {verseReference(b.reflection.verse.surahNumber, b.reflection.verse.ayahNumber)}
                  </Badge>
                  <p className="font-arabic text-lg" dir="rtl">{b.reflection.verse.arabicText}</p>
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
