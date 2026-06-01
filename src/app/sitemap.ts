import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { siteConfig } from "@/lib/site-config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.url;

  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/reflections`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/search`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${baseUrl}/sources`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
  ];

  try {
    const reflections = await prisma.dailyReflection.findMany({
      where: { reviewStatus: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
    });

    const reflectionPages: MetadataRoute.Sitemap = reflections.map((r) => ({
      url: `${baseUrl}/reflections/${r.slug}`,
      lastModified: r.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }));

    return [...staticPages, ...reflectionPages];
  } catch {
    return staticPages;
  }
}
