"use client";

import { useLanguage } from "@/lib/LanguageContext";

export default function AboutPage() {
  const { t } = useLanguage();
  const a = t.about;

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 text-gray-500">
      <header className="mb-8 border-b border-gray-700 pb-6">
        <h1 className="text-3xl font-bold text-white mb-3">{a.title}</h1>
        <p className="text-sm text-gray-400 max-w-2xl">{a.subtitle}</p>
      </header>

      <p className="mb-6 leading-relaxed">{a.intro}</p>

      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-white mb-2">{a.whatWeOfferTitle}</h2>
          <p className="leading-relaxed">{a.whatWeOfferDesc}</p>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-white mb-2">{a.ourGoalTitle}</h2>
          <p className="leading-relaxed">{a.ourGoalDesc}</p>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-white mb-2">{a.supportTitle}</h2>
          <p className="leading-relaxed">{a.supportDesc}</p>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-white mb-2">{a.responsibilityTitle}</h2>
          <p className="leading-relaxed">{a.responsibilityDesc}</p>
        </div>
      </div>

      <div className="mt-10 p-4 border border-gray-700 rounded-xl bg-gray-900/40 text-sm">
        <p>{a.footerNote}</p>
      </div>
    </div>
  );
}
