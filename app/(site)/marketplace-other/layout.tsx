import type { Metadata } from "next";
import type { ReactNode } from "react";

const BASE_URL = "https://www.sahal.one";

export const metadata: Metadata = {
  title: "Alaabta Kale | Sahal Marketplace",
  description:
    "Gado ama iibso alaabta kale ee ku yaal Somaliland iyo Soomaaliya. Hel mobilada, tignoolajiyada, khudradda, dukaanada, iyo alaabta guriga oo qiimo jaban. Sahal — suuqa ugu weyn.",
  keywords: [
    "alaab iibso",
    "alaab gado",
    "alaab Somaliland",
    "suuqa Hargeysa",
    "mobile iibso",
    "electronics Somalia",
    "alaabta guriga Somaliland",
    "general marketplace Somalia",
    "classifieds Somaliland",
    "wax iibso online",
  ],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Alaabta Kale | Sahal Marketplace",
    description:
      "Suuqa alaabta kale ee onlinka ah ee Somaliland iyo Soomaaliya. Hel mobilada, tignoolajiyada, alaabta guriga, iyo wax badan oo kale.",
    url: `${BASE_URL}/marketplace-other`,
    siteName: "Sahal",
    images: [
      {
        url: `${BASE_URL}/sahal.png`,
        width: 1200,
        height: 630,
        alt: "Alaabta Kale - Sahal Marketplace",
      },
    ],
    locale: "so_SO",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Alaabta Kale | Sahal Marketplace",
    description:
      "Gado ama iibso alaabta kale ee Somaliland iyo Soomaaliya.",
    images: [`${BASE_URL}/sahal.png`],
  },
  alternates: {
    canonical: `${BASE_URL}/marketplace-other`,
    languages: {
      so: `${BASE_URL}/marketplace-other`,
      en: `${BASE_URL}/en/marketplace-other`,
    },
  },
};

export default function CarsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Alaabta Kale - Sahal Marketplace",
            description:
              "Suuqa alaabta kale ee onlinka ah ee Somaliland iyo Soomaaliya",
            url: `${BASE_URL}/marketplace-other`,
            inLanguage: "so",
            numberOfItems: 0, // uppdatera dynamiskt med faktiskt antal listings
            potentialAction: {
              "@type": "SearchAction",
              target: {
                "@type": "EntryPoint",
                urlTemplate: `${BASE_URL}/marketplace-other?q={search_term_string}`,
              },
              "query-input": "required name=search_term_string",
            },
          }),
        }}
      />
    </>
  );
}
