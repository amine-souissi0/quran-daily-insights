import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string, locale = "en"): string {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-SA" : "en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}

export function verseReference(surahNumber: number, ayahNumber: number): string {
  return `${surahNumber}:${ayahNumber}`;
}

export function slugify(surahNumber: number, ayahNumber: number, date?: Date): string {
  const base = `surah-${surahNumber}-ayah-${ayahNumber}`;
  if (date) {
    return `${base}-${date.toISOString().split("T")[0]}`;
  }
  return base;
}
