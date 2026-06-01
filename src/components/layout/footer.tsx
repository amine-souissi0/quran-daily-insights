"use client";

import { siteConfig } from "@/lib/site-config";
import { useLocale } from "@/components/layout/locale-provider";

export function Footer() {
  const { isRtl } = useLocale();

  return (
    <footer className="border-t border-emerald-100 bg-emerald-950 text-emerald-100">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <h3 className="mb-3 text-lg font-semibold text-white">
              {isRtl ? siteConfig.nameAr : siteConfig.name}
            </h3>
            <p className="text-sm text-emerald-200/80">
              {isRtl ? siteConfig.descriptionAr : siteConfig.description}
            </p>
          </div>
          <div>
            <h4 className="mb-3 font-semibold text-white">
              {isRtl ? "سياسة المصادر" : "Source Policy"}
            </h4>
            <ul className="space-y-1 text-sm text-emerald-200/80">
              <li>{isRtl ? "تفسير كلاسيكي موثوق فقط" : "Trusted classical tafsir only"}</li>
              <li>{isRtl ? "لا أحاديث ضعيفة" : "No weak hadith presented as fact"}</li>
              <li>{isRtl ? "مراجعة علمية قبل النشر" : "Scholarly review before publishing"}</li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 font-semibold text-white">
              {isRtl ? "مصادر معتمدة" : "Approved Sources"}
            </h4>
            <ul className="space-y-1 text-sm text-emerald-200/80">
              <li>Ibn Kathir · Al-Tabari · Al-Qurtubi</li>
              <li>Al-Baghawi · As-Sa&apos;di</li>
              <li>Sahih Al-Bukhari · Sahih Muslim</li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-emerald-800 pt-6 text-center text-sm text-emerald-300/60">
          © {new Date().getFullYear()} {siteConfig.name}.{" "}
          {isRtl ? "الدقة العلمية فوق مقاييس التفاعل." : "Scholarly accuracy over engagement metrics."}
        </div>
      </div>
    </footer>
  );
}
