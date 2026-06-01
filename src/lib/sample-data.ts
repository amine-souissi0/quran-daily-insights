import type { ReflectionWithDetails } from "@/types";

/** Fallback reflection when database is unavailable (dev/demo). */
export const sampleReflection: ReflectionWithDetails = {
  id: "sample-1",
  slug: "surah-2-ayah-255-2026-06-01",
  publishDate: new Date(),
  reviewStatus: "PUBLISHED",
  isVerseOfDay: true,
  verse: {
    id: "v1",
    surahNumber: 2,
    ayahNumber: 255,
    surahNameAr: "البقرة",
    surahNameEn: "Al-Baqarah",
    arabicText:
      "ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُۥ مَا فِى ٱلسَّمَـٰوَٰتِ وَمَا فِى ٱلْأَرْضِ",
  },
  translation: {
    textEn:
      "Allah — there is no deity except Him, the Ever-Living, the Sustainer of existence. Neither drowsiness overtakes Him nor sleep.",
    textAr: "الله لا إله إلا هو الحي القيوم لا تأخذه سنة ولا نوم له ما في السماوات وما في الأرض",
    translator: "Sahih International",
  },
  sections: [
    {
      id: "s1",
      type: "CLASSICAL_TAFSIR",
      contentEn:
        "Ibn Kathir explains that Ayat al-Kursi establishes Allah's absolute sovereignty (Rububiyyah) and negates any deficiency in His attributes. Al-Tabari emphasizes that 'Al-Hayy' (the Ever-Living) negates death, and 'Al-Qayyum' (the Sustainer) means He maintains all creation without need.",
      contentAr:
        "يُفسر ابن كثير أن آية الكرسي تُثبت ربوبية الله المطلقة وتنفي أي نقص في صفاته. ويؤكد الطبري أن 'الحي' ينفي الموت و'القيوم' يعني أنه يقوم بكل الخلق بغير احتياج.",
      confidenceLevel: "HIGH_CONFIDENCE",
      citations: [
        {
          id: "c1",
          reference: "Surah Al-Baqarah, Verse 255",
          excerpt: "The greatest verse in the Book of Allah",
          confidenceLevel: "HIGH_CONFIDENCE",
          verified: true,
          source: { id: "src1", name: "Tafsir Ibn Kathir", nameAr: "تفسير ابن كثير", category: "CLASSICAL_TAFSIR" },
        },
      ],
    },
    {
      id: "s2",
      type: "LINGUISTIC",
      contentEn:
        "The name 'Al-Qayyum' derives from the Arabic root q-w-m (ق-و-م), meaning to stand or maintain. The rhetorical structure begins with absolute negation before affirmation, a balagha technique that closes all avenues of shirk.",
      contentAr: null,
      confidenceLevel: "SCHOLARLY_INTERPRETATION",
      citations: [
        {
          id: "c3",
          reference: "Root: q-w-m",
          excerpt: "To stand, to maintain, to be self-subsisting",
          confidenceLevel: "SCHOLARLY_INTERPRETATION",
          verified: true,
          source: { id: "src3", name: "Lisan al-Arab", nameAr: "لسان العرب", category: "ARABIC_LANGUAGE" },
        },
      ],
    },
    {
      id: "s3",
      type: "PRACTICAL",
      contentEn:
        "Reciting Ayat al-Kursi after each obligatory prayer is a sunnah with tremendous reward (Sahih Al-Bukhari). Reflecting on Allah's wakefulness reminds the believer that no concern is too small for the One who never sleeps.",
      contentAr: null,
      confidenceLevel: "SCHOLARLY_INTERPRETATION",
      citations: [
        {
          id: "c4",
          reference: "Hadith #2311",
          excerpt: "Whoever recites Ayat al-Kursi after every obligatory prayer...",
          confidenceLevel: "HIGH_CONFIDENCE",
          verified: true,
          source: { id: "src4", name: "Sahih Al-Bukhari", nameAr: "صحيح البخاري", category: "HADITH" },
        },
      ],
    },
    {
      id: "s4",
      type: "SCIENTIFIC_HISTORICAL",
      contentEn:
        "Historically, this verse was known among the companions as 'Ayat al-Kursi' and was recognized as the greatest verse in the Quran during the Prophet's lifetime. This is a contemporary observation and not an established tafsir.",
      contentAr: null,
      confidenceLevel: "CONTEMPORARY_OBSERVATION",
      citations: [],
    },
  ],
};
