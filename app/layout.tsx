import type { ReactNode } from "react";
import "./globals.css";
import Providers from "./providers";
/* import WeglotScript from "@/components/WeglotScript"; */

import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.sahal.one"),

  title: {
    default: "Sahal Marketplace — Somaliland",
    template: "%s | Sahal Marketplace",
  },

  description:
    "Sahal — suuqa onlinka ugu weyn Somaliland. Iibso ama gado baabuur, guri, dhul, alaab, iyo shaqo. Buy & sell cars, houses, land, and jobs in Somaliland.",

  keywords: [
    "suuqa Somaliland",
    "suuqa baabuurta Somaliland",
    "guryaha iibka Somaliland",
    "dhulka iibka Somaliland",
    "shaqo Somaliland",
    "marketplace Somaliland",
    "buy sell Somaliland",
    "Sahal marketplace",
    "Somalia classifieds",
    "Hargeysa marketplace",
  ],

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },

  alternates: {
    canonical: "https://www.sahal.one",
  },

  manifest: "/manifest.json",

  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Sahal.one",
  },

  openGraph: {
    title: "Sahal Marketplace — Somaliland",
    description:
      "Suuqa onlinka ugu weyn Somaliland. Iibso ama gado baabuur, guri, dhul, alaab, iyo shaqo.",
    url: "https://www.sahal.one",
    siteName: "Sahal",
    images: [
      {
        url: "/sahal.png",
        width: 1200,
        height: 630,
        alt: "Sahal Marketplace — Somaliland",
      },
    ],
    locale: "so_SO",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Sahal Marketplace — Somaliland",
    description:
      "Suuqa onlinka ugu weyn Somaliland. Iibso ama gado baabuur, guri, dhul, alaab, iyo shaqo.",
    images: ["/sahal.png"],
  },

  icons: {
    icon: "/sahal.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="so">

      <body>
        <Providers>
          {children}
        </Providers>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "Sahal Marketplace",
              url: "https://www.sahal.one",
              description: "Suuqa onlinka ugu weyn Somaliland — baabuur, guri, dhul, alaab, iyo shaqo.",
              inLanguage: ["so", "en"],
              potentialAction: {
                "@type": "SearchAction",
                target: {
                  "@type": "EntryPoint",
                  urlTemplate: "https://www.sahal.one/marketplace-cars?q={search_term_string}",
                },
                "query-input": "required name=search_term_string",
              },
              publisher: {
                "@type": "Organization",
                name: "Sahal",
                url: "https://www.sahal.one",
                logo: {
                  "@type": "ImageObject",
                  url: "https://www.sahal.one/sahal.png",
                },
                sameAs: [
                  "https://facebook.com/sahal.one",
                  "https://twitter.com/sahal.one",
                ],
              },
            }),
          }}
        />
      </body>
    </html>
  );
}
