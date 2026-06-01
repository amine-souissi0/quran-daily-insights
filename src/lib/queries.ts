import { prisma } from "./prisma";
import type { ReviewStatus } from "@prisma/client";

const reflectionInclude = {
  verse: true,
  translation: true,
  sections: {
    orderBy: { sortOrder: "asc" as const },
    include: {
      citations: {
        include: { source: true },
      },
    },
  },
};

export async function getReflectionForHome(date?: Date) {
  const daily = await getDailyReflection(date);
  if (daily) return daily;

  const verseOfDay = await getVerseOfDay();
  if (verseOfDay) return verseOfDay;

  return getPublishedReflections(1).then((r) => r[0] ?? null);
}

export async function getUnverifiedCitations() {
  return prisma.sourceCitation.findMany({
    where: { verified: false },
    orderBy: { id: "asc" },
    include: {
      source: true,
      section: { include: { reflection: { include: { verse: true } } } },
      reflection: { include: { verse: true } },
    },
  });
}

export async function getDailyReflection(date?: Date) {
  const targetDate = date || new Date();
  const startOfDay = new Date(targetDate);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(targetDate);
  endOfDay.setHours(23, 59, 59, 999);

  return prisma.dailyReflection.findFirst({
    where: {
      reviewStatus: "PUBLISHED",
      publishDate: { gte: startOfDay, lte: endOfDay },
    },
    include: reflectionInclude,
  });
}

export async function getVerseOfDay() {
  return prisma.dailyReflection.findFirst({
    where: {
      reviewStatus: "PUBLISHED",
      isVerseOfDay: true,
    },
    orderBy: { publishDate: "desc" },
    include: reflectionInclude,
  });
}

export async function getReflectionBySlug(slug: string) {
  return prisma.dailyReflection.findUnique({
    where: { slug },
    include: reflectionInclude,
  });
}

export async function getPublishedReflections(limit = 20, offset = 0) {
  return prisma.dailyReflection.findMany({
    where: { reviewStatus: "PUBLISHED" },
    orderBy: { publishDate: "desc" },
    take: limit,
    skip: offset,
    include: reflectionInclude,
  });
}

export async function searchReflections(query: string, limit = 20) {
  return prisma.dailyReflection.findMany({
    where: {
      reviewStatus: "PUBLISHED",
      OR: [
        { translation: { textEn: { contains: query, mode: "insensitive" } } },
        { verse: { arabicText: { contains: query } } },
        { verse: { surahNameEn: { contains: query, mode: "insensitive" } } },
        { sections: { some: { contentEn: { contains: query, mode: "insensitive" } } } },
      ],
    },
    take: limit,
    include: reflectionInclude,
  });
}

export async function searchTafsir(query: string, limit = 20) {
  return prisma.reflectionSection.findMany({
    where: {
      type: "CLASSICAL_TAFSIR",
      reflection: { reviewStatus: "PUBLISHED" },
      contentEn: { contains: query, mode: "insensitive" },
    },
    take: limit,
    include: {
      reflection: { include: reflectionInclude },
      citations: { include: { source: true } },
    },
  });
}

export async function getPendingReviews() {
  return prisma.dailyReflection.findMany({
    where: { reviewStatus: "PENDING_REVIEW" },
    orderBy: { createdAt: "asc" },
    include: reflectionInclude,
  });
}

export async function getAdminStats() {
  const [total, published, pending, rejected, sources] = await Promise.all([
    prisma.dailyReflection.count(),
    prisma.dailyReflection.count({ where: { reviewStatus: "PUBLISHED" } }),
    prisma.dailyReflection.count({ where: { reviewStatus: "PENDING_REVIEW" } }),
    prisma.dailyReflection.count({ where: { reviewStatus: "REJECTED" } }),
    prisma.source.count({ where: { isTrusted: true } }),
  ]);

  return { total, published, pending, rejected, sources };
}

export async function updateReviewStatus(
  reflectionId: string,
  status: ReviewStatus,
  reviewerId: string,
  notes?: string
) {
  const action =
    status === "APPROVED" || status === "PUBLISHED"
      ? "APPROVE"
      : status === "REJECTED"
        ? "REJECT"
        : "UPDATE";

  return prisma.$transaction([
    prisma.dailyReflection.update({
      where: { id: reflectionId },
      data: {
        reviewStatus: status,
        publishedAt: status === "PUBLISHED" ? new Date() : undefined,
      },
    }),
    prisma.moderationReview.create({
      data: {
        reflectionId,
        reviewerId,
        action,
        notes,
      },
    }),
  ]);
}

export async function getAllSources() {
  return prisma.source.findMany({
    orderBy: [{ category: "asc" }, { name: "asc" }],
    include: { _count: { select: { citations: true } } },
  });
}

export async function getUserBookmarks(userId: string) {
  return prisma.bookmark.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      reflection: { include: reflectionInclude },
    },
  });
}

export async function toggleBookmark(userId: string, reflectionId: string) {
  const existing = await prisma.bookmark.findUnique({
    where: { userId_reflectionId: { userId, reflectionId } },
  });

  if (existing) {
    await prisma.bookmark.delete({ where: { id: existing.id } });
    return { bookmarked: false };
  }

  await prisma.bookmark.create({ data: { userId, reflectionId } });
  return { bookmarked: true };
}

export async function upsertUserNote(userId: string, reflectionId: string, content: string) {
  return prisma.userNote.upsert({
    where: { userId_reflectionId: { userId, reflectionId } },
    create: { userId, reflectionId, content },
    update: { content },
  });
}

export async function getUserNote(userId: string, reflectionId: string) {
  return prisma.userNote.findUnique({
    where: { userId_reflectionId: { userId, reflectionId } },
  });
}
