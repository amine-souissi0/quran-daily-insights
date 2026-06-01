export const siteConfig = {
  name: "Quran Daily Insights",
  nameAr: "تأملات قرآنية يومية",
  description:
    "One authentic Quran reflection per day based on trusted Islamic sources — classical tafsir, linguistic analysis, and practical guidance.",
  descriptionAr:
    "تأمل قرآني يومي واحد مستند إلى مصادر إسلامية موثوقة — التفسير الكلاسيكي والتحليل اللغوي والإرشاد العملي.",
  url: process.env.NEXT_PUBLIC_APP_URL || "https://quran-daily-insights.vercel.app",
  ogImage: "/og-default.png",
  links: {
    github: "https://github.com",
  },
};

export const navLinks = {
  en: [
    { href: "/", label: "Today" },
    { href: "/reflections", label: "Reflections" },
    { href: "/search", label: "Search Quran" },
    { href: "/sources", label: "Sources" },
    { href: "/bookmarks", label: "Bookmarks" },
  ],
  ar: [
    { href: "/", label: "اليوم" },
    { href: "/reflections", label: "التأملات" },
    { href: "/search", label: "بحث القرآن" },
    { href: "/sources", label: "المصادر" },
    { href: "/bookmarks", label: "المحفوظات" },
  ],
};
