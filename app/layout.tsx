import type { ReactNode } from "react";
import "./globals.css";
import Providers from "./providers";
/* import WeglotScript from "@/components/WeglotScript"; */

import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://sahal.one"),

  title: {
    default: "Sahal News&marketplace",
    template: "%s | Somaliland",
  },

  description:
    "Sahal is a news, marketplace, and live information platform delivering trusted updates.",

  keywords: [
    "Somali news",
    "Wararka somaliland",
    "Somalia updates",
    "Marketplace Somaliland",
  ],

  openGraph: {
    title: "Sahal",
    description:
      "News, marketplace, and live information platform.",
    url: "https://sahal.one",
    siteName: "Sahal",
    images: [
      {
        url: "/sahal.png",
        width: 1200,
        height: 630,
      },
    ],
    locale: "so_SO",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Sahal",
    description:
      "News, marketplace, and live information platform.",
    images: ["/sahal.png"],
  },

  icons: {
    icon: "/sahal.png",
  },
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
              "@type": "NewsMediaOrganization",
              name: "Somaliland",
              url: "https://sahal.one",
              logo: "https://sahal.one/sahal.png",
              sameAs: [
                "https://facebook.com/sahal.one",
                "https://twitter.com/sahal.one"
              ],
            }),
          }}
        />
      </body>
    </html>
  );
}
