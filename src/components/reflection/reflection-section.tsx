"use client";

import type { ConfidenceLevel, SectionType } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CONFIDENCE_LABELS, CONTEMPORARY_DISCLAIMER, SECTION_LABELS } from "@/types";
import { Shield, BookMarked, AlertTriangle } from "lucide-react";
import { useLocale } from "@/components/layout/locale-provider";

interface Citation {
  id: string;
  reference: string;
  excerpt: string | null;
  confidenceLevel: ConfidenceLevel;
  verified: boolean;
  source: {
    name: string;
    nameAr: string | null;
    category: string;
  };
}

interface ReflectionSectionProps {
  type: SectionType;
  contentEn: string;
  contentAr?: string | null;
  confidenceLevel: ConfidenceLevel;
  citations: Citation[];
}

function confidenceVariant(level: ConfidenceLevel): "success" | "warning" | "info" {
  switch (level) {
    case "HIGH_CONFIDENCE":
      return "success";
    case "SCHOLARLY_INTERPRETATION":
      return "warning";
    case "CONTEMPORARY_OBSERVATION":
      return "info";
  }
}

export function ReflectionSectionCard({
  type,
  contentEn,
  contentAr,
  confidenceLevel,
  citations,
}: ReflectionSectionProps) {
  const { locale, isRtl } = useLocale();
  const label = SECTION_LABELS[type];
  const confidenceLabel = CONFIDENCE_LABELS[confidenceLevel];
  const content = isRtl && contentAr ? contentAr : contentEn;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-emerald-50/50 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-lg">
            {isRtl ? label.ar : label.en}
            <span className="ms-2 text-sm font-normal text-emerald-600">({label.weight})</span>
          </CardTitle>
          <Badge variant={confidenceVariant(confidenceLevel)}>
            <Shield className="me-1 h-3 w-3" />
            {isRtl ? confidenceLabel.ar : confidenceLabel.en}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <p className="leading-relaxed text-emerald-950 whitespace-pre-wrap">{content}</p>

        {type === "SCIENTIFIC_HISTORICAL" && confidenceLevel === "CONTEMPORARY_OBSERVATION" && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{CONTEMPORARY_DISCLAIMER}</span>
          </div>
        )}

        {citations.length > 0 && (
          <div className="mt-4 border-t border-emerald-100 pt-4">
            <h4 className="mb-2 flex items-center gap-1 text-sm font-semibold text-emerald-800">
              <BookMarked className="h-4 w-4" />
              {isRtl ? "المصادر والمراجع" : "Sources & References"}
            </h4>
            <ul className="space-y-2">
              {citations.map((citation) => (
                <li
                  key={citation.id}
                  className="rounded-md border border-emerald-100 bg-emerald-50/30 p-3 text-sm"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-emerald-900">
                      {isRtl && citation.source.nameAr
                        ? citation.source.nameAr
                        : citation.source.name}
                    </span>
                    <span className="text-emerald-600">· {citation.reference}</span>
                    {citation.verified && (
                      <Badge variant="success" className="text-xs">
                        {isRtl ? "موثق" : "Verified"}
                      </Badge>
                    )}
                  </div>
                  {citation.excerpt && (
                    <p className="mt-1 text-emerald-700/80 italic">&ldquo;{citation.excerpt}&rdquo;</p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
