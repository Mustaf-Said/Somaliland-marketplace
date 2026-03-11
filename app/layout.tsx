import type { ReactNode } from "react";
import "./globals.css";
import Providers from "./providers";
/* import WeglotScript from "@/components/WeglotScript"; */

import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://somaliland.nu"),

  title: {
    default: "Somaliland",
    template: "%s | Raygal Royal",
  },

  description:
    "Somaliland.nu is a news, marketplace, and live information platform delivering trusted updates.",

  keywords: [
    "Somali news",
    "Wararka somaliland",
    "Somalia updates",
    "Marketplace Somaliland",
  ],

  openGraph: {
    title: "Somaliland",
    description:
      "News, marketplace, and live information platform.",
    url: "https://somaliland.nu",
    siteName: "Somaliland",
    images: [
      {
        url: "/logo2.png",
        width: 1200,
        height: 630,
      },
    ],
    locale: "so_SO",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Somaliland",
    description:
      "News, marketplace, and live information platform.",
    images: ["/logo2.png"],
  },

  icons: {
    icon: "/logo2.png",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="so-SO">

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
              url: "https://Somaliland.nu",
              logo: "https://Somaliland.com/logo2.png",
              sameAs: [
                "https://facebook.com/Somaliland.nu",
                "https://twitter.com/Somaliland.nu"
              ],
            }),
          }}
        />
      </body>
    </html>
  );
}
