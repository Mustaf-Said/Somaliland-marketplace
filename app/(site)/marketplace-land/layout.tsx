import type { Metadata } from "next";
import type { ReactNode } from "react";

const BASE_URL = "https://www.sahal.one";

export const metadata: Metadata = {
  title: "Dhulka Iibka | Sahal Marketplace",
  description:
    "Hel dhulka iibka iyo kireynta Somaliland iyo Soomaaliya. Dhul iibso, dhul gado, dhul kireyn qiimo jaban. Suuqa dhulka ee ugu weyn Somaliland.",
  keywords: [
    "dhulka iibka",
    "dhul iibso",
    "dhul gado",
    "dhul kireyn",
    "dhulka Somaliland",
    "dhulka Hargeysa",
    "land for sale Somaliland",
    "dhul Somaliland",
    "dhul ganacsiga",
    "land Somalia",
  ],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Dhulka Iibka | Sahal Marketplace",
    description:
      "Suuqa dhulka iibka ah iyo kireynta Somaliland iyo Soomaaliya. Dhul iibso, dhul gado, dhul kireyso.",
    url: `${BASE_URL}/marketplace-land`,
    siteName: "Sahal",
    images: [
      {
        url: `${BASE_URL}/sahal.png`,
        width: 1200,
        height: 630,
        alt: "Dhulka Iibka - Sahal Marketplace",
      },
    ],
    locale: "so_SO",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dhulka Iibka | Sahal Marketplace",
    description: "Hel dhul iiba ama kiro ah Somaliland iyo Soomaaliya.",
    images: [`${BASE_URL}/sahal.png`],
  },
  alternates: {
    canonical: `${BASE_URL}/marketplace-land`,
    languages: {
      so: `${BASE_URL}/marketplace-land`,
      en: `${BASE_URL}/en/marketplace-land`, // om du har en engelsk version
    },
  },
};

export default function LandLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Dhulka Iibka - Sahal Marketplace",
            description:
              "Suuqa onlinka ah ee dhul iibka iyo kireynta ee Somaliland iyo Soomaaliya uguwayn",
            url: `${BASE_URL}/marketplace-land`,
            inLanguage: "so",
            numberOfItems: 0, // uppdatera dynamiskt med faktiskt antal listings
            potentialAction: {
              "@type": "SearchAction",
              target: {
                "@type": "EntryPoint",
                urlTemplate: `${BASE_URL}/marketplace-land?q={search_term_string}`,
              },
              "query-input": "required name=search_term_string",
            },
          }),
        }}
      />
    </>
  );
}