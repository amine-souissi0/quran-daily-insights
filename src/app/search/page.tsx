"use client";

import { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { useLocale } from "@/components/layout/locale-provider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Search, BookOpen } from "lucide-react";
import { verseReference } from "@/lib/utils";

interface SearchResult {
  slug: string;
  verse: {
    surahNameEn: string;
    surahNameAr: string;
    surahNumber: number;
    ayahNumber: number;
    arabicText: string;
  };
  translation?: { textEn: string } | null;
  excerpt?: string;
}

export default function SearchPage() {
  const { isRtl } = useLocale();
  const [query, setQuery] = useState("");
  const [searchType, setSearchType] = useState<"quran" | "tafsir">("quran");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (query.length < 2) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}&type=${searchType}`);
      const data = await res.json();
      setResults(data.results || []);
      setSearched(true);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div dir={isRtl ? "rtl" : "ltr"}>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="mb-6 text-3xl font-bold text-emerald-950">
          {isRtl ? "بحث القرآن والتفسير" : "Search Quran & Tafsir"}
        </h1>

        <form onSubmit={handleSearch} className="mb-8 space-y-4">
          <div className="flex gap-2">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isRtl ? "ابحث في القرآن أو التفسير..." : "Search Quran or tafsir..."}
              className="flex-1"
            />
            <Button type="submit" disabled={loading}>
              <Search className="h-4 w-4" />
              {isRtl ? "بحث" : "Search"}
            </Button>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant={searchType === "quran" ? "default" : "outline"}
              size="sm"
              onClick={() => setSearchType("quran")}
            >
              {isRtl ? "القرآن" : "Quran"}
            </Button>
            <Button
              type="button"
              variant={searchType === "tafsir" ? "default" : "outline"}
              size="sm"
              onClick={() => setSearchType("tafsir")}
            >
              {isRtl ? "التفسير" : "Tafsir"}
            </Button>
          </div>
        </form>

        {searched && results.length === 0 && (
          <p className="text-center text-emerald-600">
            {isRtl ? "لا توجد نتائج" : "No results found"}
          </p>
        )}

        <div className="space-y-4">
          {results.map((r) => (
            <Link key={r.slug} href={`/reflections/${r.slug}`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Badge variant="secondary" className="mb-2">
                        {isRtl ? r.verse.surahNameAr : r.verse.surahNameEn}{" "}
                        {verseReference(r.verse.surahNumber, r.verse.ayahNumber)}
                      </Badge>
                      <p className="font-arabic text-lg" dir="rtl">
                        {r.verse.arabicText}
                      </p>
                      {r.translation && (
                        <p className="mt-2 text-sm text-emerald-700 italic">{r.translation.textEn}</p>
                      )}
                      {r.excerpt && (
                        <p className="mt-2 text-sm text-emerald-600">{r.excerpt}…</p>
                      )}
                    </div>
                    <BookOpen className="h-5 w-5 shrink-0 text-emerald-400" />
                  </div>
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
