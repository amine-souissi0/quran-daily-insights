"use client";

import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { VerseCard } from "@/components/reflection/verse-card";
import { ReflectionSectionCard } from "@/components/reflection/reflection-section";
import { ReflectionActionsWrapper } from "@/components/reflection/reflection-actions-wrapper";
import { useLocale } from "@/components/layout/locale-provider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, ArrowRight } from "lucide-react";
import type { ReflectionWithDetails } from "@/types";

interface HomeContentProps {
  reflection: ReflectionWithDetails;
  isAuthenticated: boolean;
  initialBookmarked: boolean;
  initialNote: string;
}

export function HomeContent({
  reflection,
  isAuthenticated,
  initialBookmarked,
  initialNote,
}: HomeContentProps) {
  const { isRtl } = useLocale();

  return (
    <div dir={isRtl ? "rtl" : "ltr"}>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <section className="mb-10 text-center">
          <Badge variant="secondary" className="mb-4">
            <Sparkles className="me-1 h-3 w-3" />
            {isRtl ? "تأمل اليوم" : "Today's Reflection"}
          </Badge>
          <h1 className="mb-3 text-3xl font-bold text-emerald-950 md:text-4xl">
            {isRtl ? "تأملات قرآنية يومية" : "Quran Daily Insights"}
          </h1>
          <p className="mx-auto max-w-2xl text-emerald-700">
            {isRtl
              ? "تأمل قرآني واحد يومياً مستند إلى مصادر إسلامية موثوقة"
              : "One authentic Quran reflection per day from trusted Islamic sources"}
          </p>
        </section>

        <section className="mb-8">
          <VerseCard reflection={reflection} />
        </section>

        <section className="mb-8">
          <ReflectionActionsWrapper
            reflectionId={reflection.id}
            slug={reflection.slug}
            isAuthenticated={isAuthenticated}
            initialBookmarked={initialBookmarked}
            initialNote={initialNote}
          />
        </section>

        <section className="space-y-6">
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
        </section>

        <section className="mt-12 text-center">
          <Link href="/reflections">
            <Button size="lg">
              {isRtl ? "تصفح جميع التأملات" : "Browse All Reflections"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}
