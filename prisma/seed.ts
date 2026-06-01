import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

const TRUSTED_SOURCES = [
  { name: "Tafsir Ibn Kathir", nameAr: "تفسير ابن كثير", category: "CLASSICAL_TAFSIR" as const },
  { name: "Tafsir Al-Tabari", nameAr: "تفسير الطبري", category: "CLASSICAL_TAFSIR" as const },
  { name: "Tafsir Al-Qurtubi", nameAr: "تفسير القرطبي", category: "CLASSICAL_TAFSIR" as const },
  { name: "Tafsir Al-Baghawi", nameAr: "تفسير البغوي", category: "CLASSICAL_TAFSIR" as const },
  { name: "Tafsir As-Sa'di", nameAr: "تفسير السعدي", category: "CLASSICAL_TAFSIR" as const },
  { name: "Sahih Al-Bukhari", nameAr: "صحيح البخاري", category: "HADITH" as const },
  { name: "Sahih Muslim", nameAr: "صحيح مسلم", category: "HADITH" as const },
  { name: "Riyad As-Salihin", nameAr: "رياض الصالحين", category: "HADITH" as const },
  { name: "Lisan al-Arab", nameAr: "لسان العرب", category: "ARABIC_LANGUAGE" as const },
  { name: "Al-Mufradat fi Gharib al-Quran", nameAr: "المفردات في غريب القرآن", category: "ARABIC_LANGUAGE" as const },
];

async function main() {
  console.log("Seeding Quran Daily Insights...");

  for (const source of TRUSTED_SOURCES) {
    await prisma.source.upsert({
      where: { name: source.name },
      create: { ...source, isTrusted: true },
      update: { nameAr: source.nameAr, category: source.category },
    });
  }

  const adminHash = await hash("admin123!", 12);
  await prisma.user.upsert({
    where: { email: "admin@qurandaily.com" },
    create: {
      email: "admin@qurandaily.com",
      name: "Admin",
      passwordHash: adminHash,
      role: "ADMIN",
    },
    update: {},
  });

  const verse = await prisma.verse.upsert({
    where: { surahNumber_ayahNumber: { surahNumber: 2, ayahNumber: 255 } },
    create: {
      surahNumber: 2,
      ayahNumber: 255,
      surahNameAr: "البقرة",
      surahNameEn: "Al-Baqarah",
      arabicText:
        "ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُۥ مَا فِى ٱلسَّمَـٰوَٰتِ وَمَا فِى ٱلْأَرْضِ",
      juz: 3,
    },
    update: {},
  });

  const publishDate = new Date();
  publishDate.setHours(0, 0, 0, 0);

  const reflection = await prisma.dailyReflection.upsert({
    where: { slug: "surah-2-ayah-255-2026-06-01" },
    create: {
      verseId: verse.id,
      slug: "surah-2-ayah-255-2026-06-01",
      publishDate,
      reviewStatus: "PUBLISHED",
      isVerseOfDay: true,
      publishedAt: new Date(),
      translation: {
        create: {
          textEn:
            "Allah — there is no deity except Him, the Ever-Living, the Sustainer of existence. Neither drowsiness overtakes Him nor sleep.",
          textAr:
            "الله لا إله إلا هو الحي القيوم لا تأخذه سنة ولا نوم",
          translator: "Sahih International",
        },
      },
      sections: {
        create: [
          {
            type: "CLASSICAL_TAFSIR",
            sortOrder: 0,
            confidenceLevel: "HIGH_CONFIDENCE",
            contentEn:
              "Ibn Kathir explains that Ayat al-Kursi establishes Allah's absolute sovereignty and negates any deficiency in His attributes. Al-Tabari emphasizes that 'Al-Hayy' negates death, and 'Al-Qayyum' means He maintains all creation without need.",
          },
          {
            type: "LINGUISTIC",
            sortOrder: 1,
            confidenceLevel: "SCHOLARLY_INTERPRETATION",
            contentEn:
              "The name 'Al-Qayyum' derives from the Arabic root q-w-m, meaning to stand or maintain. The rhetorical structure begins with absolute negation before affirmation, a balagha technique that closes all avenues of shirk.",
          },
          {
            type: "PRACTICAL",
            sortOrder: 2,
            confidenceLevel: "SCHOLARLY_INTERPRETATION",
            contentEn:
              "Reciting Ayat al-Kursi after each obligatory prayer is a sunnah with tremendous reward. Reflecting on Allah's wakefulness reminds the believer that no concern is too small for the One who never sleeps.",
          },
          {
            type: "SCIENTIFIC_HISTORICAL",
            sortOrder: 3,
            confidenceLevel: "CONTEMPORARY_OBSERVATION",
            contentEn:
              "Historically, this verse was known among the companions as 'Ayat al-Kursi' and was recognized as the greatest verse in the Quran during the Prophet's lifetime. This is a contemporary observation and not an established tafsir.",
          },
        ],
      },
    },
    update: {},
    include: { sections: true },
  });

  const ibnKathir = await prisma.source.findUnique({ where: { name: "Tafsir Ibn Kathir" } });
  const bukhari = await prisma.source.findUnique({ where: { name: "Sahih Al-Bukhari" } });
  const lisan = await prisma.source.findUnique({ where: { name: "Lisan al-Arab" } });

  if (ibnKathir && reflection.sections[0]) {
    await prisma.sourceCitation.create({
      data: {
        sourceId: ibnKathir.id,
        reflectionId: reflection.id,
        sectionId: reflection.sections[0].id,
        reference: "Surah Al-Baqarah, Verse 255",
        excerpt: "The greatest verse in the Book of Allah",
        confidenceLevel: "HIGH_CONFIDENCE",
        verified: true,
      },
    });
  }

  if (bukhari && reflection.sections[2]) {
    await prisma.sourceCitation.create({
      data: {
        sourceId: bukhari.id,
        reflectionId: reflection.id,
        sectionId: reflection.sections[2].id,
        reference: "Hadith #2311",
        excerpt: "Whoever recites Ayat al-Kursi after every obligatory prayer...",
        confidenceLevel: "HIGH_CONFIDENCE",
        verified: true,
      },
    });
  }

  if (lisan && reflection.sections[1]) {
    await prisma.sourceCitation.create({
      data: {
        sourceId: lisan.id,
        reflectionId: reflection.id,
        sectionId: reflection.sections[1].id,
        reference: "Root: q-w-m",
        confidenceLevel: "SCHOLARLY_INTERPRETATION",
        verified: true,
      },
    });
  }

  console.log("Seed complete.");
  console.log("Admin: admin@qurandaily.com / admin123!");

  // Additional published reflections
  const reflections = [
    {
      surah: 1,
      ayah: 1,
      nameAr: "الفاتحة",
      nameEn: "Al-Fatiha",
      arabic: "بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ",
      translation: "In the name of Allah, the Entirely Merciful, the Especially Merciful.",
      daysAgo: 1,
      slug: "surah-1-ayah-1-2026-05-31",
    },
    {
      surah: 112,
      ayah: 1,
      nameAr: "الإخلاص",
      nameEn: "Al-Ikhlas",
      arabic: "قُلْ هُوَ ٱللَّهُ أَحَدٌ",
      translation: "Say, 'He is Allah, [who is] One.'",
      daysAgo: 2,
      slug: "surah-112-ayah-1-2026-05-30",
    },
  ];

  for (const r of reflections) {
    const v = await prisma.verse.upsert({
      where: { surahNumber_ayahNumber: { surahNumber: r.surah, ayahNumber: r.ayah } },
      create: {
        surahNumber: r.surah,
        ayahNumber: r.ayah,
        surahNameAr: r.nameAr,
        surahNameEn: r.nameEn,
        arabicText: r.arabic,
      },
      update: {},
    });

    const pubDate = new Date();
    pubDate.setDate(pubDate.getDate() - r.daysAgo);
    pubDate.setHours(0, 0, 0, 0);

    await prisma.dailyReflection.upsert({
      where: { slug: r.slug },
      create: {
        verseId: v.id,
        slug: r.slug,
        publishDate: pubDate,
        reviewStatus: "PUBLISHED",
        publishedAt: pubDate,
        translation: {
          create: { textEn: r.translation, translator: "Sahih International" },
        },
        sections: {
          create: [
            {
              type: "CLASSICAL_TAFSIR",
              sortOrder: 0,
              confidenceLevel: "HIGH_CONFIDENCE",
              contentEn: `Classical tafsir scholars explain ${r.nameEn} ${r.surah}:${r.ayah} in light of authentic narrations and linguistic context from Ibn Kathir and Al-Tabari.`,
            },
            {
              type: "LINGUISTIC",
              sortOrder: 1,
              confidenceLevel: "SCHOLARLY_INTERPRETATION",
              contentEn: "The Arabic wording carries rhetorical precision analyzed through classical balagha and lexicography (Lisan al-Arab).",
            },
            {
              type: "PRACTICAL",
              sortOrder: 2,
              confidenceLevel: "SCHOLARLY_INTERPRETATION",
              contentEn: "This verse offers practical guidance for daily worship, character, and mindfulness of Allah in everyday life.",
            },
            {
              type: "SCIENTIFIC_HISTORICAL",
              sortOrder: 3,
              confidenceLevel: "CONTEMPORARY_OBSERVATION",
              contentEn: "Historical context preserved in classical tafsir literature. This is a contemporary observation and not an established tafsir.",
            },
          ],
        },
      },
      update: {},
    });
  }

  // Pending review item for admin workflow demo
  const pendingVerse = await prisma.verse.upsert({
    where: { surahNumber_ayahNumber: { surahNumber: 3, ayahNumber: 18 } },
    create: {
      surahNumber: 3,
      ayahNumber: 18,
      surahNameAr: "آل عمران",
      surahNameEn: "Ali 'Imran",
      arabicText: "شَهِدَ ٱللَّهُ أَنَّهُۥ لَآ إِلَـٰهَ إِلَّا هُوَ وَٱلْمَلَـٰٓئِكَةُ وَأُو۟لُوا۟ ٱلْعِلْمِ",
    },
    update: {},
  });

  await prisma.dailyReflection.upsert({
    where: { slug: "surah-3-ayah-18-pending" },
    create: {
      verseId: pendingVerse.id,
      slug: "surah-3-ayah-18-pending",
      reviewStatus: "PENDING_REVIEW",
      translation: {
        create: {
          textEn: "Allah witnesses that there is no deity except Him, and [so do] the angels and those of knowledge.",
          translator: "Sahih International",
        },
      },
      sections: {
        create: [
          {
            type: "CLASSICAL_TAFSIR",
            sortOrder: 0,
            confidenceLevel: "HIGH_CONFIDENCE",
            contentEn: "[Draft — classical tafsir summary pending admin review from Ibn Kathir and Al-Qurtubi]",
          },
          {
            type: "LINGUISTIC",
            sortOrder: 1,
            confidenceLevel: "SCHOLARLY_INTERPRETATION",
            contentEn: "[Draft — linguistic analysis pending review]",
          },
          {
            type: "PRACTICAL",
            sortOrder: 2,
            confidenceLevel: "SCHOLARLY_INTERPRETATION",
            contentEn: "[Draft — practical lessons pending review]",
          },
          {
            type: "SCIENTIFIC_HISTORICAL",
            sortOrder: 3,
            confidenceLevel: "CONTEMPORARY_OBSERVATION",
            contentEn: "This is a contemporary observation and not an established tafsir.",
          },
        ],
      },
    },
    update: {},
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
