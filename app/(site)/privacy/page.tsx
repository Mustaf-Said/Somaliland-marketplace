"use client";

import { useLanguage } from "@/lib/LanguageContext";

export default function PrivacyPage() {
  const { t } = useLanguage();
  const p = t.privacy;

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 text-gray-500">
      <header className="mb-8 border-b border-gray-700 pb-6">
        <h1 className="text-3xl font-bold text-white mb-3">{p.title}</h1>
        <p className="text-sm text-gray-400 max-w-2xl">{p.subtitle}</p>
      </header>

      <div className="space-y-6 leading-relaxed">
        <p>{p.intro}</p>

        <section>
          <h2 className="text-xl font-semibold text-white mb-2">{p.collectTitle}</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>{p.collectItem1}</li>
            <li>{p.collectItem2}</li>
            <li>{p.collectItem3}</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-2">{p.useTitle}</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>{p.useItem1}</li>
            <li>{p.useItem2}</li>
            <li>{p.useItem3}</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-2">{p.sharingTitle}</h2>
          <p>{p.sharingDesc}</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-2">{p.securityTitle}</h2>
          <p>{p.securityDesc}</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-2">{p.contactTitle}</h2>
          <p>{p.contactDesc}</p>
        </section>

        <div className="mt-10 p-4 border border-gray-700 rounded-xl bg-gray-900/40 text-sm">
          <p>{p.footerNote}</p>
        </div>
      </div>
    </div>
  );
}
