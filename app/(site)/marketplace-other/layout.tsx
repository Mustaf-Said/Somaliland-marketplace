import type { Metadata } from "next";
import type { ReactNode } from "react";

const BASE_URL = "https://www.sahal.one";

export const metadata: Metadata = {
  title: "Iibka Baabuurta",
  description:
    "Gado ama ka iibso suuqa onlika ah ee ku yaal Somaliland iyo Soomaaliya. Guryo kiro ah, baabuur la isticmaalay, oo qiimaha jaban. Suuqa ugu weyn ee baabuurta Somaliland.",
  keywords: [
    "baabuurta girayso",
    "Mustacmal iibso",
    "Wax jaban gado",
    "Online Somaliland",
    "Kaarbad Hargeysa",
    "baabuur cusub",
    "Baaskeel la isticmaalay",
    "Mobile baabuurta",
    "saacad marketplace Somalia",
    "Sariir for sale Somaliland",
  ],
  openGraph: {
    title: "Ku gado online | Sahal Marketplace",
    description:
      "Suuqa onlika ah ee uguwayn Somaliland iyo Soomaaliya. Hel baabuur cusub iyo la isticmaalay oo qiimo jaban.",
    url: `${BASE_URL}/marketplace-other`,
    siteName: "Sahal",
    images: [
      {
        url: `${BASE_URL}/sahal.png`,
        width: 1200,
        height: 630,
        alt: "Suuq online - Sahal Marketplace",
      },
    ],
    locale: "so_SO",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Online ku iibso | Sahal Marketplace",
    description:
      "Online ku iibi ama ku ka'iibso  Somaliland iyo Soomaaliya.",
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
            name: "Suuqa online - Sahal Marketplace",
            description:
              "Suuqa onlin ee uguwayn Somaliland iyo Soomaaliya",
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
