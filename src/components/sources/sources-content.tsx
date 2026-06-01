"use client";

import { useLocale } from "@/components/layout/locale-provider";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TRUSTED_SOURCES } from "@/types";
import { BookOpen, Shield, CheckCircle } from "lucide-react";

interface SourceRecord {
  id: string;
  name: string;
  nameAr: string | null;
  category: string;
  description: string | null;
  isTrusted: boolean;
  _count: { citations: number };
}

const categoryLabels: Record<string, { en: string; ar: string }> = {
  CLASSICAL_TAFSIR: { en: "Classical Tafsir", ar: "التفسير الكلاسيكي" },
  HADITH: { en: "Hadith Collections", ar: "كتب الحديث" },
  ARABIC_LANGUAGE: { en: "Arabic Language", ar: "اللغة العربية" },
  QURAN: { en: "Quran", ar: "القرآن الكريم" },
  SCIENTIFIC: { en: "Scientific", ar: "علمي" },
  HISTORICAL: { en: "Historical", ar: "تاريخي" },
};

interface SourcesContentProps {
  sources: SourceRecord[];
}

export function SourcesContent({ sources }: SourcesContentProps) {
  const { isRtl } = useLocale();

  const grouped = sources.length
    ? sources.reduce<Record<string, SourceRecord[]>>((acc, s) => {
        (acc[s.category] ??= []).push(s);
        return acc;
      }, {})
    : {
        CLASSICAL_TAFSIR: TRUSTED_SOURCES.tafsir.map((name) => ({
          id: name,
          name,
          nameAr: null,
          category: "CLASSICAL_TAFSIR",
          description: null,
          isTrusted: true,
          _count: { citations: 0 },
        })),
        HADITH: TRUSTED_SOURCES.hadith.map((name) => ({
          id: name,
          name,
          nameAr: null,
          category: "HADITH",
          description: null,
          isTrusted: true,
          _count: { citations: 0 },
        })),
        ARABIC_LANGUAGE: TRUSTED_SOURCES.arabic.map((name) => ({
          id: name,
          name,
          nameAr: null,
          category: "ARABIC_LANGUAGE",
          description: null,
          isTrusted: true,
          _count: { citations: 0 },
        })),
      };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8" dir={isRtl ? "rtl" : "ltr"}>
      <div className="mb-8 flex items-center gap-3">
        <BookOpen className="h-8 w-8 text-emerald-700" />
        <div>
          <h1 className="text-3xl font-bold text-emerald-950">
            {isRtl ? "مستكشف المصادر" : "Source Explorer"}
          </h1>
          <p className="text-emerald-700">
            {isRtl
              ? "المصادر الإسلامية المعتمدة والموثوقة المستخدمة في المنصة"
              : "Trusted and recognized Islamic sources used on this platform"}
          </p>
        </div>
      </div>

      <Card className="mb-8 border-emerald-200 bg-emerald-50/50">
        <CardContent className="flex items-start gap-3 p-6">
          <Shield className="mt-1 h-6 w-6 shrink-0 text-emerald-700" />
          <div>
            <h2 className="font-semibold text-emerald-950">
              {isRtl ? "سياسة المصادر" : "Source Policy"}
            </h2>
            <p className="mt-1 text-sm text-emerald-700">
              {isRtl
                ? "نستخدم فقط مصادر إسلامية معترف بها. لا نعرض أحاديث ضعيفة كحقائق، ولا ادعاءات علمية حساسة بدون تحقق."
                : "We use only recognized Islamic sources. No weak hadith presented as facts, no sensational miracle claims, no unsupported scientific claims."}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        {Object.entries(grouped).map(([category, items]) => {
          const label = categoryLabels[category] ?? { en: category, ar: category };
          return (
            <Card key={category}>
              <CardHeader>
                <CardTitle>{isRtl ? label.ar : label.en}</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {items.map((source) => (
                    <li
                      key={source.id}
                      className="flex items-center gap-3 rounded-lg border border-emerald-100 p-3"
                    >
                      <CheckCircle className="h-5 w-5 shrink-0 text-emerald-600" />
                      <div className="flex-1">
                        <span className="font-medium text-emerald-900">
                          {isRtl && source.nameAr ? source.nameAr : source.name}
                        </span>
                        {source._count.citations > 0 && (
                          <p className="text-xs text-emerald-600">
                            {isRtl
                              ? `${source._count.citations} مرجع`
                              : `${source._count.citations} citation${source._count.citations !== 1 ? "s" : ""}`}
                          </p>
                        )}
                      </div>
                      <Badge variant="success" className="ms-auto">
                        {isRtl ? "موثوق" : "Trusted"}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </main>
  );
}
