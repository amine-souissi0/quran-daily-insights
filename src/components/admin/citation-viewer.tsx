"use client";

import { useLocale } from "@/components/layout/locale-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CONFIDENCE_LABELS } from "@/types";
import type { ConfidenceLevel } from "@prisma/client";
import { BookMarked, CheckCircle } from "lucide-react";

interface CitationItem {
  id: string;
  reference: string;
  excerpt: string | null;
  verified: boolean;
  confidenceLevel: string;
  source: { name: string; nameAr: string | null };
  section?: {
    reflection: {
      slug: string;
      verse: { surahNameEn: string; surahNumber: number; ayahNumber: number };
    };
  } | null;
}

interface CitationViewerProps {
  citations: CitationItem[];
  loading: boolean;
  onVerify: (id: string) => void;
}

export function CitationViewer({ citations, loading, onVerify }: CitationViewerProps) {
  const { isRtl } = useLocale();

  const unverified = citations.filter((c) => !c.verified);
  const verified = citations.filter((c) => c.verified);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookMarked className="h-5 w-5" />
          {isRtl ? "عارض المراجع" : "Citation Viewer"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading && (
          <p className="text-emerald-600">{isRtl ? "جاري التحميل..." : "Loading..."}</p>
        )}

        {!loading && citations.length === 0 && (
          <p className="text-emerald-600">
            {isRtl ? "لا توجد مراجع" : "No citations found"}
          </p>
        )}

        {unverified.length > 0 && (
          <div className="mb-8">
            <h3 className="mb-3 font-semibold text-amber-800">
              {isRtl ? "بانتظار التحقق" : "Pending Verification"} ({unverified.length})
            </h3>
            <ul className="space-y-3">
              {unverified.map((c) => (
                <CitationRow key={c.id} citation={c} isRtl={isRtl} onVerify={onVerify} />
              ))}
            </ul>
          </div>
        )}

        {verified.length > 0 && (
          <div>
            <h3 className="mb-3 font-semibold text-emerald-800">
              {isRtl ? "مراجع موثقة" : "Verified Citations"} ({verified.length})
            </h3>
            <ul className="space-y-3">
              {verified.map((c) => (
                <CitationRow key={c.id} citation={c} isRtl={isRtl} />
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function CitationRow({
  citation: c,
  isRtl,
  onVerify,
}: {
  citation: CitationItem;
  isRtl: boolean;
  onVerify?: (id: string) => void;
}) {
  const confidence = CONFIDENCE_LABELS[c.confidenceLevel as ConfidenceLevel];

  return (
    <li className="rounded-lg border border-emerald-100 p-4 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium text-emerald-900">
          {isRtl && c.source.nameAr ? c.source.nameAr : c.source.name}
        </span>
        <span className="text-emerald-600">· {c.reference}</span>
        {confidence && (
          <Badge variant="outline">{isRtl ? confidence.ar : confidence.en}</Badge>
        )}
        {c.verified && (
          <Badge variant="success">
            <CheckCircle className="me-1 h-3 w-3" />
            {isRtl ? "موثق" : "Verified"}
          </Badge>
        )}
      </div>
      {c.excerpt && (
        <p className="mt-1 italic text-emerald-700">&ldquo;{c.excerpt}&rdquo;</p>
      )}
      {c.section?.reflection && (
        <p className="mt-1 text-xs text-emerald-500">
          {c.section.reflection.verse.surahNameEn}{" "}
          {c.section.reflection.verse.surahNumber}:{c.section.reflection.verse.ayahNumber}
        </p>
      )}
      {!c.verified && onVerify && (
        <Button size="sm" className="mt-2" onClick={() => onVerify(c.id)}>
          {isRtl ? "تحقق" : "Verify"}
        </Button>
      )}
    </li>
  );
}
