import { NextResponse } from "next/server";
import { auth, isAdmin } from "@/lib/auth";
import {
  getAdminStats,
  getPendingReviews,
  updateReviewStatus,
  getAllSources,
} from "@/lib/queries";
import { prisma } from "@/lib/prisma";
import { runContentWorkflow, validateContentPolicy } from "@/lib/content-service";
import { slugify } from "@/lib/utils";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user || !isAdmin(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const view = searchParams.get("view");

  try {
    if (view === "pending") {
      const pending = await getPendingReviews();
      return NextResponse.json({ pending });
    }
    if (view === "sources") {
      const sources = await getAllSources();
      return NextResponse.json({ sources });
    }
    if (view === "citations") {
      const allCitations = await prisma.sourceCitation.findMany({
        orderBy: [{ verified: "asc" }, { id: "asc" }],
        include: {
          source: true,
          section: {
            include: {
              reflection: { include: { verse: true } },
            },
          },
        },
      });
      return NextResponse.json({ citations: allCitations });
    }
    const stats = await getAdminStats();
    return NextResponse.json({ stats });
  } catch {
    return NextResponse.json({ error: "Failed to fetch admin data" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user || !isAdmin(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { action, reflectionId, status, notes, generate } = body;

  try {
    if (action === "review" && reflectionId && status) {
      await updateReviewStatus(reflectionId, status, session.user.id, notes);
      return NextResponse.json({ success: true });
    }

    if (action === "generate" && generate) {
      const { surahNumber, ayahNumber, surahNameAr, surahNameEn, arabicText, translationEn, translationAr, publishDate } = generate;

      const generated = runContentWorkflow({
        surahNumber, ayahNumber, surahNameAr, surahNameEn, arabicText, translationEn, translationAr,
      });

      for (const section of generated.sections) {
        const policy = validateContentPolicy(section.contentEn);
        if (!policy.valid) {
          return NextResponse.json({ error: "Content policy violation", issues: policy.issues }, { status: 422 });
        }
      }

      const verse = await prisma.verse.upsert({
        where: { surahNumber_ayahNumber: { surahNumber, ayahNumber } },
        create: { surahNumber, ayahNumber, surahNameAr, surahNameEn, arabicText },
        update: { surahNameAr, surahNameEn, arabicText },
      });

      const slug = slugify(surahNumber, ayahNumber, publishDate ? new Date(publishDate) : new Date());
      const reflection = await prisma.dailyReflection.create({
        data: {
          verseId: verse.id,
          slug,
          publishDate: publishDate ? new Date(publishDate) : null,
          reviewStatus: "PENDING_REVIEW",
          translation: {
            create: { textEn: translationEn, textAr: translationAr, translator: "Sahih International" },
          },
          sections: {
            create: generated.sections.map((s, i) => ({
              type: s.type,
              contentEn: s.contentEn,
              contentAr: s.contentAr,
              confidenceLevel: s.confidenceLevel,
              sortOrder: i,
            })),
          },
        },
        include: { sections: true },
      });

      for (let i = 0; i < generated.sections.length; i++) {
        const section = generated.sections[i];
        const dbSection = reflection.sections[i];
        for (const citation of section.citations) {
          const source = await prisma.source.upsert({
            where: { name: citation.sourceName },
            create: { name: citation.sourceName, category: "CLASSICAL_TAFSIR", isTrusted: true },
            update: {},
          });
          await prisma.sourceCitation.create({
            data: {
              sourceId: source.id,
              sectionId: dbSection.id,
              reflectionId: reflection.id,
              reference: citation.reference,
              excerpt: citation.excerpt,
              confidenceLevel: citation.confidenceLevel,
            },
          });
        }
      }

      return NextResponse.json({ reflection, workflow: generated.workflowSteps }, { status: 201 });
    }

    if (action === "verify-citation" && body.citationId) {
      await prisma.sourceCitation.update({
        where: { id: body.citationId },
        data: { verified: true, verifiedBy: session.user.id, verifiedAt: new Date() },
      });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Admin action failed" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user || !isAdmin(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { reflectionId, sectionId, contentEn, contentAr } = body;

  try {
    if (sectionId) {
      const updated = await prisma.reflectionSection.update({
        where: { id: sectionId },
        data: { contentEn, contentAr },
      });
      return NextResponse.json({ section: updated });
    }

    if (reflectionId) {
      const updated = await prisma.dailyReflection.update({
        where: { id: reflectionId },
        data: bodyFields(body),
      });
      return NextResponse.json({ reflection: updated });
    }

    return NextResponse.json({ error: "Invalid update" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

function bodyFields(body: Record<string, unknown>) {
  const allowed: Record<string, unknown> = {};
  if (body.isVerseOfDay !== undefined) allowed.isVerseOfDay = body.isVerseOfDay;
  if (body.publishDate) allowed.publishDate = new Date(body.publishDate as string);
  return allowed;
}
