import { NextResponse } from "next/server";
import { getReflectionBySlug } from "@/lib/queries";
import { siteConfig } from "@/lib/site-config";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");

  if (!slug) {
    return new NextResponse("Missing slug", { status: 400 });
  }

  const reflection = await getReflectionBySlug(slug);
  const verse = reflection?.verse;
  const translation = reflection?.translation?.textEn || siteConfig.description;
  const arabic = verse?.arabicText || siteConfig.nameAr;

  const svg = `
    <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#065f46"/>
          <stop offset="100%" style="stop-color:#064e3b"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#bg)"/>
      <text x="600" y="80" text-anchor="middle" fill="#a7f3d0" font-family="serif" font-size="28">${siteConfig.name}</text>
      <text x="600" y="280" text-anchor="middle" fill="#ffffff" font-family="serif" font-size="36" direction="rtl">${escapeXml(arabic.slice(0, 80))}</text>
      <text x="600" y="420" text-anchor="middle" fill="#d1fae5" font-family="sans-serif" font-size="22">${escapeXml(translation.slice(0, 100))}</text>
      ${verse ? `<text x="600" y="520" text-anchor="middle" fill="#6ee7b7" font-family="sans-serif" font-size="20">${verse.surahNameEn} ${verse.surahNumber}:${verse.ayahNumber}</text>` : ""}
    </svg>
  `;

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=86400",
    },
  });
}

function escapeXml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
