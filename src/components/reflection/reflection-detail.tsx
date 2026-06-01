"use client";

import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { VerseCard } from "@/components/reflection/verse-card";
import { ReflectionSectionCard } from "@/components/reflection/reflection-section";
import { ReflectionActionsWrapper } from "@/components/reflection/reflection-actions-wrapper";
import { useLocale } from "@/components/layout/locale-provider";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import type { ReflectionWithDetails } from "@/types";

interface ReflectionDetailProps {
  reflection: ReflectionWithDetails;
  isAuthenticated: boolean;
  initialBookmarked: boolean;
  initialNote: string;
}

export function ReflectionDetail({
  reflection,
  isAuthenticated,
  initialBookmarked,
  initialNote,
}: ReflectionDetailProps) {
  const { isRtl } = useLocale();

  return (
    <div dir={isRtl ? "rtl" : "ltr"}>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <Link href="/reflections">
          <Button variant="ghost" size="sm" className="mb-6">
            <ArrowLeft className="h-4 w-4" />
            {isRtl ? "العودة للتأملات" : "Back to Reflections"}
          </Button>
        </Link>

        <VerseCard reflection={reflection} />
        <div className="my-6">
          <ReflectionActionsWrapper
            reflectionId={reflection.id}
            slug={reflection.slug}
            isAuthenticated={isAuthenticated}
            initialBookmarked={initialBookmarked}
            initialNote={initialNote}
          />
        </div>

        <div className="space-y-6">
          {reflection.sections.map((section) => (
            <ReflectionSectionCard
              key={section.id}
              type={section.type}
              contentEn={section.contentEn}
              contentAr={section.contentAr}
              confidenceLevel={section.confidenceLevel}
              citations={section.citations}
            />
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
