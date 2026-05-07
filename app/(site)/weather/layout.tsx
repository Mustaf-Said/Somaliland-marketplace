import type { Metadata } from "next";
import type { ReactNode } from "react";

const BASE_URL = "https://www.sahal.one";

export const metadata: Metadata = {
  title: "Xaaladda Cimilada | Sahal",
  description:
    "Hel xaaladda cimilada ee magaalooyinka Somaliland iyo Soomaaliya. Saadaaasha cimilada 7 maalmood ee soo socda — bariis, xarar, dabayl, iyo roob.",
  keywords: [
    "xaaladda cimilada",
    "cimilada Somaliland",
    "cimilada Hargeysa",
    "cimilada Muqdisho",
    "saadaaasha cimilada",
    "weather Somaliland",
    "weather Somalia",
    "roobka Somaliland",
    "cimilada Berbera",
    "cimilada Burco",
    "cimilada Boorama",
  ],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Xaaladda Cimilada | Sahal",
    description:
      "Lasoco saadhaasha hawada ee magaalooyinka Somaliland iyo Soomaaliya. Saadaaasha cimilada 7 maalmood.",
    url: `${BASE_URL}/weather`,
    siteName: "Sahal",
    images: [
      {
        url: `${BASE_URL}/sahal.png`,
        width: 1200,
        height: 630,
        alt: "Xaaladda Cimilada - Sahal",
      },
    ],
    locale: "so_SO",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Xaaladda Cimilada | Sahal",
    description:
      "Hel xaaladda cimilada ee magaalooyinka Somaliland iyo Soomaaliya.",
    images: [`${BASE_URL}/sahal.png`],
  },
  alternates: {
    canonical: `${BASE_URL}/weather`,
    languages: {
      so: `${BASE_URL}/weather`,
      en: `${BASE_URL}/en/weather`,
    },
  },
};

export default function WeatherLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "Xaaladda Cimilada - Sahal",
            description:
              "Xaaladda cimilada iyo saadaaasha 7 maalmood ee magaalooyinka Somaliland iyo Soomaaliya",
            url: `${BASE_URL}/weather`,
            inLanguage: "so",
            about: {
              "@type": "Thing",
              name: "Cimilada Somaliland",
            },
          }),
        }}
      />
    </>
  );
}