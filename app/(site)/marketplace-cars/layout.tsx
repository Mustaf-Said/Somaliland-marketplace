import type { Metadata } from "next";
import type { ReactNode } from "react";

const BASE_URL = "https://www.sahal.one";

export const metadata: Metadata = {
  title: "Iibka Baabuurta",
  description:
    "Gado ama iibso baabuurta ku yaal Somaliland iyo Soomaaliya. Hel baabuur cusub, baabuur la isticmaalay, oo qiimaha jaban. Suuqa ugu weyn ee baabuurta Somaliland.",
  keywords: [
    "iibka baabuurta",
    "baabuur iibso",
    "baabuur gado",
    "baabuur Somaliland",
    "baabuur Hargeysa",
    "baabuur cusub",
    "baabuur la isticmaalay",
    "suuqa baabuurta",
    "car marketplace Somalia",
    "cars for sale Somaliland",
  ],
  openGraph: {
    title: "Iibka Baabuurta | Sahal Marketplace",
    description:
      "Gado ama iibso baabuurta ku yaal Somaliland iyo Soomaaliya. Hel baabuur cusub iyo la isticmaalay oo qiimo jaban.",
    url: `${BASE_URL}/marketplace-cars`,
    siteName: "Sahal",
    images: [
      {
        url: `${BASE_URL}/sahal.png`,
        width: 1200,
        height: 630,
        alt: "Baabuurta Iibka - Sahal Marketplace",
      },
    ],
    locale: "so_SO",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Iibka Baabuurta | Sahal Marketplace",
    description:
      "Gado ama iibso baabuurta ku yaal Somaliland iyo Soomaaliya.",
    images: [`${BASE_URL}/sahal.png`],
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: `${BASE_URL}/marketplace-cars`,
    languages: {
      so: `${BASE_URL}/marketplace-cars`,
      en: `${BASE_URL}/en/marketplace-cars`,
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
            name: "Iibka Baabuurta - Sahal Marketplace",
            description:
              "Suuqa uguwayn ee baabuurta iibka ah ee Somaliland iyo Soomaaliya",
            url: `${BASE_URL}/marketplace-cars`,
            inLanguage: "so",
            numberOfItems: 0, // uppdatera dynamiskt med faktiskt antal listings
            potentialAction: {
              "@type": "SearchAction",
              target: {
                "@type": "EntryPoint",
                urlTemplate: `${BASE_URL}/marketplace-cars?q={search_term_string}`,
              },
              "query-input": "required name=search_term_string",
            },
          }),
        }}
      />
    </>
  );
}
