import type { Metadata } from "next";
import type { ReactNode } from "react";

const BASE_URL = "https://www.sahal.one";

export const metadata: Metadata = {
  title: "Guryaha Iibka",
  description:
    "Hel guryaha iibka, kireynta, iyo dhismayaasha Somaliland iyo Soomaaliya. Guri iibso, guri gado, ama guri kireyn qiimo jaban. Suuqa guryaha ee ugu weyn Somaliland.",
  keywords: [
    "guryaha iibka",
    "guri iibso",
    "guri gado",
    "guri kireyn",
    "guryaha Somaliland",
    "guryaha Hargeysa",
    "real estate Somaliland",
    "dhismo iibso",
    "property for sale Somalia",
    "houses for rent Somaliland",
  ],
  openGraph: {
    title: "Guryaha Iibka | Sahal Marketplace",
    description:
      "Hel guryaha iibka iyo kireynta Somaliland iyo Soomaaliya. Guri iibso, guri gado, ama guri kireyn.",
    url: "https://www.sahal.one/marketplace-houses",
    siteName: "Sahal",
    images: [
      {
        url: `${BASE_URL}/sahal.png`,
        width: 1200,
        height: 630,
        alt: "Guryaha Iibka - Sahal Marketplace",
      }
    ],
    locale: "so_SO",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Guryaha Iibka | Sahal Marketplace",
    description:
      "Hel guryaha iibka iyo kireynta Somaliland iyo Soomaaliya.",
    images: [`${BASE_URL}/sahal.png`],
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://www.sahal.one/marketplace-houses",
    languages: {
      so: `${BASE_URL}/marketplace-houses`,
      en: `${BASE_URL}/en/marketplace-houses`,
    },
  },
};

export default function HousesLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Guryaha Iibka - Sahal Marketplace",
            description:
              "Suuq onlike ah oo guryaha iibka iyo kireynta ee Somaliland iyo Soomaaliya",
            url: `${BASE_URL}/marketplace-houses`,
            inLanguage: "so",
            numberOfItems: 0, // uppdatera dynamiskt med faktiskt antal listings
            potentialAction: {
              "@type": "SearchAction",
              target: {
                "@type": "EntryPoint",
                urlTemplate: `${BASE_URL}/marketplace-houses?q={search_term_string}`,
              },
              "query-input": "required name=search_term_string",
            },
          }),
        }}
      />
    </>
  );
}
