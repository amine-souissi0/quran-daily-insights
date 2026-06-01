import type {
  ConfidenceLevel,
  ReviewStatus,
  SectionType,
  SourceCategory,
  UserRole,
} from "@prisma/client";

export type {
  ConfidenceLevel,
  ReviewStatus,
  SectionType,
  SourceCategory,
  UserRole,
};

export const CONFIDENCE_LABELS: Record<ConfidenceLevel, { en: string; ar: string }> = {
  HIGH_CONFIDENCE: {
    en: "High Confidence",
    ar: "ثقة عالية",
  },
  SCHOLARLY_INTERPRETATION: {
    en: "Scholarly Interpretation",
    ar: "تفسير علمي",
  },
  CONTEMPORARY_OBSERVATION: {
    en: "Contemporary Observation",
    ar: "ملاحظة معاصرة",
  },
};

export const SECTION_LABELS: Record<SectionType, { en: string; ar: string; weight: string }> = {
  CLASSICAL_TAFSIR: {
    en: "Classical Tafsir Summary",
    ar: "ملخص التفسير الكلاسيكي",
    weight: "40%",
  },
  LINGUISTIC: {
    en: "Linguistic & Rhetorical Reflection",
    ar: "تأمل لغوي وبلاغي",
    weight: "30%",
  },
  PRACTICAL: {
    en: "Practical Life Lessons",
    ar: "دروس عملية للحياة",
    weight: "20%",
  },
  SCIENTIFIC_HISTORICAL: {
    en: "Scientific & Historical Observation",
    ar: "ملاحظة علمية وتاريخية",
    weight: "10%",
  },
};

export const TRUSTED_SOURCES = {
  tafsir: [
    "Tafsir Ibn Kathir",
    "Tafsir Al-Tabari",
    "Tafsir Al-Qurtubi",
    "Tafsir Al-Baghawi",
    "Tafsir As-Sa'di",
  ],
  hadith: ["Sahih Al-Bukhari", "Sahih Muslim", "Riyad As-Salihin"],
  arabic: ["Lisan al-Arab", "Al-Mufradat fi Gharib al-Quran"],
} as const;

export const CONTEMPORARY_DISCLAIMER =
  "This is a contemporary observation and not an established tafsir.";

export interface ReflectionWithDetails {
  id: string;
  slug: string;
  publishDate: Date | null;
  reviewStatus: ReviewStatus;
  isVerseOfDay: boolean;
  verse: {
    id: string;
    surahNumber: number;
    ayahNumber: number;
    surahNameAr: string;
    surahNameEn: string;
    arabicText: string;
  };
  translation: {
    textEn: string;
    textAr: string | null;
    translator: string;
  } | null;
  sections: Array<{
    id: string;
    type: SectionType;
    contentEn: string;
    contentAr: string | null;
    confidenceLevel: ConfidenceLevel;
    citations: Array<{
      id: string;
      reference: string;
      excerpt: string | null;
      confidenceLevel: ConfidenceLevel;
      verified: boolean;
      source: {
        id: string;
        name: string;
        nameAr: string | null;
        category: SourceCategory;
      };
    }>;
  }>;
}
