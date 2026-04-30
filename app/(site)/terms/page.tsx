"use client";

import { useLanguage } from "@/lib/LanguageContext";

export default function TermsPage() {
  const { t } = useLanguage();
  const tr = t.terms;

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 text-gray-500">
      <header className="mb-8 border-b border-gray-700 pb-6">
        <h1 className="text-3xl font-bold text-white mb-3">{tr.title}</h1>
        <p className="text-sm text-gray-400 max-w-2xl">{tr.subtitle}</p>
      </header>

      <div className="space-y-6 leading-relaxed">
        <section>
          <h2 className="text-xl font-semibold text-white mb-2">{tr.platformUseTitle}</h2>
          <p>{tr.platformUseDesc}</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-2">{tr.userResponsibilityTitle}</h2>
          <p>{tr.userResponsibilityDesc}</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-2">{tr.listingsTitle}</h2>
          <p>{tr.listingsDesc}</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-2">{tr.contentTitle}</h2>
          <p>{tr.contentDesc}</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-2">{tr.changesTitle}</h2>
          <p>{tr.changesDesc}</p>
        </section>

        <div className="mt-10 p-4 border border-gray-700 rounded-xl bg-gray-900/40 text-sm">
          <p>{tr.footerNote}</p>
        </div>
      </div>
    </div>
  );
}
